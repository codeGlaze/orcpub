(ns orcpub.dnd.e5.share-bundle
  "The homebrew one character depends on, as a :plugins-shaped map grouped by source, for a share
   link. Pure. The closure is the character's selected keys, then every :follow link to a fixpoint,
   then every item pointing in through a :reverse link, repeated until nothing is added
   (library-links/links). Custom magic items are server-side, not plugins, so never included; a
   character's equipped ones travel with the character from the server (used-custom-items).
   Embedded media is stripped (without-embedded-media)."
  (:require [clojure.string :as str]
            [clojure.walk :as walk]
            [orcpub.entity :as entity]
            [orcpub.template :as t]
            [orcpub.common :as common]
            [orcpub.dnd.e5.library :as library]
            [orcpub.dnd.e5.library-links :as links]))

;; Content-type keywords are written as literals (:orcpub.dnd.e5/...) rather
;; than via the ::e5 alias so this namespace stays clj-loadable for `lein test`
;; without pulling the cljs-flavored orcpub.dnd.e5 namespace.
(def ^:private e5-ns "orcpub.dnd.e5")

(def spells      :orcpub.dnd.e5/spells)
(def classes     :orcpub.dnd.e5/classes)
(def subclasses  :orcpub.dnd.e5/subclasses)
(def races       :orcpub.dnd.e5/races)
(def subraces    :orcpub.dnd.e5/subraces)
(def languages   :orcpub.dnd.e5/languages)
(def selections  :orcpub.dnd.e5/selections)

(def content-types
  "The 13 homebrew content types (content_specs/save-specs). A shared bundle may
   contain ONLY these — anything else is rejected by the structural whitelist."
  #{:orcpub.dnd.e5/spells      :orcpub.dnd.e5/monsters    :orcpub.dnd.e5/encounters
    :orcpub.dnd.e5/backgrounds :orcpub.dnd.e5/languages   :orcpub.dnd.e5/invocations
    :orcpub.dnd.e5/boons       :orcpub.dnd.e5/selections  :orcpub.dnd.e5/feats
    :orcpub.dnd.e5/races       :orcpub.dnd.e5/subraces    :orcpub.dnd.e5/subclasses
    :orcpub.dnd.e5/classes})

;; ── Plugin index ────────────────────────────────────────────────────────────

(defn plugin-index
  "Flatten {source {::e5/type {key def}}} into
   {::e5/type {key {:def def :source source}}}, last-source-wins (matching the
   content-map subs). Only keys whose namespace is orcpub.dnd.e5 are treated as
   content, so :disabled? and other bookkeeping keys are ignored."
  [plugins]
  (reduce
   (fn [idx [source pdata]]
     (if-not (map? pdata)
       idx
       (reduce
        (fn [idx [ctype cmap]]
          (if (and (keyword? ctype) (= e5-ns (namespace ctype)) (map? cmap))
            (reduce (fn [idx [k d]]
                      (assoc-in idx [ctype k] {:def d :source source}))
                    idx cmap)
            idx))
        idx pdata)))
   {} plugins))

(defn- types-of
  "Every content-type in the index holding key k."
  [idx k]
  (keep (fn [[ctype cmap]] (when (contains? cmap k) ctype)) idx))

;; ── Pass 1: direct references ────────────────────────────────────────────────

