;; Saving from the item builder sends the whole item back, and update-entity deletes every nested
;; entity (a modifier, a weapon's range) the save did not send. These pin that an edit loses
;; nothing the builder can show, and that removing a modifier in the builder does delete it.
(ns orcpub.routes.item-save-test
  (:require [clojure.test :refer [deftest is testing]]
            [clojure.walk :as walk]
            [datomic.api :as d]
            [orcpub.routes :as routes]
            [orcpub.fork.branding :as branding]
            [orcpub.db.schema :as schema]
            [orcpub.dnd.e5.magic-items :as mi5e]
            [orcpub.routes.items :as items]
            [orcpub.dnd.e5.weapons :as weapon5e])
  (:import [java.util UUID]))

(defmacro with-conn [conn-binding & body]
  `(let [uri# (str "datomic:mem:item-save-test-" (UUID/randomUUID))
         ~conn-binding (do
                         (d/create-database uri#)
                         (d/connect uri#))]
     (try ~@body
          (finally (d/delete-database uri#)))))

(defn- setup! [conn]
  @(d/transact conn schema/all-schemas)
  @(d/transact conn [{:orcpub.user/username "alice" :orcpub.user/email "alice@test.com"}]))

(defn- save! [conn item]
  (let [{:keys [status body]} (routes/save-item {:conn conn :db (d/db conn)
                                                 :identity {:user "alice"} :transit-params item})]
    (is (= 200 status) (pr-str body))
    body))

(defn- edit-and-save!
  "What the builder does: ::mi/edit-custom-item loads the item through to-internal-item, and
   ::mi/save-item sends from-internal-item of the builder's copy."
  [conn saved change]
  (save! conn (-> saved mi5e/to-internal-item change mi5e/from-internal-item)))

(defn- as-the-builder-shows [item]
  (walk/postwalk #(if (map? %) (dissoc % :db/id) %) (mi5e/to-internal-item item)))

(def ^:private every-modifier-kind
  {:damage-resistance  {:fire true :cold true}
   :condition-immunity {:frightened true}
   :ability            {:str {:value 2 :type :increases-by}
                        :con {:value 19 :type :becomes-at-least}}
   :save               {:dex {:value 1}}
   :speed              {:type :increases-by :value 10}
   :flying-speed       {:type :equals-walking-speed}
   :swimming-speed     {:type :becomes-at-least :value 30}
   :climbing-speed     {:type :increases-by :value 5}})

(deftest saving-an-unchanged-item-keeps-everything
  (with-conn conn
    (setup! conn)
    (testing "a wondrous item with every kind of modifier the builder writes"
      (let [saved   (save! conn {::mi5e/name "Belt of Everything" ::mi5e/type :wondrous-item
                                 ::mi5e/rarity :very-rare ::mi5e/description "Every modifier kind."
                                 ::mi5e/attunement [:any] ::mi5e/magical-ac-bonus 1
                                 ::mi5e/modifiers (mi5e/from-internal-modifiers every-modifier-kind)})
            resaved (edit-and-save! conn saved identity)]
        (is (= (:db/id saved) (:db/id resaved)) "the second save updated the item")
        (is (= every-modifier-kind (::mi5e/internal-modifiers (as-the-builder-shows resaved))))
        (is (= (as-the-builder-shows saved) (as-the-builder-shows resaved)))))
    (testing "a weapon, whose range and versatile damage are nested entities"
      (let [saved   (save! conn {::mi5e/name "Spear of Reach" ::mi5e/type :weapon ::mi5e/rarity :rare
                                 ::mi5e/subtypes [:spear]
                                 ::mi5e/magical-attack-bonus 1 ::mi5e/magical-damage-bonus 1
                                 ::weapon5e/type :simple ::weapon5e/damage-type :piercing
                                 ::weapon5e/damage-die 6 ::weapon5e/damage-die-count 1
                                 ::weapon5e/thrown? true
                                 ::weapon5e/range {::weapon5e/min 20 ::weapon5e/max 60}
                                 ::weapon5e/versatile {::weapon5e/damage-die 8
                                                       ::weapon5e/damage-die-count 1}})
            resaved (edit-and-save! conn saved identity)]
        (is (= {::weapon5e/min 20 ::weapon5e/max 60} (dissoc (::weapon5e/range resaved) :db/id)))
        (is (= (as-the-builder-shows saved) (as-the-builder-shows resaved)))))))

(deftest removing-a-modifier-in-the-builder-deletes-it
  (with-conn conn
    (setup! conn)
    (let [saved   (save! conn {::mi5e/name "Ring of Two" ::mi5e/type :ring ::mi5e/rarity :rare
                               ::mi5e/modifiers (mi5e/from-internal-modifiers
                                                 {:save  {:dex {:value 1}}
                                                  :speed {:type :increases-by :value 10}})})
          resaved (edit-and-save! conn saved #(update % ::mi5e/internal-modifiers dissoc :save))]
      (is (= {:speed {:type :increases-by :value 10}}
             (::mi5e/internal-modifiers (as-the-builder-shows resaved)))))))

;; -- stable keys across renames (plan-item-stable-identity.md) --

(defn- rename!
  "Saves `saved` with its name changed to `new-name` as the builder does; returns the saved item."
  [conn saved new-name]
  (edit-and-save! conn saved #(assoc % ::mi5e/name new-name)))

(defn- stored-before-the-fix!
  "Transacts `item` for alice straight into the database, as items saved before identity names
   existed are stored; returns it pulled whole."
  [conn item]
  (let [{:keys [tempids]} @(d/transact conn [(assoc item :db/id "i" ::mi5e/owner "alice")])]
    (d/pull (d/db conn) '[*] (get tempids "i"))))

(deftest a-new-item-gets-its-name-as-identity
  (with-conn conn
    (setup! conn)
    (let [saved (save! conn {::mi5e/name "Bastard Sword" ::mi5e/type :wondrous-item
                             ::mi5e/identity-name "Sent By The Client"})]
      (is (= "Bastard Sword" (::mi5e/identity-name saved)) "a client-sent identity name is ignored")
      (is (= #{:bastard-sword} (items/item-keys saved))))))

(deftest renames-keep-the-keys
  (with-conn conn
    (setup! conn)
    (testing "an item saved after the fix, renamed twice"
      (let [saved (save! conn {::mi5e/name "Flame Blade" ::mi5e/type :weapon
                               ::mi5e/subtypes [:longsword :shortsword]})
            twice (-> (rename! conn saved "Ember Edge") (as-> s (rename! conn s "Cinder Brand")))]
        (is (= "Cinder Brand" (::mi5e/name twice)))
        (is (= #{:flame-blade-longsword :flame-blade-shortsword} (items/item-keys twice)))))
    (testing "an item stored before the fix freezes its stored name in the save that renames it"
      (let [old (stored-before-the-fix! conn {::mi5e/name "Old Shield" ::mi5e/type :wondrous-item})
            renamed (rename! conn old "New Shield")]
        (is (= "Old Shield" (::mi5e/identity-name renamed)))
        (is (= #{:old-shield} (items/item-keys (rename! conn renamed "Newer Shield"))))))))

(deftest new-items-are-minted-around-taken-keys
  (with-conn conn
    (setup! conn)
    (testing "a new item named like a renamed one"
      (rename! conn (save! conn {::mi5e/name "Bastard Sword" ::mi5e/type :wondrous-item}) "Bastard Blade")
      (let [fresh (save! conn {::mi5e/name "Bastard Sword" ::mi5e/type :wondrous-item})]
        (is (= "Bastard Sword" (::mi5e/name fresh)))
        (is (= #{:bastard-sword-2} (items/item-keys fresh)))))
    (testing "a name that clashes with one of a multi-variant item's keys"
      (save! conn {::mi5e/name "Flame Blade" ::mi5e/type :weapon ::mi5e/subtypes [:longsword :shortsword]})
      (is (= "Flame Blade Longsword 2"
             (::mi5e/identity-name (save! conn {::mi5e/name "Flame Blade Longsword" ::mi5e/type :ring})))))
    (testing "a name that clashes with built-in keys (Longsword, and Longsword +1 to +3)"
      (is (= "Longsword 4" (::mi5e/identity-name (save! conn {::mi5e/name "Longsword" ::mi5e/type :ring})))))))

(deftest simultaneous-saves-agree
  (with-conn conn
    (setup! conn)
    (testing "two creates of one name at once get different keys"
      (let [item {::mi5e/name "Twin Ring" ::mi5e/type :ring}
            a (future (save! conn item))
            b (future (save! conn item))]
        (is (= #{"Twin Ring" "Twin Ring 2"} (set (map ::mi5e/identity-name [@a @b]))))))
    (testing "a freeze computed from a stale read does not overwrite a newer one"
      (let [old (stored-before-the-fix! conn {::mi5e/name "Slow Cloak" ::mi5e/type :wondrous-item})
            stale (items/identity-for-save (d/db conn) "alice" old)]
        (rename! conn old "Fast Cloak")
        (is (thrown? Exception @(d/transact conn (:tx stale)))
            "the second freeze fails its compare-and-set")
        (is (= "Slow Cloak" (::mi5e/identity-name (d/pull (d/db conn) '[*] (:db/id old)))))))))

(deftest minting-gives-up-instead-of-hanging
  (let [taken (set (map #(keyword (str "ring" (when (> % 1) (str "-" %)))) (range 1 (inc items/max-mint-candidates))))]
    (is (thrown-with-msg? clojure.lang.ExceptionInfo #"No free key"
                          (items/mint-identity-name {::mi5e/name "Ring" ::mi5e/type :ring} taken)))))

(defn- save-status
  "The status and body of saving `item` for alice through `routes/save-item`, as [status body]."
  [conn item]
  (let [{:keys [status body]} (routes/save-item {:conn conn :db (d/db conn)
                                                 :identity {:user "alice"} :transit-params item})]
    [status body]))

(deftest names-over-the-text-limit-are-refused-except-an-unchanged-stored-one
  (with-conn conn
    (setup! conn)
    (let [limit (:text branding/field-limits)
          named (fn [n] (apply str "A" (repeat (dec n) "a")))
          ring (fn [n] {::mi5e/name (named n) ::mi5e/type :ring})]
      (testing "a new item at the limit saves; one over it is refused, and nothing is stored"
        (is (= 200 (first (save-status conn (ring limit)))))
        (is (= [400 {:error :item-name-too-long :limit limit}] (save-status conn (ring (inc limit)))))
        (is (empty? (filter #(= (named (inc limit)) (::mi5e/name %)) (items/owner-items (d/db conn) "alice")))))
      (testing "an item stored with a longer name before the limit applied"
        (let [old (stored-before-the-fix! conn (ring (+ limit 50)))]
          (is (= 200 (first (save-status conn (assoc old ::mi5e/description "Edited.")))) "saves with its name unchanged")
          (is (= 400 (first (save-status conn (assoc old ::mi5e/name (named (+ limit 10)))))) "cannot be renamed to another long name")
          (let [[status body] (save-status conn (assoc old ::mi5e/name "Short Ring"))]
            (is (= 200 status) "can be shortened to within the limit")
            (is (= (named (+ limit 50)) (::mi5e/identity-name body)) "and keeps its long name as its identity")))))))

(deftest an-item-whose-subtypes-match-nothing-counts-with-its-bare-key
  ;; Defensive: expand-weapon throws for such an item; item-keys falls back to the bare name's key.
  (is (= #{:odd-blade} (items/item-keys {::mi5e/name "Odd Blade" ::mi5e/type :weapon
                                          ::mi5e/subtypes [:no-such-weapon]}))))

(defn- with-another-save-first
  "Calls `f` with no args while the first `routes/save-entity` call made inside it first runs
   `other` (a no-arg fn that saves something else), as another server's save landing between this
   save's read and its write. Returns what `f` returns."
  [other f]
  (let [save routes/save-entity
        first? (atom true)]
    (with-redefs [routes/save-entity (fn [& args]
                                       (when (compare-and-set! first? true false) (other))
                                       (apply save args))]
      (f))))

(deftest the-name-limit-is-checked-against-the-name-stored-when-the-save-runs
  (with-conn conn
    (setup! conn)
    (let [limit (:text branding/field-limits)
          long-name (apply str "A" (repeat (+ limit 50) "a"))
          ;; frozen already, so neither save adds an identity compare-and-set of its own
          old (stored-before-the-fix! conn {::mi5e/name long-name ::mi5e/identity-name long-name ::mi5e/type :ring})]
      (is (= [400 {:error :item-name-too-long :limit limit}]
             (with-another-save-first
               #(is (= 200 (first (save-status conn (assoc old ::mi5e/name "Short Ring")))))
               #(save-status conn old)))
          "saving the long name over the shortened one is a rename to a long name")
      (is (= "Short Ring" (::mi5e/name (d/pull (d/db conn) '[::mi5e/name] (:db/id old))))))))

(deftest a-create-racing-another-server-still-gets-its-own-key
  (with-conn conn
    (setup! conn)
    (let [ring {::mi5e/name "Twin Ring" ::mi5e/type :ring}
          other (atom nil)
          [status mine] (with-another-save-first #(reset! other (second (save-status conn ring)))
                          #(save-status conn ring))]
      (is (= 200 status))
      (is (= #{"Twin Ring" "Twin Ring 2"} (set (map ::mi5e/identity-name [@other mine])))
          "the save that read before the other committed mints again from a fresh read"))))

(deftest running-out-of-names-is-a-refusal-the-client-can-explain
  (with-conn conn
    (setup! conn)
    (with-redefs [items/max-mint-candidates 1]
      (let [ring {::mi5e/name "Lone Ring" ::mi5e/type :ring}]
        (is (= 200 (first (save-status conn ring))))
        (is (= [409 {:error :item-name-exhausted}] (save-status conn ring))
            "a second new item with no free name left is refused, not thrown")))))
