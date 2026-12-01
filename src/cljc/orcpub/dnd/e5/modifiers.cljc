(ns orcpub.dnd.e5.modifiers
  (:require [clojure.spec.alpha :as spec]
            [clojure.string :as s]
            [orcpub.common :as common]
            [orcpub.modifiers :as mods]
            [orcpub.entity-spec :as es]
            [orcpub.dnd.e5.character :as char5e]
            [orcpub.dnd.e5.character.equipment :as char-equip]
            [orcpub.dnd.e5.skills :as skill5e])
  #?(:cljs (:require-macros [orcpub.entity-spec :as es]
                            [orcpub.modifiers :as mods])))

(defn al-illegal [reason]
  (mods/set-mod ?al-illegal-reasons reason))

(defn used-resource [resource option-name]
  (mods/set-mod ?used-resources {:resource-key resource
                                 :option-name option-name}))

(defn cls [cls-key]
  (mods/modifier ?classes (if ((set ?classes) cls-key)
                            ?classes
                            (conj ?classes cls-key))))

(defn subclass [cls-key subclass-key]
  (mods/modifier ?levels (assoc-in ?levels [cls-key :subclass] subclass-key)))

(defn subclass-name [cls-key subclass-name]
  (mods/modifier ?levels (assoc-in ?levels [cls-key :subclass-name] subclass-name)))

(defn deferred-subclass-name [cls-key]
  (mods/deferred-modifier
    ?levels
    (partial subclass-name cls-key)
    ""))

(defn alignment [alignment]
  (mods/modifier ?alignment alignment))

(defn race [nm]
  (mods/modifier ?race nm))

(defn deferred-race []
  (mods/deferred-modifier
    ?race
    race
    ""))

(defn background [nm]
  (mods/modifier ?background nm))

(defn deferred-background []
  (mods/deferred-modifier
    ?background
    background
    ""))

(defn subrace [nm]
  (mods/modifier ?subrace nm))

(defn deferred-subrace []
  (mods/deferred-modifier
    ?subrace
    subrace
    ""))

(defn resistance-cfg [value qualifier]
  {:value value
   :qualifier qualifier})

(defn damage-resistance [value & [qualifier-text]]
  (mods/set-mod ?damage-resistances (resistance-cfg value qualifier-text) (name value) "damage resistance"))

(defn damage-vulnerability [value & [qualifier-text]]
  (mods/set-mod ?damage-vulnerabilities (resistance-cfg value qualifier-text) (name value) "damage vulnerability"))

(defn damage-immunity [value & [qualifier-text]]
  (mods/set-mod ?damage-immunities (resistance-cfg value qualifier-text) (name value) "damage immunity"))

(defn immunity [value & [qualifier-text]]
  (mods/set-mod ?immunities (resistance-cfg value qualifier-text) (name value) "immunity"))

(defn condition-immunity [value & [qualifier-text]]
  (mods/set-mod ?condition-immunities (resistance-cfg value qualifier-text) (name value) " condition immunity"))

(defn darkvision [value & [order-number]]
  (mods/modifier
   ?darkvision
   value
   "Darkvision"
   (str value " feet")
   nil
   order-number))

(defn darkvision-bonus [value]
  (mods/cum-sum-mod
   ?darkvision-bonus
   value
   "Darkvision"
   (common/bonus-str value)))

(defn speed [value]
  (mods/cum-sum-mod ?speed value "speed" (mods/bonus-str value)))

(defn speed-override [value]
  (mods/vec-mod ?speed-overrides value))

(defn flying-speed-bonus [value]
  (mods/cum-sum-mod ?flying-speed-bonus value "flying speed" (mods/bonus-str value)))

(defn flying-speed-override [value]
  (mods/vec-mod ?flying-speed-overrides value))

(defn flying-speed-equal-to-walking []
  (mods/vec-mod ?flying-speed-overrides ?speed))

(defn swimming-speed [value]
  (mods/cum-sum-mod ?swimming-speed-bonus value "swimming" (mods/bonus-str value)))

(defn swimming-speed-override [value]
  (mods/vec-mod ?swimming-speed-overrides value))

(defn swimming-speed-equal-to-walking []
  (mods/vec-mod ?swimming-speed-overrides ?speed))

(defn climbing-speed [value]
  (mods/cum-sum-mod ?climbing-speed-bonus value "climbing" (mods/bonus-str value)))

(defn climbing-speed-override [value]
  (mods/vec-mod ?climbing-speed-overrides value))

