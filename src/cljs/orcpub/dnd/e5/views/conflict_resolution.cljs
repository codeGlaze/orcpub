(ns orcpub.dnd.e5.views.conflict-resolution
  "Conflict resolution modal, export warning modal, and combined overlay.
   Handles import key conflicts and missing-field warnings during orcbrew export."
  (:require [orcpub.components :as comps]
            [re-frame.core :refer [subscribe dispatch]]
            [clojure.string :as s]
            [orcpub.dnd.e5.orcbrew-validation :as orcbrew-val]
            [orcpub.dnd.e5.views.import-log :as import-log]))

(defn- radio-option
  "Styled radio option with color-coded left border for visual identity.
   variant is one of :rename, :keep, :skip — maps to CSS class."
  [selected? on-click label variant]
  [:div {:class (str "conflict-radio conflict-radio-" (name variant)
                     (when selected? " selected"))
         :on-click on-click}
   [:label.flex.align-items-c.pointer
    ;; fa-dot-circle-o / fa-circle-o are Font Awesome 4 names. This app serves 5,
    ;; where both were renamed, so neither drew anything: every radio was blank and
    ;; the only sign of a selection was a faint tint. The hollow one lives in the
    ;; regular family, hence the different prefix.
    [:i {:class (str "radio-icon "
                     (if selected? "fa fa-dot-circle" "far fa-circle"))}]
    label]])

;; Canonical set now lives in orcbrew-validation (events + views both read it).
(def collision-risk-types orcbrew-val/collision-risk-types)