(defn selected-keys
  "Every ::entity/key selected anywhere in the character's option tree
   (all depths, all content types), regardless of whether it is homebrew."
  [character]
  (into #{}
        (comp (map #(get-in % [::t/key ::entity/key]))
              (remove nil?))
        (entity/flatten-options (::entity/options character))))

(defn- direct-refs
  "Seed set {ctype #{keys}}: each selected key that is homebrew, under the content types a pick
   under its selection can be (`library/pick-types`)."
  [idx character]
  (reduce (fn [acc {path ::t/path option ::t/key}]
            (let [k (::entity/key option)]
              (reduce (fn [acc ct] (update acc ct (fnil conj #{}) k))
                      acc (library/pick-types (vec (take-nth 2 path)) (types-of idx k)))))
          {} (entity/flatten-options (::entity/options character))))

;; ── Transitive edges ─────────────────────────────────────────────────────────

;; DEPRECATED 2026-09-27, remove after 2026-12: superseded by library-links/links, which
;; outgoing-refs and add-reverse now read.
#_(defn- spell-key-refs
  "Spell keys a race/subrace/class/subclass def grants, from every known shape."
  [d]
  (concat
   ;; race/subrace granted spells: :spells [{:value {:key k}} ...]
   (keep #(get-in % [:value :key]) (:spells d))
   ;; level-modifiers of type :spell
   (keep (fn [m] (when (= :spell (:type m)) (get-in m [:value :key])))
         (:level-modifiers d))
   ;; class spell grants: {level {slot spell-key}}
   (mapcat (fn [gk] (when-let [m (get d gk)] (mapcat vals (vals m))))
           [:paladin-spells :cleric-spells :warlock-spells])))

#_(defn- language-name-refs
  "Homebrew language keys a def grants by NAME (races/subraces :languages is a
   set of name strings). The one fuzzy edge — resolved via name-to-kw; names
   that do not resolve to a loaded homebrew language are simply not added
   (surface these upstream rather than dropping silently)."
  [idx d]
  (let [lang-idx (get idx languages)]
    (keep (fn [nm]
            (let [k (common/name-to-kw (str nm))]
              (when (contains? lang-idx k) k)))
          (:languages d))))

#_(defn- prop-language-refs
  "Language keys referenced via a :props :language map (feats and friends)."
  [d]
  (keys (get-in d [:props :language])))

#_(defn- selection-refs
  "Selection keys a class references via :level-selections :type."
  [d]
  (keep :type (:level-selections d)))

#_(defn- outgoing-refs
  "All [ctype key] a def points at. Callers filter these against the index."
  [idx ctype d]
  (cond-> []
    (and (= ctype subclasses) (:class d)) (conj [classes (:class d)])
    (and (= ctype subraces) (:race d))    (conj [races (:race d)])
    true (into (for [k (spell-key-refs d)] [spells k]))
    true (into (for [k (language-name-refs idx d)] [languages k]))
    true (into (for [k (prop-language-refs d)] [languages k]))
    true (into (for [k (selection-refs d)] [selections k]))))

(defn- resolve-target
  "The key `v` names through `link`: `v` itself, or for a `:by :name` link the loaded item with
   that name, else the one under the name-derived key (nil when none)."
  [idx link v]
  (if (= :name (:by link))
    (or (some (fn [[k {d :def}]] (when (= v (:name d)) k)) (get idx (:to link)))
        (let [k (common/name-to-kw (str v))]
          (when (contains? (get idx (:to link)) k) k)))
    v))

(defn- outgoing-refs
  "All [ctype key] a def of `ctype` points at through :follow links. Callers filter these
   against the index."
  [idx ctype d]
  (for [link links/links
        :when (and (= :follow (:bundle link)) (links/holds? link ctype))
        v (links/targets link d)
        :let [k (resolve-target idx link v)]
        :when (some? k)]
    [(:to link) k]))

