(ns orcpub.routes.items
  "Stable keys for account-saved custom magic items: the server freezes the name an item's keys
   come from (`::mi5e/identity-name`) so a rename keeps the item on every character that picked it
   (plan-item-stable-identity.md)."
  (:require [datomic.api :as d]
            [orcpub.dnd.e5.armor :as armor5e]
            [orcpub.dnd.e5.magic-items :as mi5e]
            [orcpub.dnd.e5.weapons :as weapons5e])
  (:import [java.util.concurrent ConcurrentHashMap]))

(def built-in-keys
  "Set of keys the built-in magic items, weapons, ammunition and armour use."
  (set (map :key (concat mi5e/magic-items weapons5e/weapons weapons5e/ammunition armor5e/armor))))

(defn item-keys
  "Set of keys `item` expands to on a character, from its identity name when it has one. An item
   whose subtypes match no base weapon or armour counts with its bare name's key."
  [item]
  (try (set (map :key (mi5e/expand-magic-items [item])))
       (catch IllegalArgumentException _ #{(:key (mi5e/add-key item))})))

(defn owner-items
  "Seq of every custom magic item `username` owns in `db`, pulled whole."
  [db username]
  (map first (d/q '[:find (pull ?e [*]) :in $ ?username :where [?e ::mi5e/owner ?username]]
                  db username)))

(defn name-refused?
  "True when saving `item` in `db` must be refused because its display name is longer than `limit`
   characters. A stored item's unchanged name is never refused, so an item saved before the limit
   applied stays saveable; any new name over the limit is refused."
  [db item limit]
  (let [nm (::mi5e/name item)
        id (:db/id item)]
    (boolean (and (string? nm)
                  (> (count nm) limit)
                  (not (and id (= nm (::mi5e/name (d/pull db [::mi5e/name] id)))))))))

(def max-mint-candidates
  "How many names `mint-identity-name` tries before giving up."
  1000)

(defn mint-identity-name
  "The identity name for a new item: its name, else \"<name> 2\", \"<name> 3\"... the first whose
   keys clash with none in `taken`, a set of keys. Returns a string; throws ex-info
   `:item-name-exhausted` when none of the first `max-mint-candidates` is free."
  [item taken]
  (let [base (mi5e/name-key item)
        free (first (filter #(empty? (filter taken (item-keys (assoc item ::mi5e/identity-name %))))
                            (take max-mint-candidates
                                  (cons base (map #(str base " " %) (iterate inc 2))))))]
    (or free
        (throw (ex-info "No free key for this item name." {:error :item-name-exhausted :name base})))))

(defn identity-for-save
  "What a save of `item` by `username` adds to keep its keys stable, from `db`: for a new item,
   `{:item <item with a minted identity name>}`; for a stored item with no identity name,
   `{:item item :tx [<CAS freezing its stored name>]}`; otherwise `{:item item}`. A client-sent
   identity name is always dropped."
  [db username item]
  (let [item (dissoc item ::mi5e/identity-name)
        id (:db/id item)]
    (if-not id
      (let [taken (into built-in-keys (mapcat item-keys) (owner-items db username))]
        {:item (assoc item ::mi5e/identity-name (mint-identity-name item taken))})
      (let [{stored-name ::mi5e/name frozen ::mi5e/identity-name}
            (d/pull db [::mi5e/name ::mi5e/identity-name] id)]
        (if (or frozen (not stored-name))
          {:item item}
          {:item item :tx [[:db/cas id ::mi5e/identity-name nil stored-name]]})))))

(defonce ^:private ^ConcurrentHashMap owner-locks (ConcurrentHashMap.))

(defn with-owner-lock
  "Calls `f` with no args while holding `username`'s lock, so one owner's item saves run one at a
   time; returns what `f` returns.
   GOTCHA: the lock is per process; a second server instance would need a database-side guard."
  [username f]
  (let [fresh (Object.)
        lock (or (.putIfAbsent owner-locks username fresh) fresh)]
    (locking lock
      (f))))