(defn climbing-speed-equal-to-walking []
  (mods/vec-mod ?climbing-speed-overrides ?speed))

(defn unarmored-speed-bonus [value]
  (mods/cum-sum-mod ?unarmored-speed-bonus value "unarmored speed" (mods/bonus-str value)))

(defn add-bonus [x y]
  (+ (or x 0) (or y 0)))

(defn ability [ability bonus]
  (mods/modifier ?ability-increases
                 (update ?ability-increases ability add-bonus bonus)
                 (clojure.string/upper-case (name ability))
                 (mods/bonus-str bonus)))

(defn conditional-ability [ability bonus conditions]
  (mods/modifier ?ability-increases
                   (update ?ability-increases ability add-bonus bonus)
                   (clojure.string/upper-case (name ability))
                   (mods/bonus-str bonus)
                   (vec conditions)))

(defn ability-override [ability value]
  (mods/vec-mod ?ability-overrides {:ability ability :value value}))

(defn level-ability-increase [ability bonus]
  (mods/modifier ?level-ability-increases
                 (update ?level-ability-increases ability add-bonus bonus)
                 (clojure.string/upper-case (name ability))
                 (mods/bonus-str bonus)))

(defn race-ability [ability-kw bonus]
  [(ability ability-kw bonus)
   (mods/modifier ?race-ability-increases
                  (update ?race-ability-increases ability-kw add-bonus bonus))])

(defn subrace-ability [ability-kw bonus]
  [(ability ability-kw bonus)
   (mods/modifier ?subrace-ability-increases
                  (update ?subrace-ability-increases ability-kw add-bonus bonus))])


(defn abilities [abilities]
  (mods/modifier ?base-abilities abilities))

(defn deferred-abilities []
  (mods/deferred-modifier
    ?abilities
    (fn [abils]
      (abilities abils))
    (zipmap char5e/ability-keys (repeat 12))))

(defn deferred-ability-increases []
  (mods/deferred-modifier
    ?ability-increases
    (fn [increases]
      (mods/modifier ?ability-increases (merge-with + increases ?ability-increases)))
    (zipmap char5e/ability-keys (repeat 0))))