(defn conflict-resolution-item
  "Renders a single conflict with resolution options."
  [{:keys [id type key content-type content-type-name sources
           import-source import-name existing-source existing-name
           suggested-renames suggested-new-key suggested-existing-key
           suggested-new-name suggested-existing-name] :as conflict}
   decision]
  (let [selected-action (:action decision)
        disable-side    (:disable decision)   ; for :keep-both-disable
        keeper          (:keeper decision)    ; for internal: which source keeps the key
        ;; Loud vs quiet: only the collapse types actually misbehave when both
        ;; copies stay enabled; the rest just duplicate. Match the warning to it.
        risky?          (contains? collision-risk-types content-type)]
    [:div.conflict-item

     ;; Conflict description
     [:div.conflict-item-header
      [:span.f-w-b.f-s-14.conflict-item-key
       (str ":" (clojure.core/name key))]
      [:span.conflict-item-type
       (str "(" content-type-name ")")]]

     ;; Severity note — loud only for the types where a same-key duplicate is a
     ;; real problem (one wins unpredictably), quiet otherwise.
     (when risky?
       [:div.conflict-warn-note.f-s-11
        [:i.fa.fa-exclamation-triangle]
        "Two of these can't coexist — the app keeps only one, and which one is unpredictable. Pick which keeps the name."])

     (if (= type :internal)
       ;; Internal conflict: same key in multiple sources within import
       [:div
        [:div.f-s-12.conflict-item-desc
         "This key appears in multiple sources:"]
        [:div.conflict-item-detail
         (for [{:keys [source name]} sources]
           ^{:key source}
           [:div.f-s-12.conflict-source-row
            [:strong.conflict-source-import source]
            (when name [:span.conflict-source-label (str " - " name)])])]]

       ;; External conflict: imported key conflicts with existing
       [:div
        [:div.f-s-12.conflict-item-desc
         "This key conflicts with existing content:"]
        [:div.f-s-12.conflict-item-detail
         [:div.conflict-source-row
          [:span.conflict-source-label "Import: "]
          [:strong.conflict-source-import import-name]
          [:span.conflict-source-origin (str " from " import-source)]]
         [:div.conflict-source-row
          [:span.conflict-source-label "Existing: "]
          [:strong.conflict-source-existing existing-name]
          [:span.conflict-source-origin (str " from " existing-source)]]]])

     ;; Resolution options
     [:div.conflict-options
      [:div.conflict-options-label "Choose resolution:"]

      ;; Rename option(s). EXTERNAL: rename the single import (existing stays base).
      ;; INTERNAL (all within one import): pick which SOURCE keeps the key; the
      ;; others get renamed — the "who stays base" choice for the peer case.
      (if (= type :internal)
        [:div
         (for [{:keys [source]} sources]
           ^{:key source}
           [radio-option
            (and (= :rename-import selected-action) (= source keeper))
            #(dispatch [:set-conflict-decision id
                        {:action :rename-import
                         :keeper source
                         :renames (vec (remove (fn [r] (= source (:source r))) suggested-renames))}])
            [:span "Keep " [:strong source] "'s "
             [:code.conflict-code (str ":" (clojure.core/name key))]
             " — rename the other source(s)"]
            :rename])]
        [radio-option
         (= selected-action :rename-import)
         #(dispatch [:set-conflict-decision id
                     {:action :rename-import
                      :source (or import-source (-> sources first :source))
                      :new-key (or suggested-new-key
                                   (-> suggested-renames first :new-key))
                      :new-name (or suggested-new-name
                                    (-> suggested-renames first :new-name))}])
         [:span
          [:span "Rename imported copy to: "]
          [:strong (or suggested-new-name (-> suggested-renames first :new-name))]
          [:span " — key "]
          [:code.conflict-code
           (str ":" (clojure.core/name (or suggested-new-key (-> suggested-renames first :new-key))))]]
         :rename])

      ;; Option: rename the EXISTING one instead, so the import keeps the name and
      ;; becomes base — the moderator's "decide what stays base". External only
      ;; (for internal/peer, "who stays base" is the rename-import keeper picker).
      (when (and (= type :external) suggested-existing-key)
        [radio-option
         (= selected-action :rename-existing)
         #(dispatch [:set-conflict-decision id
                     {:action :rename-existing
                      :source existing-source
                      :new-key suggested-existing-key
                      :new-name suggested-existing-name}])
         [:span
          [:span "Keep the import as "]
          [:code.conflict-code (str ":" (clojure.core/name key))]
          [:span "; rename your existing one to: "]
          [:strong suggested-existing-name]
          [:span " — key "]
          [:code.conflict-code (str ":" (clojure.core/name suggested-existing-key))]]
         :rename])

      ;; Option: Keep both. Honest label — for the collapse types this does NOT
      ;; reliably override (the winner is unpredictable); for the rest both just
      ;; appear. (A follow-up adds "keep both, turn one off" for a chosen winner.)
      [radio-option
       (= selected-action :keep-both)
       #(dispatch [:set-conflict-decision id {:action :keep-both}])
       (if risky?
         [:span "Keep both as-is — "
          [:span {:style {:color "#ffd21a"}}
           [:i.fa.fa-exclamation-triangle.m-r-5]
           "not recommended: which one the app uses is unpredictable"]]
         [:span "Keep both — they'll both appear as separate options"])
       :keep]

      ;; Options: keep both, turn ONE off — a deterministic winner (only for the
      ;; external existing-vs-import case; the internal/peer case is a follow-up).
      ;; For the collapse types this is the resolution to steer toward.
      (when (= type :external)
        [:div
         [radio-option
          (and (= :keep-both-disable selected-action) (= :import disable-side))
          #(dispatch [:set-conflict-decision id {:action :keep-both-disable :disable :import}])
          [:span "Keep both — use your existing one, turn the import "
           [:strong "off"] " (leave it disabled in My Content)"]
          :rename]
         [radio-option
          (and (= :keep-both-disable selected-action) (= :existing disable-side))
          #(dispatch [:set-conflict-decision id {:action :keep-both-disable :disable :existing}])
          [:span "Keep both — use the import, turn your existing one "
           [:strong "off"]]
          :rename]])

      ;; Option: Skip
      [radio-option
       (= selected-action :skip)
       #(dispatch [:set-conflict-decision id {:action :skip}])
       [:span "Skip this one (leave it as-is)"]
       :skip]]]))

(defn- summary-line
  "One plain-language recap row in the opinionated summary, with an icon."
  [icon color text]
  [:div.flex.align-items-c {:style {:margin "6px 0"}}
   [:i.fa.m-r-5 {:class icon :style {:color color :width "16px"}}]
   [:span.f-s-14 text]])