(defn- add-ref [acc ctype k] (update acc ctype (fnil conj #{}) k))
(defn- has-ref? [acc ctype k] (contains? (get acc ctype) k))

(defn- closure
  "Fixpoint over outgoing-refs — add every homebrew def transitively referenced."
  [idx seed]
  (loop [acc seed]
    (let [nxt (reduce
               (fn [a [ctype ks]]
                 (reduce
                  (fn [a k]
                    (let [d (get-in idx [ctype k :def])]
                      (reduce (fn [a [rct rk]]
                                (if (and (get-in idx [rct rk]) (not (has-ref? a rct rk)))
                                  (add-ref a rct rk)
                                  a))
                              a (outgoing-refs idx ctype d))))
                  a ks))
               acc acc)]
      (if (= nxt acc) acc (recur nxt)))))

;; DEPRECATED 2026-09-27, remove after 2026-12: superseded by add-reverse.
#_(defn- add-reverse-spell-lists
  "A homebrew class's spell list is declared ON the spells (:spell-lists
   {class-key true}), so pull every homebrew spell that names an included class."
  [idx acc]
  (let [cls (get acc classes)]
    (if (empty? cls)
      acc
      (reduce (fn [a [spell-key {d :def}]]
                (if (some #(get-in d [:spell-lists %]) cls)
                  (add-ref a spells spell-key)
                  a))
              acc (get idx spells)))))

(defn- add-reverse
  "`acc` plus every item that points, through a :reverse link, at an item already in `acc`."
  [idx acc]
  (reduce
   (fn [a link]
     (let [wanted (get a (:to link))]
       (if (empty? wanted)
         a
         (reduce (fn [a [ctype items]]
                   (if (links/holds? link ctype)
                     (reduce (fn [a [k {d :def}]]
                               (if (some wanted (links/targets link d)) (add-ref a ctype k) a))
                             a items)
                     a))
                 a idx))))
   acc
   (filter #(= :reverse (:bundle %)) links/links)))

(defn- close
  "Fixpoint of `closure` then `add-reverse`: what a reversed item needs is followed too."
  [idx seed]
  (loop [acc seed]
    (let [nxt (add-reverse idx (closure idx acc))]
      (if (= nxt acc) acc (recur nxt)))))

;; ── Emit ─────────────────────────────────────────────────────────────────────

(defn- emit-bundle
  "Rebuild a plugins-shaped {source {ctype {key def}}} map from the resolved set."
  [idx refset]
  (reduce
   (fn [acc [ctype ks]]
     (reduce (fn [acc k]
               (if-let [{d :def src :source} (get-in idx [ctype k])]
                 (assoc-in acc [src ctype k] d)
                 acc))
             acc ks))
   {} refset))

;; ── Public entry point ───────────────────────────────────────────────────────

(defn without-embedded-media
  "The bundle with every data: URI emptied. Homebrew is text; a pasted image, audio clip or video
   would sit in some text field as a data: URI, and a share must not carry one."
  [bundle]
  (walk/postwalk #(if (and (string? %) (re-find #"(?i)^\s*data:" %)) "" %) bundle))

(defn extract-bundle
  "Given a character entity and the full :plugins map, return the plugins-shaped
   sub-map of exactly the homebrew content this character depends on."
  [character plugins]
  (let [idx (plugin-index plugins)]
    (without-embedded-media
     (->> (direct-refs idx character)
          (close idx)
          (emit-bundle idx)))))

;; The share link always carries the character's FULL content — descriptions and
;; all. A feat/trait IS its description, so a "trimmed to fit" link is useless;
;; the codec (share-url) ships the whole payload or, only when it's too big for
;; any link, falls back to a downloadable file. No lossy middle tier.

(defn bundle->edn
  "Serialize a bundle to an EDN string for encoding into a URL."
  [bundle]
  (pr-str bundle))

;; ── Structural whitelist (security layer 5) ──────────────────────────────────
;; Fail-closed SHAPE gate for an untrusted bundle: keeps only {source {content-type
;; {item-key def}}} with a known content type and a letter-leading keyword key. CONTENT
;; is checked later by the .orcbrew import path (salvage + spec + sanitize-item-names).

(defn- flatten-by-type
  "Collapse {source {content-type {key def}}} into {content-type {key def}},
   merging across sources (later sources win, matching the content-lookup subs)."
  [plugins]
  (reduce
   (fn [acc [_src pdata]]
     (if (map? pdata)
       (reduce (fn [acc [ct cmap]]
                 (if (and (contains? content-types ct) (map? cmap))
                   (update acc ct merge cmap)
                   acc))
               acc pdata)
       acc))
   {} plugins))

(defn collisions
  "Keys present in BOTH the shared content and the recipient's library with a
   DIFFERENT definition. These are the entries where the shared (view-scoped)
   version wins on the shared sheet while the recipient's own copy stays
   untouched — the thing worth telling the recipient about. Returns a seq of
   {:content-type ct :key k :name display-name}."
  [shared-plugins library-plugins]
  (let [shared (flatten-by-type shared-plugins)
        lib    (flatten-by-type library-plugins)]
    (for [[ct smap] shared
          [k sdef]  smap
          :let [ldef (get-in lib [ct k])]
          :when (and (some? ldef) (not= ldef sdef))]
      {:content-type ct :key k :name (or (:name sdef) (name k))})))

(defn whitelist-bundle
  "Drop every part of an untrusted bundle that doesn't match the expected shape.
   Returns {:bundle kept-plugins-shaped-map :dropped count-of-rejected-parts}.
   Fails closed: a non-map input, a non-string source, an unknown content type,
   a non-keyword or non-letter-leading item key, or a non-map def are all removed
   rather than trusted."
  [data]
  (if-not (map? data)
    {:bundle {} :dropped 1}
    (reduce-kv
     (fn [acc source pdata]
       (if-not (and (string? source) (map? pdata))
         (update acc :dropped inc)
         (reduce-kv
          (fn [acc ctype cmap]
            (if-not (and (contains? content-types ctype) (map? cmap))
              (update acc :dropped inc)
              (reduce-kv
               (fn [acc k d]
                 (if (and (keyword? k)
                          (common/keyword-starts-with-letter? k)
                          (map? d))
                   (update-in acc [:bundle source ctype] (fnil assoc {}) k d)
                   (update acc :dropped inc)))
               acc cmap)))
          acc pdata)))
     {:bundle {} :dropped 0}
     data)))

;; Custom magic items are carried as their RAW server form (as in
;; ::mi5e/custom-items, less the database ids and owner), so the recipient runs the identical expand pipeline and
;; the raw list drops straight into every seam that reads custom-items. The raw
;; name lives under this namespaced key (mi5e/name).
(def ^:private raw-item-name-key :orcpub.dnd.e5.magic-items/name)
(def ^:private raw-item-owner-key :orcpub.dnd.e5.magic-items/owner)
(def ^:private raw-item-identity-key :orcpub.dnd.e5.magic-items/identity-name)
(def ^:private max-identity-name-length
  "Longest identity name a shared item may carry. Fixed, not the configurable field limit: a frozen
   identity name is whatever name the item had when first saved, which no limit bounded, and it must
   stay valid if the limit is later lowered (plan-item-stable-identity.md)."
  1024)

(defn- checked-identity
  "`raw` with its identity name (the name its keys come from) dropped unless it is a string
   starting with a letter. Length is checked by `over-cap-identity?`."
  [raw]
  (let [n (get raw raw-item-identity-key ::absent)]
    (if (or (= n ::absent)
            (and (string? n) (common/starts-with-letter? (str/trim n))))
      raw
      (dissoc raw raw-item-identity-key))))

(defn- over-cap-identity?
  "True when `raw` carries a string identity name longer than `max-identity-name-length`. Such an
   item is left out whole: without its identity name its keys would not match the character."
  [raw]
  (let [n (get raw raw-item-identity-key)]
    (and (string? n) (> (count n) max-identity-name-length))))

(defn- shareable-item
  "A raw item as it may leave its owner's account: no :db/id at any depth and no owner.
   The viewer draws the item from its fields and needs neither, and both point back at
   the owner's account."
  [raw]
  (walk/postwalk #(if (map? %) (dissoc % :db/id) %) (dissoc raw raw-item-owner-key)))

(defn used-custom-items
  "Raw custom items this character equips. `expand-one` maps a single raw item to
   its expanded, keyed variant(s) (magic-items/expand-magic-items on a 1-item vec)
   — injected so this stays pure/cljc-testable. A weapon/armor item expands to
   several keyed variants (one per subtype); the raw item is kept if the character
   selected ANY of them. Returns a vector of shareable items; empty when none."
  [character raw-items expand-one]
  (let [used (selected-keys character)]
    (into []
          (comp (filter (fn [raw] (some #(contains? used (:key %)) (expand-one raw))))
                (map shareable-item))
          raw-items)))

(defn whitelist-shared
  "Fail-closed structural gate for an UNTRUSTED shared payload. Accepts either the
   container {:plugins {...} :custom-items [...]} or (legacy) a bare plugins map.
   Returns {:plugins <whitelisted> :custom-items <vec of well-formed raw items>
   :left-out-items <names of items left out for an over-long identity name> :dropped n}. A
   custom item is kept only if it's a map with a letter-leading name and an identity name within
   the cap, and loses a malformed identity name; the builder reads its other fields defensively
   (safe-read already forbids code; decode caps size)."
  [data]
  (let [container? (and (map? data)
                        (or (contains? data :plugins) (contains? data :custom-items)))
        plugins-in (if container? (:plugins data) data)
        items-in   (when container? (:custom-items data))
        {pb :bundle pd :dropped} (whitelist-bundle plugins-in)
        ;; A link made before ids were stripped still carries them; drop them on the way in.
        named (if (sequential? items-in)
                (filterv (fn [it]
                           (and (map? it)
                                (let [nm (get it raw-item-name-key)]
                                  (and (string? nm)
                                       (common/starts-with-letter? (str/trim nm))))))
                         items-in)
                [])
        over-cap (filterv over-cap-identity? named)
        items (into [] (comp (remove over-cap-identity?) (map (comp checked-identity shareable-item))) named)
        idropped (if (sequential? items-in) (- (count items-in) (count items)) 0)]
    {:plugins (without-embedded-media pb) :custom-items items
     :left-out-items (mapv #(get % raw-item-name-key) over-cap)
     :dropped (+ pd idropped)}))

(defn share-base
  "The address a share token or payload is appended to (`#s=` / `#c=`): the character link `url`
   with any fragment dropped, since both readers expect theirs to be the only one. Returns a string."
  [url]
  (first (str/split url #"#" 2)))