(defn saving-throws [cls-kw & abilities]
  (mods/modifier ?saving-throws
                 (apply conj (or ?saving-throws #{}) abilities)
                 nil;;"Saving Throws"
                 nil;;(s/join ", " (map (comp s/upper-case name) abilities))
                 [(or (nil? cls-kw) (= cls-kw (first ?classes)))]))

(defn saving-throw-bonus [ability-kw bonus]
  (mods/modifier ?saving-throw-bonuses
                 (merge-with +
                             ?saving-throw-bonuses
                             {ability-kw bonus})))

(defn saving-throw-bonuses [bonus]
  (mods/modifier ?saving-throw-bonuses
                 (merge-with +
                             ?saving-throw-bonuses
                             (zipmap char5e/ability-keys (repeat bonus)))))

(defn saving-throw-advantage [types & [abilities]]
  (mods/vec-mod ?saving-throw-advantage {:abilities abilities
                                         :types types}))

(defn initiative [bonus]
  (mods/cum-sum-mod ?initiative bonus "Initiative" (mods/bonus-str bonus)))

(defn level [class-key class-nm level hit-die]
  (mods/modifier ?levels (update ?levels class-key merge {:class-name class-nm
                                                          :class-level level
                                                          :hit-die hit-die})))

(defn enough-levels? [class-key total-levels class-level level]
  (or (nil? level)
      (>= (if class-key
            (class-level class-key)
            total-levels)
          level)))

(defn merge-spell-cfg
  "One ?spells-known entry from two grants of the same spell by the same source, `old` (or nil)
   then `new`. Later keys win, except that when only one grant has a `:casting` map, slot casting
   stays open (`:slots :any`): the other grant is an ordinary slot-cast spell. Returns the entry."
  [old new-cfg]
  (let [merged (merge old new-cfg)]
    (if (and old
             (:casting merged)
             (not (and (:casting old) (:casting new-cfg))))
      (assoc-in merged [:casting :slots] :any)
      merged)))

(defn add-spell
  "`spells-known` ({level {[class key] cfg}}) with `cfg` added at `level`, merged into any entry
   already there by `merge-spell-cfg`. Returns the map."
  [spells-known level {:keys [class key] :as cfg}]
  (update-in
   spells-known
   [level
    [class key]]
   merge-spell-cfg
   cfg))

(defmacro spells-known-cfg [level {class-key :class-key :as spell-cfg} min-level conditions]
  `(mods/modifier
    ~'?spells-known
    (if (enough-levels? ~class-key ~'?total-levels ~'?class-level ~min-level)
      (add-spell
       ~'?spells-known
       ~level
       ~spell-cfg)
      ~'?spells-known)
    nil
    nil
    ~conditions))

(defn spell-data
  "A ?spells-known entry: the spell's key, casting ability, display qualifier and source name
   (`class`, a class, race or feat name), plus `casting` when given: how it is cast outside
   ordinary slots (plan-spell-uses-by-source.md). Returns the map."
  [spell-key spellcasting-ability qualifier class & [casting]]
  (cond-> {:key spell-key
           :ability spellcasting-ability
           :qualifier qualifier
           :class class}
    casting (assoc :casting casting)))


(defn spells-known-mode [class-name mode]
  (mods/map-mod ?spells-known-modes class-name mode))

(defn spells-known
  "A modifier granting a known spell at spell `level`, cast with `spellcasting-ability`, listed
   under source name `class`. Optional: `min-level` (character or `class-key` level before it
   applies), `qualifier` (display text) and `casting` (free casts and slot use, `spell-data`)."
  [level spell-key spellcasting-ability class & [min-level qualifier class-key casting]]
  (mods/modifier
    ?spells-known
    (if (enough-levels? class-key ?total-levels ?class-level min-level)
      (add-spell
       ?spells-known
       level
       (spell-data
        spell-key
        spellcasting-ability
        qualifier
        class
        casting))
      ?spells-known)))

(defn spell-slot-factor [class-key factor]
  (mods/map-mod ?spell-slot-factors class-key factor))

(defn spell-save-dc-bonus [bonus]
  (mods/cum-sum-mod ?spell-save-dc-bonus bonus))

(defn spell-attack-modifier-bonus [bonus]
  (mods/cum-sum-mod ?spell-attack-modifier-bonus bonus))

(defn class-spell-bonus
  "A modifier adding `bonus` to one class's spells only: `k` is :dc (spell save DC) or :attack
   (spell attack), `class-nm` the class name its spells carry (\"Warlock\"). Bonuses add up."
  [class-nm k bonus]
  (mods/modifier ?class-spell-bonuses (update-in ?class-spell-bonuses [class-nm k] (fnil + 0) bonus)))

(defn trait-cfg [{:keys [name description class-key level summary page conditions source] :as cfg}]
  (let [class-key? (not (nil? class-key))]
    (mods/modifier ?traits
                   (if (or (nil? level)
                           (>= (if class-key?
                                 (?class-level class-key)
                                 ?total-levels)
                               level))
                     (conj
                      ?traits
                      cfg)
                     ?traits))))

(defn trait [name & [description level summary conditions]]
  (trait-cfg {:name name :description description :level level :summary summary :conditions conditions}))

(defmacro prop-trait [prop {:keys [level conditions class-key] :or {level 1} :as t}]
  (let [all-conditions (conj conditions `(enough-levels? ~class-key ~'?total-levels ~'?class-level ~level))]
    `(mods/modifier
      ~prop
      (conj ~prop ~t)
      nil
      nil
      ~all-conditions)))

(defmacro dependent-trait [t]
  `(prop-trait ~'?traits ~t))

#_(prop-trait
 ?traits
 {:name "Juancho"
  :level 2
  :class-key :fighter
  :summary (str "X " ?total-levels)})

(defmacro dependent-trait-2 [{:keys [level conditions class-key] :or {level 1} :as t}]
  `(mods/modifier ~'?traits
                  (if (enough-levels? ~class-key ~'?total-levels ~'?class-level ~level)
                    (conj
                     ~'?traits
                     ~t)
                    ~'?traits)
                  nil
                  nil
                  ~conditions))

(defn proficiency-bonus [bonus]
  (mods/modifier ?proficiency-bonus bonus))

(defn proficiency-bonus-increase [value]
  (mods/cum-sum-mod ?proficiency-bonus-increase value))

(defmacro skill-proficiency [skill-kw & [source conditions]]
  `(mods/modifier ~'?skill-profs
                  (assoc-in ~'?skill-profs
                            [~skill-kw
                             ~source]
                            true)
                 (skill5e/skill-name ~skill-kw)
                 "proficiency"
                 ~conditions))

(defmacro skill-expertise [kw & [conditions]]
  `(mods/set-mod ~'?skill-expertise
                 ~kw
                 nil
                 nil
                 ~conditions))

(defn skill-bonus [skill-kw bonus]
  (mods/modifier ?additional-skill-bonuses
                 (merge-with
                  +
                  ?additional-skill-bonuses
                  {skill-kw bonus})))

(defn all-skills-bonus [bonus]
  (mods/modifier ?additional-skill-bonuses
                 (merge-with
                  +
                  ?additional-skill-bonuses
                  (into
                   {}
                   (map
                    (fn [k]
                      [k bonus])
                    skill5e/skill-keys)))))

(defn max-hit-points [bonus]
  (mods/cum-sum-mod ?hit-point-level-increases bonus "HP" (mods/bonus-str bonus)))

(defn deferred-max-hit-points []
  (mods/deferred-modifier
    ?hit-point-level-increases
    max-hit-points
    1
    "HP"
    mods/bonus-str))

(defmacro tool-expertise [kw & [conditions]]
  `(mods/set-mod ~'?tool-expertise
                 ~kw
                 nil
                 nil
                 ~conditions))

(defn tool-proficiency [key & [first-class? cls-kw source]]
  (if first-class?
    (mods/modifier ?tool-profs
                   (assoc-in ?tool-profs
                             [key
                              source]
                             true)
                  nil
                  nil
                  [(= cls-kw (first ?classes))])
    (mods/modifier ?tool-profs
                   (assoc-in ?tool-profs
                             [key
                              source]
                             true))))

(defn language [key]
  (mods/set-mod ?languages key))

(defn weapon-proficiency [key & [first-class? cls-kw]]
  (if first-class?
    (mods/set-mod ?weapon-profs
                  key
                  nil
                  nil
                  [(= cls-kw (first ?classes))])
    (mods/set-mod ?weapon-profs
                  key)))

(defn armor-proficiency [key & [first-class? cls-kw]]
  (if first-class?
    (mods/set-mod ?armor-profs
                  key
                  nil
                  nil
                  [(= cls-kw (first ?classes))])
    (mods/set-mod ?armor-profs
                  key)))

(defn light-armor-proficiency [& [first-class? cls-kw]]
  (armor-proficiency :light first-class? cls-kw))

(defn medium-armor-proficiency [& [first-class? cls-kw]]
  (armor-proficiency :medium first-class? cls-kw))

(defn heavy-armor-proficiency [& [first-class? cls-kw]]
  (armor-proficiency :heavy first-class? cls-kw))

(defn shield-armor-proficiency [& [first-class? cls-kw]]
  (armor-proficiency :shields first-class? cls-kw))

(defn passive-perception [bonus]
  (mods/cum-sum-mod ?passive-perception bonus))

(defn passive-investigation [bonus]
  (mods/cum-sum-mod ?passive-investigation bonus))

(defn size [size]
  (mods/modifier ?size size))

(defn equipment-cfg [cfg]
  (if (int? cfg)
    {::char-equip/quantity cfg
     ::char-equip/equipped? true}
    cfg))

(defn add-item-cfg
  "One gear entry after another source adds `added` to `existing`: quantities summed, equipped if
   either source is, other fields merged. Args: two entry maps or nil. Returns `added` unchanged
   when `existing` is nil or either quantity is missing (plan-inventory-kits.md)."
  [existing added]
  (let [qa (::char-equip/quantity existing)
        qb (::char-equip/quantity added)]
    (if (and (number? qa) (number? qb))
      (assoc (merge existing added)
             ::char-equip/quantity (+ qa qb)
             ::char-equip/equipped? (boolean (or (::char-equip/equipped? existing)
                                                 (::char-equip/equipped? added))))
      added)))

(defn weapon
  "Modifier adding `cfg` (a quantity, or an entry map) of weapon `weapon-kw` to ?weapons, summed with
   any other source of the same weapon. Returns the modifier."
  [weapon-kw cfg]
  (mods/modifier ?weapons (update ?weapons weapon-kw add-item-cfg (equipment-cfg cfg))))

(defn magic-weapon
  "Modifier adding `cfg` of magic weapon `weapon-kw` to ?magic-weapons, summed with any other source
   of the same item. Returns the modifier."
  [weapon-kw cfg]
  (mods/modifier ?magic-weapons (update ?magic-weapons weapon-kw add-item-cfg (equipment-cfg cfg))))

(defn deferred-weapon [weapon-kw weapon]
  (mods/deferred-modifier
    ?weapons
    (fn [cfg] (mods/modifier ?weapons (update ?weapons weapon-kw add-item-cfg (equipment-cfg cfg))))
    1))

(defn deferred-magic-item-fn [equipment-mod-fn
                              {:keys [:orcpub.dnd.e5.magic-items/magical-ac-bonus
                                      :orcpub.dnd.e5.magic-items/modifiers] :as item}
                              & [include-magic-bonus?]]
  (fn [cfg]
    (let [equipment-mod (equipment-mod-fn cfg)]
      (if (::char-equip/equipped? cfg)
        (let [mods (concat [equipment-mod]
                           ;; CHARACTER magic (Ring/Cloak of Protection): applies to whichever AC
                           ;; calculation wins, so it is a bonus. Distinct from ITEM magic, the
                           ;; ::magical-ac-bonus field on a worn armor or shield, which is part of
                           ;; that item's own value.
                           (when (and include-magic-bonus? magical-ac-bonus)
                             [(mods/vec-mod ?ac-bonus-fns (fn [_ _] magical-ac-bonus))])
                           modifiers)]
          mods)
        equipment-mod))))

(defn deferred-magic-weapon [weapon-kw {:keys [modifiers] :as weapon}]
  (mods/deferred-modifier
    ?magic-weapons
    (deferred-magic-item-fn #(mods/modifier ?magic-weapons (update ?magic-weapons weapon-kw add-item-cfg (equipment-cfg %))) weapon)
    1))

(defn armor
  "Modifier adding `cfg` (a quantity, or an entry map) of armor `armor-kw` to ?armor, summed with any
   other source of the same armor. Returns the modifier."
  [armor-kw cfg]
  (mods/modifier ?armor (update ?armor armor-kw add-item-cfg (equipment-cfg cfg))))

(defn deferred-armor [armor-kw armor]
  (mods/deferred-modifier
    ?armor
    (fn [cfg] (mods/modifier ?armor (update ?armor armor-kw add-item-cfg (equipment-cfg cfg))))
    1))

(defn deferred-magic-armor [armor-kw armor]
  (mods/deferred-modifier
    ?armor
    (deferred-magic-item-fn (fn [cfg] (mods/modifier ?magic-armor (update ?magic-armor armor-kw add-item-cfg (equipment-cfg cfg)))) armor)
    1))

(defn equipment
  "Modifier adding `cfg` (a quantity, or an entry map) of gear `equipment-kw` to ?equipment, summed
   with any other source of the same item. Returns the modifier."
  [equipment-kw cfg]
  (mods/modifier ?equipment (update ?equipment equipment-kw add-item-cfg (equipment-cfg cfg))))

(defn deferred-equipment
  "Deferred modifier for a stored gear pick of `equipment-kw`: adds the pick's entry to ?equipment,
   summed with any other source of the same item. Returns the modifier."
  [equipment-kw equipment]
  (mods/deferred-modifier
    ?equipment
    (fn [cfg] (mods/modifier ?equipment (update ?equipment equipment-kw add-item-cfg (equipment-cfg cfg))))
    1))

(defn deferred-treasure [treasure-kw treasure]
  (mods/deferred-modifier
    ?treasure
    (fn [cfg] (mods/map-mod ?treasure treasure-kw (equipment-cfg cfg)))
    1))

(defn magic-item [item-kw item item-cfg]
  (let [item-fn (deferred-magic-item-fn
                  (fn [cfg]
                    (mods/map-mod ?magic-items item-kw (equipment-cfg item-cfg)))
                  item
                  true)]
    (item-fn item-cfg)))

(defn deferred-magic-item [item-kw item]
  (mods/deferred-modifier
    ?magic-items
    (deferred-magic-item-fn
      (fn [cfg]
        (mods/map-mod ?magic-items item-kw (equipment-cfg cfg)))
      item
      true)
    1
    "MAGIC ITEM"))

(defn extra-attack []
  (mods/cum-sum-mod ?extra-attacks 1))

(defn num-attacks [num]
  (mods/vec-mod ?number-of-attacks num))

(defn ranged-attack-bonus [bonus]
  (mods/cum-sum-mod ?ranged-attack-bonus bonus))

(defn attack-modifier-fn [bonus-fn]
  (mods/vec-mod ?attack-modifier-fns bonus-fn))

(defn
  ^{:doc "For applying generic damage bonuses from various sources, to various sources. Controlled by functions to filter or specify conditions"
    :user/comment "May be best to keep this and remove melee-damage-bonus-fn (and never add the ranged-damage-bonus-fn). Undecided."}

  damage-bonus-fn [bonus-fn]
  (mods/vec-mod ?damage-bonus-fns bonus-fn))

(defn melee-damage-bonus-fn [bonus-fn]
  (mods/vec-mod ?melee-damage-bonus-fns bonus-fn))

(defn armored-ac-bonus [bonus]
  (mods/cum-sum-mod ?armored-ac-bonus bonus))

(defn unarmored-ac-bonus
  "A flat bonus while wearing no armor and using no shield — Bracers of Defense. A BONUS, so it
  stacks onto whichever AC calculation wins.
  GOTCHA: goes through ?ac-bonus-fns, not ?unarmored-ac-bonus, whose values compete and lose to
  ?natural-ac-bonus in ?unarmored-armor-class. See armor-class-refactor.md."
  [bonus]
  (mods/vec-mod ?ac-bonus-fns (fn [armor shield] (if (or armor shield) 0 bonus))))

(defn natural-ac-bonus [bonus]
  (mods/cum-sum-mod ?natural-ac-bonus bonus))

(defmacro ac-bonus-fn [bonus-fn]
  `(mods/vec-mod ~'?ac-bonus-fns ~bonus-fn))

(defmacro ac-formula
  "Register a whole AC calculation — unarmored defense, natural armor, homebrew. `formula-fn` is
  (fn [armor shield] -> number); return 0 when it does not apply.

  GOTCHA: calculations COMPETE (max) and never stack. A flat +N belongs in ac-bonus, which sums
  onto whichever calculation won."
  [formula-fn]
  `(mods/vec-mod ~'?ac-fns ~formula-fn))

(defn unarmored-defense [cls]
  (mods/vec-mod ?unarmored-defense cls))

(defmacro attack [atk]
  `(mods/modifier ~'?attacks
                  (conj
                   ~'?attacks
                   ~atk)))

(defn critical [roll-value]
  (mods/set-mod ?critical roll-value))


(defmacro action [action]
  `(mods/modifier ~'?actions
                  (conj
                   ~'?actions
                   ~action)))

(defmacro bonus-action [action]
  `(prop-trait ~'?bonus-actions ~action))

(defmacro reaction [action]
  `(prop-trait ~'?reactions ~action))

(defmacro level-val [level mappings]
  (let [flat-mappings (conj (vec (apply concat (sort-by first > (dissoc mappings :default)))) (:default mappings))]
    `(condp <= ~level ~@flat-mappings)))

(defn
  ^{:doc "Function that allows application of attack modifiers to specific weapons."
    :user/comment "Moved from a disused, soon to be trimmed, namespace."}

  weapon-attack-bonus-mod [weapons bonus]
  (attack-modifier-fn
   (fn [{kw :key base-kw :base-key}]
     (if (weapons kw)
       bonus
       0))))

(defn
  ^{:doc "Function that allows application of damage bonuses to specific weapons."
    :user/comment "Duplicated from weapon-attack-bonus-mod. May be better to combine the two with a third arg to differentiate"}

  weapon-damage-bonus-mod [weapons bonus]
  (damage-bonus-fn
   (fn [{kw :key base-kw :base-key}]
     (if (weapons kw)
       bonus
       0))))

(def mods-map
  {:ability ability
   :ability-override ability-override
   :saving-throw-bonus saving-throw-bonus
   :damage-resistance damage-resistance
   :damage-vulnerability damage-vulnerability
   :damage-immunity damage-immunity
   :condition-immunity condition-immunity
   :darkvision darkvision
   :darkvision-bonus darkvision-bonus
   :speed speed
   :speed-override speed-override
   :flying-speed-bonus flying-speed-bonus
   :flying-speed-override flying-speed-override
   :flying-speed-equal-to-walking flying-speed-equal-to-walking
   :swimming-speed swimming-speed
   :swimming-speed-override swimming-speed-override
   :swimming-speed-equal-to-walking swimming-speed-equal-to-walking
   :climbing-speed climbing-speed
   :climbing-speed-override climbing-speed-override
   :climbing-speed-equal-to-walking climbing-speed-equal-to-walking})


(defn build-modifiers [mod-cfgs]
  (concat
   (remove ::mods/args mod-cfgs)
   (sequence
    (comp
     (filter ::mods/args)
     (map
      (fn [{:keys [::mods/key ::mods/args]}]
        (let [raw-args (mods/raw-args args)
              mod-fn (mods-map key)]
          (when mod-fn
            (apply mod-fn raw-args)))))
     (remove nil?))
    mod-cfgs)))