(defn opinionated-summary
  "Plain-language recap of what the safe defaults did, grouped by outcome. Reads
   the live decisions, so it stays accurate if the user tweaks a few in Review and
   comes back. Each line maps to a default from opinionated-default-decision."
  [conflicts decisions]
  (let [ds       (map #(get decisions (:id %)) conflicts)
        n-off    (count (filter #(and (= :keep-both-disable (:action %)) (= :import (:disable %))) ds))
        n-onx    (count (filter #(and (= :keep-both-disable (:action %)) (= :existing (:disable %))) ds))
        n-rename (count (filter #(= :rename-import (:action %)) ds))
        n-rex    (count (filter #(= :rename-existing (:action %)) ds))
        n-both   (count (filter #(= :keep-both (:action %)) ds))
        n-skip   (count (filter #(= :skip (:action %)) ds))
        plur     (fn [n] (when (not= 1 n) "s"))]
    [:div
     (when (pos? n-off)
       [summary-line "fa-power-off" "#d9a520"
        (str n-off " item" (plur n-off) " already exist" (when (= 1 n-off) "s")
             " in your library — the imported cop" (if (= 1 n-off) "y is" "ies are")
             " turned off so nothing changes (shown as \"compatibility\" in My Content).")])
     (when (pos? n-rename)
       [summary-line "fa-i-cursor" "#6ea8dc"
        (str n-rename " duplicate key" (plur n-rename) " renamed so both copies are kept.")])
     (when (pos? n-both)
       [summary-line "fa-clone" "#8fbf8f"
        (str n-both " harmless duplicate" (plur n-both) " kept alongside your content.")])
     (when (pos? n-rex)
       [summary-line "fa-i-cursor" "#6ea8dc"
        (str n-rex " existing item" (plur n-rex) " renamed to let the import keep the name.")])
     (when (pos? n-onx)
       [summary-line "fa-power-off" "#d9a520"
        (str "Your existing " n-onx " item" (plur n-onx) " turned off in favor of the import.")])
     (when (pos? n-skip)
       [summary-line "fa-ban" "#c98a8a"
        (str n-skip " item" (plur n-skip) " skipped (not imported).")])]))

(defn- conflict-resolution-simple
  "The opinionated default view: a plain-language summary of the safe auto-
   resolution + a one-click Import, with 'Review / change' into the advanced
   per-conflict panel. Mirrors the export-warning modal's opinionated pattern."
  [import-name conflicts decisions]
  [:div.conflict-modal
   [:div.conflict-modal-header
    [:div.flex.align-items-c
     [:span.f-s-18.f-w-b.conflict-title "Ready to import"]]
    [:div.f-s-12.conflict-subtitle (str "Importing: " import-name)]
    [:div.f-s-12.conflict-count
     (str (count conflicts) " key conflict" (when (not= 1 (count conflicts)) "s")
          " — resolved safely so nothing you already have is overwritten.")]]

   [:div.conflict-modal-body
    [opinionated-summary conflicts decisions]]

   [:div.conflict-modal-footer
    [:span.link-button
     {:on-click #(dispatch [:cancel-conflict-resolution])}
     "Cancel Import"]
    [:button.form-button
     {:on-click #(dispatch [:set-conflict-view :advanced])}
     "Review / change"]
    [:button.form-button
     {:on-click #(dispatch [:apply-conflict-resolutions])}
     "Import with default fixes"]]])

(defn- conflict-resolution-advanced
  "The full per-conflict panel for `conflicts` and their `decisions` in import `import-name`;
   `library?` labels it as a library check, `simple-available?` offers Back to summary, and
   `bulk-action` (:suggested, :rename-all or nil) picks the status line saying what the last bulk
   button selected. Reached via 'Review / change', or opened directly for library resolutions.
   Returns hiccup."
  [import-name conflicts decisions library? simple-available? bulk-action]
  (let [all-decided? (every? #(contains? decisions (:id %)) conflicts)]
    [:div.conflict-modal
     [:div.conflict-modal-header
      [:div.flex.align-items-c
       [:span.f-s-18.f-w-b.conflict-title.warn "Key Conflicts Detected"]]
      [:div.f-s-12.conflict-subtitle
       (str (if library? "In: " "Importing: ") import-name)]
      [:div.f-s-12.conflict-count
       ;; In an import every conflict already carries a suggested fix, so telling
       ;; someone they are blocked is untrue and makes a resolved screen read as a
       ;; problem. The library flow really does start empty.
       (if all-decided?
         (str (count conflicts) " conflict" (when (not= 1 (count conflicts)) "s")
              " — all choices are set. You can change them before applying.")
         (str (count conflicts) " conflict(s) need resolution"
              (if library? "." " before import can continue.")))]]

     [:div.conflict-modal-body
      (for [conflict conflicts]
        ^{:key (:id conflict)}
        [conflict-resolution-item conflict (get decisions (:id conflict))])]

     [:div {:role "status"
            :style (when bulk-action
                     {:padding "8px 20px"
                      :flex-shrink 0
                      :color "rgba(255,255,255,0.85)"})}
      (case bulk-action
        :suggested "Suggested choices selected. Apply to confirm."
        :rename-all "Rename selected for every conflict. Apply to confirm."
        nil)]

     [:div.conflict-modal-footer
      ;; Back to the plain summary — only when we came from it (a real import).
      (when simple-available?
        [:span.link-button
         {:on-click #(dispatch [:set-conflict-view :simple])}
         "‹ Back to summary"])
      [:span.link-button
       {:on-click #(dispatch [:cancel-conflict-resolution])}
       (if library? "Cancel" "Cancel Import")]
      [:button.form-button
       {:title "Put every conflict back to the fix suggested for its content type"
        :on-click #(dispatch [:use-suggested-conflict-decisions])}
       "Use suggested"]
      [:button.form-button
       {:title "Resolve every conflict by renaming, ignoring the suggestions"
        :on-click #(dispatch [:rename-all-conflicts])}
       "Rename All"]
      [:button.form-button
       {:class (when-not all-decided? "disabled")
        :disabled (not all-decided?)
        :on-click #(when all-decided?
                     (dispatch [:apply-conflict-resolutions]))}
       (if all-decided?
         (if library? "Apply" "Apply & Import")
         (str "Resolve All (" (count decisions) "/" (count conflicts) ")"))]]]))

(defn conflict-resolution-modal []
  (let [resolution @(subscribe [:conflict-resolution])
        {:keys [active? import-name conflicts decisions mode view bulk-action]} resolution
        library? (= mode :library)   ; resolving already-loaded content, not an import
        import?  (= mode :import)]
    (when active?
      [:div.conflict-backdrop
       (if (= :simple view)
         [conflict-resolution-simple import-name conflicts decisions]
         [conflict-resolution-advanced import-name conflicts decisions library? import? bulk-action])])))

;; ============================================================================
;; Export Warning Modal — inline editing for missing required fields
;; ============================================================================

(def content-type-display-names
  {:orcpub.dnd.e5/classes "Classes"
   :orcpub.dnd.e5/subclasses "Subclasses"
   :orcpub.dnd.e5/races "Races"
   :orcpub.dnd.e5/subraces "Subraces"
   :orcpub.dnd.e5/backgrounds "Backgrounds"
   :orcpub.dnd.e5/feats "Feats"
   :orcpub.dnd.e5/spells "Spells"
   :orcpub.dnd.e5/monsters "Monsters"
   :orcpub.dnd.e5/invocations "Invocations"
   :orcpub.dnd.e5/languages "Languages"
   :orcpub.dnd.e5/selections "Selections"
   :orcpub.dnd.e5/encounters "Encounters"})

(def spell-schools
  ["abjuration" "conjuration" "divination" "enchantment"
   "evocation" "illusion" "necromancy" "transmutation"])

(def dropdown-fields #{:level :school})

(defn- field-editor
  "Renders the appropriate inline editor for a missing field."
  [edit-path field-key current-value plugin-data]
  (let [edits @(subscribe [:export-warning-edits])
        val (or (get edits edit-path) current-value "")]
    [:div.export-edit-row
     [:span.export-edit-label (clojure.core/name field-key)]
     (cond
       ;; Spell level: dropdown 0-9
       (= field-key :level)
       [:select.export-edit-select
        {:class (when-not (contains? edits edit-path) "unfilled")
         :value (str val)
         :on-change #(let [v (comps/event-value %)]
                       (if (= v "")
                         (dispatch [:remove-export-edit edit-path])
                         (dispatch [:update-export-edit
                                    edit-path
                                    (js/parseInt v)])))}
        [:option {:value ""} "—"]
        (for [n (range 10)]
          ^{:key n}
          [:option {:value (str n)} (if (zero? n) "Cantrip" (str n))])]

       ;; Spell school: dropdown
       (= field-key :school)
       [:select.export-edit-select
        {:class (when-not (contains? edits edit-path) "unfilled")
         :value (str val)
         :on-change #(let [v (comps/event-value %)]
                       (if (= v "")
                         (dispatch [:remove-export-edit edit-path])
                         (dispatch [:update-export-edit edit-path v])))}
        [:option {:value ""} "—"]
        (for [school spell-schools]
          ^{:key school}
          [:option {:value school} (s/capitalize school)])]

       ;; Default: text input (covers :name and anything else)
       :else
       [:input.export-edit-input
        {:type "text"
         :placeholder (str "Enter " (clojure.core/name field-key))
         :value val
         :on-change #(dispatch [:update-export-edit
                                edit-path
                                (comps/event-value %)])}])]))

(defn item-heading
  "Title and subtitle for an item in the missing-fields dialog. A nameless item reads
   as the placeholder Export & Auto-Fix gives it -- \"Unnamed Spell\" -- with its key
   beneath, where the dialog used to show a bare :no-name."
  [content-type item-name item-key]
  (if (s/blank? item-name)
    {:title (str "Unnamed " (get orcbrew-val/content-type-singular content-type "Item"))
     :subtitle (when item-key (str ":" (name item-key)))}
    {:title (str item-name)}))

(defn- item-issue-editor
  "Renders inline editors for a single item's missing fields + traits."
  [plugin-name content-type {:keys [key name missing-fields
                                    traits-missing-names traits-needing-names]}
   plugin-data]
  [:div {:style {:padding "8px 12px"
                 :border-bottom "1px solid rgba(255,255,255,0.1)"}}
   (let [{:keys [title subtitle]} (item-heading content-type name key)]
     [:div.issue-item-heading
      [:div.f-w-b title]
      (when subtitle [:div.issue-item-key subtitle])])

   ;; Missing top-level fields (dropdowns first — they block export)
   (let [sorted-fields (concat (filter dropdown-fields missing-fields)
                               (remove dropdown-fields missing-fields))]
     (for [field sorted-fields]
       ^{:key field}
       [field-editor
        [plugin-name content-type key field]
        field
        (get-in plugin-data [content-type key field])
        plugin-data]))

   ;; Traits missing :name
   (when (and traits-needing-names (seq traits-needing-names))
     [:div {:style {:margin-top "4px" :padding-left "12px"
                    :border-left "2px solid rgba(255,255,255,0.1)"}}
      [:div {:style {:font-size "11px" :color "rgba(255,255,255,0.4)"
                     :margin-bottom "4px"}}
       (str traits-missing-names " trait(s) missing names:")]
      (for [{:keys [index]} traits-needing-names]
        ^{:key index}
        [field-editor
         [plugin-name content-type key :trait index :name]
         :name
         nil
         plugin-data])])])

(defn- plugin-issues-section
  "Renders all issues for one plugin, grouped by content type."
  [{:keys [name plugin issues]}]
  [:div
   (for [{:keys [content-type invalid-items]} issues]
     ^{:key content-type}
     [:div {:style {:margin-bottom "8px"}}
      [:div {:style {:font-size "12px" :font-weight "bold"
                     :color "#f0a100" :padding "4px 12px"}}
       (get content-type-display-names content-type
            (clojure.core/name content-type))
       (str " (" (count invalid-items) ")")]
      (for [item invalid-items]
        ^{:key (:key item)}
        [item-issue-editor name content-type item plugin])])])

(defn export-warning-modal []
  (let [warning @(subscribe [:export-warning])
        {:keys [active? mode plugins warnings show-export-as-is? edits format]} warning
        multi? (= mode :multi)
        total-items (reduce + 0 (for [p plugins
                                      i (:issues p)]
                                  (count (:invalid-items i))))
        total-dropdowns (reduce + 0
                          (for [p plugins
                                {:keys [content-type invalid-items]} (:issues p)
                                {:keys [missing-fields]} invalid-items
                                field missing-fields
                                :when (dropdown-fields field)]
                            1))
        filled-dropdowns (reduce + 0
                           (for [p plugins
                                 {:keys [content-type invalid-items]} (:issues p)
                                 {:keys [key missing-fields]} invalid-items
                                 field missing-fields
                                 :when (dropdown-fields field)]
                             (if (contains? edits [(:name p) content-type key field]) 1 0)))
        all-filled? (= filled-dropdowns total-dropdowns)]
    (when active?
      [:div.conflict-backdrop
       [:div.conflict-modal

        ;; Header
        [:div.conflict-modal-header
         [:div.flex.align-items-c
          [:span.f-s-18.f-w-b.conflict-title.warn "Missing Required Fields"]]
         [:div.f-s-12.conflict-subtitle
          (if multi?
            (str "Exporting: " (count plugins) " plugin"
                 (when (not= 1 (count plugins)) "s") " with issues")
            (str "Exporting: " (:name (first plugins))))]
         [:div.f-s-12.conflict-count
          (str total-items (if (= 1 total-items) " item needs" " items need")
               " attention. Fix inline or export with auto-filled placeholders.")]]

        ;; Body — collapsible per-plugin for multi, flat for single
        [:div.conflict-modal-body {:style {:max-height "400px"}}
         (if multi?
           (for [{:keys [name] :as plugin-info} plugins]
             ^{:key name}
             [import-log/collapsible-section
              {:title name
               :icon "fa-cube"
               :icon-color "#f0a100"
               :bg-color "rgba(240, 161, 0, 0.08)"
               :border-color "#f0a100"
               :default-expanded? (<= (count plugins) 3)}
              [plugin-issues-section plugin-info]])
           ;; Single plugin — render flat
           [plugin-issues-section (first plugins)])]

        ;; Footer
        [:div.conflict-modal-footer
         {:style {:display "flex" :align-items "center" :gap "8px"}}

         ;; Bug icon + hidden export-as-is
         [:div.flex.align-items-c {:style {:flex-shrink 0}}
          [:i.fa.fa-bug.export-bug-toggle
           {:class (when show-export-as-is? "active")
            :title "Developer options"
            :on-click #(dispatch [:toggle-export-as-is])}]
          (when show-export-as-is?
            [:span.export-as-is-link
             {:on-click #(dispatch [:export-as-is])}
             (if (= :markdown format)
               "export as Markdown (no fixes)"
               "export raw (no fixes)")])]

         [:div {:style {:flex 1}}]

         ;; Cancel — populates slide-out with issues for manual fixing
         [:span.link-button
          {:on-click #(dispatch [:export-cancel-with-log])}
          "Cancel"]

         ;; Export & Auto-Fix — primary action
         [:button.form-button
          {:on-click #(dispatch [:export-with-auto-fix])
           :disabled (not all-filled?)
           :class (when-not all-filled? "disabled")}
          (if all-filled?
            [:span [:i.fa.fa-download.m-r-5] "Export & Auto-Fix"]
            (str "Fill required fields ("
                 filled-dropdowns "/" total-dropdowns ")"))]]]])))

(defn source-name-choice-modal
  "Asks which source name a single-source import should land under when the file's
   name meaningfully differs from the source its content declares (:option-pack).
   'Keep' (the content's source) is the safe default; 'Rename' honors the filename."
  []
  (let [{:keys [active? filename-name content-name]} @(subscribe [:source-name-choice])]
    (when active?
      [:div.conflict-backdrop
       [:div.conflict-modal
        [:div.conflict-modal-header
         [:div.flex.align-items-c
          [:span.f-s-18.f-w-b.conflict-title "Which source name?"]]
         [:div.f-s-12.conflict-subtitle
          "This file's name differs from the source its content came from."]]
        [:div.conflict-modal-body
         [:div.f-s-14
          "The file is named "
          [:strong.conflict-source-import filename-name]
          ", but its content belongs to source "
          [:strong.conflict-source-existing content-name] "."]
         [:div.f-s-14.m-t-10 "Import it under which name?"]]
        [:div.conflict-modal-footer
         [:button.link-button.underline
          {:on-click #(dispatch [:cancel-source-name-choice])}
          "Cancel"]
         [:button.link-button.underline
          {:on-click #(dispatch [:resolve-source-name filename-name])}
          (str "Rename to “" filename-name "”")]
         [:button.form-button
          {:on-click #(dispatch [:resolve-source-name content-name])}
          (str "Keep “" content-name "”")]]]])))

(defn import-log-overlay
  "Composite component rendering all import/export overlay UI.
   Mount this once in the app root."
  []
  [:div
   [import-log/import-log-button]
   [import-log/import-log-panel]
   [conflict-resolution-modal]
   [export-warning-modal]
   [source-name-choice-modal]])
