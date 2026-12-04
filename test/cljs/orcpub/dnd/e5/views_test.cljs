(ns orcpub.dnd.e5.views-test
  "Tests for the pure helpers behind the character-display fail-soft logic.

   The UI components (error-boundary, render-guard, feature-render-error,
   character-health-warning) are React/Reagent class components and are not
   meaningfully unit-testable without a DOM + a mounted re-frame app, so they
   are not covered here. The one piece of pure, side-effect-free logic that
   drives the diagnostics — blank-feature-name? — is tested directly."
  (:require [cljs.test :refer-macros [deftest testing is async]]
            [reagent.core :as r]
            [reagent.dom :as rdom]
            [cljs.reader :as reader]
            [re-frame.core :as rf]
            [orcpub.components :as comps]
            [orcpub.pdf-spec :as pdf-spec]
            [orcpub.dnd.e5.character :as char]
            [orcpub.dnd.e5.portrait :as portrait]
            [orcpub.dnd.e5.portrait-assets :as pa]
            [orcpub.artist-links]
            [orcpub.dnd.e5.views :as views]
            [orcpub.dnd.e5.views.pdf-options :as pdf-options]
            [orcpub.dnd.e5.views.notifications :as notifications]
            [orcpub.dnd.e5.views.conflict-resolution :as conflict-resolution]))

(deftest blank-link-rows-count-against-the-limit
  (let [rows (fn [urls] (mapv (fn [u] {:url u}) urls))
        max-links orcpub.artist-links/max-links]
    (is (views/room-for-a-link? (rows (repeat (dec max-links) "https://x.test"))))
    (is (not (views/room-for-a-link? (rows (repeat max-links ""))))
        "a full set of blank rows leaves no room for another")))

(deftest a-nameless-item-reads-as-its-placeholder
  (is (= {:title "Unnamed Spell" :subtitle ":no-name"}
         (conflict-resolution/item-heading :orcpub.dnd.e5/spells nil :no-name))
      "the dialog showed a bare :no-name")
  (is (= "Unnamed Monster"
         (:title (conflict-resolution/item-heading :orcpub.dnd.e5/monsters "  " :x))))
  (is (= {:title "Unnamed Item" :subtitle nil}
         (conflict-resolution/item-heading :some/new-type nil nil)))
  (is (= {:title "Fire Bolt"}
         (conflict-resolution/item-heading :orcpub.dnd.e5/spells "Fire Bolt" :fire-bolt))))

(deftest blank-feature-name?-test
  (testing "nil names are blank"
    (is (true? (boolean (views/blank-feature-name? nil)))))
  (testing "empty string is blank"
    (is (true? (boolean (views/blank-feature-name? "")))))
  (testing "whitespace-only string is blank"
    (is (true? (boolean (views/blank-feature-name? "   "))))
    (is (true? (boolean (views/blank-feature-name? "\t\n")))))
  (testing "a real name is not blank"
    (is (false? (boolean (views/blank-feature-name? "Name")))))
  (testing "a name padded with whitespace is not blank"
    (is (false? (boolean (views/blank-feature-name? "  Rage  "))))))

;; ---------------------------------------------------------------------------
;; Banner rendering
;;
;; `message` is a plain function returning hiccup, so what it does to its input
;; IS testable without a DOM — which is the part that broke. Collapsing blank
;; lines by running `str` over the input rendered hiccup messages as their own
;; source text, and the save banner's export link stopped being a link at all.
;; Nothing caught it because every message in the suite was a string.
;;
;; Asserted through the body slot rather than by walking indices from the top:
;; the tone icon and close button have moved once already, and a test that
;; breaks when they move is testing the wrong thing.
;; ---------------------------------------------------------------------------

(defn- message-body
  "The child of the banner's [:div.message-body …] node."
  [msg]
  (-> (notifications/message :warning msg identity) (nth 2) (nth 3) (nth 1)))

(deftest hiccup-messages-are-not-stringified
  (testing "a hiccup message reaches the body as hiccup, not as printed source"
    (let [msg [:div "Saved. " [:span.pointer.underline {:on-click identity} "Export"]]]
      (is (vector? (message-body msg))
          "stringifying renders markup as text and kills every control in it")
      (is (= msg (message-body msg)))))

  (testing "a clickable child keeps the handler that makes it do anything"
    (let [handler (fn [_] :clicked)
          msg [:div [:span.pointer {:on-click handler} "Export"]]
          link (nth (message-body msg) 1)]
      (is (vector? link))
      (is (= handler (:on-click (second link)))))))

(deftest string-messages-become-a-title-and-details
  (testing "the first line titles the banner, the rest are details"
    (let [body (message-body "one\n\ntwo\n\n\nthree")
          title (nth body 1)
          details (vec (nth body 2))]
      (is (= [:div.message-title "one"] title))
      (is (= ["two" "three"] (mapv #(nth % 1) details)))))

  (testing "a single-line string is all title, with no empty detail rows"
    (let [body (message-body "just this")]
      (is (= [:div.message-title "just this"] (nth body 1)))
      (is (empty? (vec (nth body 2)))))))

;; ---- PDF export: nothing optional may stop it ----

(defn- with-download-form
  "Runs `f` with the page's download form in the DOM; its submits are recorded, not sent. Returns
   an atom of the specs submitted, each read back from the form's field."
  [f]
  (let [form (.createElement js/document "form")
        field (.createElement js/document "input")
        sent (atom [])]
    (set! (.-id form) "download-form")
    (set! (.-id field) "fields-input")
    (.appendChild form field)
    (.appendChild (.-body js/document) form)
    (set! (.-submit form) #(swap! sent conj (reader/read-string (.-value field))))
    (let [open (.-open js/window)]
      (set! (.-open js/window) (constantly nil))
      (try (f sent) (finally (.remove form) (set! (.-open js/window) open))))
    sent))

(def ^:private undrawable {:layers {:head {:asset/id :not-on-this-site}}})

(defn- export!
  "Presses Create PDF for an empty character, as the export button's handler does. Returns nil."
  []
  ((pdf-options/export-pdf {} 1 {}) nil))

(deftest a-portrait-this-site-cannot-draw-does-not-stop-the-export
  (with-redefs [pdf-spec/make-spec (constantly {:name "Bree"})
                char/portrait (constantly undrawable)]
    (let [sent (with-download-form (fn [_] (export!)))]
      (is (= 1 (count @sent)) "the PDF is sent at once")
      (is (nil? (:portrait-png (first @sent))) "without a portrait"))))

(deftest a-bake-that-throws-does-not-stop-the-export
  (with-redefs [pdf-spec/make-spec (constantly {:name "Bree"})
                char/portrait (constantly {:layers {:head {}}})
                pa/drawable? (constantly true)
                portrait/baked-png (constantly nil)
                portrait/bake-ahead! (fn [_] (throw (js/Error. "canvas refused")))]
    (let [sent (with-download-form (fn [_] (export!)))]
      (is (= 1 (count @sent)) "the PDF is sent without the portrait"))))

(deftest a-bake-that-never-finishes-does-not-hold-the-export
  (async done
    (let [sent (atom [])
          open (.-open js/window)
          form (.createElement js/document "form")
          field (.createElement js/document "input")]
      (set! (.-id form) "download-form")
      (set! (.-id field) "fields-input")
      (.appendChild form field)
      (.appendChild (.-body js/document) form)
      (set! (.-submit form) #(swap! sent conj (.-value field)))
      (set! (.-open js/window) (constantly nil))
      (with-redefs [pdf-spec/make-spec (constantly {:name "Bree"})
                    char/portrait (constantly {:layers {:head {}}})
                    pa/drawable? (constantly true)
                    portrait/baked-png (constantly nil)
                    portrait/bake-ahead! (fn [_] (js/Promise. (fn [_ _])))
                    pdf-options/portrait-wait-ms 30]
        (export!))
      (js/setTimeout (fn []
                       (is (= 1 (count @sent)) "after the wait the PDF goes without the portrait")
                       (.remove form)
                       (set! (.-open js/window) open)
                       (done))
                     300))))

(deftest a-character-the-pdf-cannot-be-made-for-says-so
  (let [shown (atom nil)]
    (with-redefs [pdf-spec/make-spec (fn [& _] (throw (js/Error. "no class")))
                  rf/dispatch #(reset! shown %)]
      (let [sent (with-download-form (fn [_] (export!)))]
        (is (empty? @sent))
        (is (= :show-error-message (first @shown)) "the player is told, not left with nothing")))))

;; Imported homebrew is untrusted. The ability-increase and save forms, their notes and the feat
;; section are drawn with every field holding each malformed shape; none may throw.
(def ^:private malformed-grants
  [nil 42 "x" true {} {:a 1} #{} #{:str} #{42} [] [nil] [42] ["x"] [{}] [[]] [[nil]] [[1]]
   [[1 nil]] [[1 nil :save]] [[1 :foo]] [[1 #{}]] [[1 []]] [[1 [nil]]] [[1 #{2}]] [["1" :str]]
   [[nil :str]] [[1 :str :save :extra]] [[0 :any]] [[-1 :any]] [[1.5 :any]] [[4 :mental]]
   [[1 {:a 1}]] [[1 "str"]] [[1 #{:wis :con}]] (list [1 :str])])

(defn- expand
  "Draw `x` the way Reagent would: a vector headed by a function is a child component, so call it
   (twice for a component that returns its render function) and draw what it returns."
  [x]
  (cond (and (vector? x) (fn? (first x)))
        (let [[f & args] x
              r (apply f args)]
          (expand (if (fn? r) (apply r args) r)))
        (map? x) x
        (coll? x) (doall (map expand x))
        :else x))

(deftest grant-forms-draw-any-imported-shape
  (let [draw (fn [f item] (try (expand (f item)) nil
                               (catch :default e (.-message e))))
        forms {"ability-increase-choices" #(views/ability-increase-choices % identity)
               "save-proficiency-choices" #(views/save-proficiency-choices % identity)
               "ability-save-notes"       views/ability-save-notes
               "feat-ability-score-section" views/feat-ability-score-section}
        failures (for [field [:ability-increases :save-proficiencies]
                       v malformed-grants
                       [label f] forms
                       :let [msg (draw f {:name "Bad" field v})]
                       :when msg]
                   [label field v msg])]
    (is (empty? failures) (pr-str (take 5 failures)))))

(deftest the-feat-section-says-when-its-increases-are-junk
  (let [text #(->> (views/feat-ability-score-section %) expand (tree-seq coll? seq)
                   (filter string?) (apply str))
        warned? #(boolean (re-find #"will be IGNORED" (text {:name "F" :ability-increases %})))]
    (is (warned? 42) "a number is named, though the 2024 section starts closed")
    (is (warned? "x"))
    (is (warned? #{:str :con}) "a released set of short keys raises nothing, so it is named")
    (is (not (warned? #{})) "an empty released set is not junk")
    (is (not (warned? #{:orcpub.dnd.e5.character/str :saves?})) "nor is a released set")
    (is (not (warned? [[1 :str]])) "nor a spread")))

(deftest a-save-count-is-never-more-than-its-pool-gives
  (let [row (fn [entry]
              (let [stored (atom nil)
                    form (views/save-proficiency-choices {:save-proficiencies [entry]}
                                                         #(reset! stored (% [entry])))
                    dd (fn [label] (some #(when (and (vector? %) (= label (second %))) (nth % 2))
                                         (tree-seq coll? seq form)))]
                {:how-many (dd "How many") :from (dd "From") :stored stored}))]
    (let [{:keys [how-many]} (row [3 :str])]
      (is (= 1 (:value how-many)) "an imported [3 :str] shows the one save it gives")
      (is (= [1] (map :value (:items how-many)))))
    (let [{:keys [from stored]} (row [3 :any])]
      ((:on-change from) :str)
      (is (= [[1 :str]] @stored) "choosing one ability brings the count down to one"))))

(defn- on-click-of
  "The :on-click of the button labelled `label` in hiccup `form`, whatever classes its tag carries
   (`:button`, `:button.form-button`...)."
  [form label]
  (some #(when (and (vector? %) (keyword? (first %)) (re-matches #"button(\..*)?" (name (first %)))
                    (= label (last %)))
           (:on-click (second %)))
        (tree-seq coll? seq form)))

(deftest two-adds-before-a-redraw-keep-both-rows
  (doseq [[editor field label] [[views/ability-increase-choices :ability-increases "Add increase"]
                                [views/save-proficiency-choices :save-proficiencies "Add save"]]]
    (let [stored (atom {field [[1 :str]]})
          form (editor @stored #(swap! stored update field %))
          add! (on-click-of form label)]
      (add!)
      (add!)
      (is (= 3 (count (field @stored))) (str label ": the second click works on what the first stored")))))

(deftest the-pdf-panel-reads-the-character-when-it-draws
  ;; Storing the character in the panel would export it as it was when Export was pressed.
  (let [shown (atom nil)]
    (with-redefs [re-frame.core/dispatch #(reset! shown %)]
      ((pdf-options/make-print-handler 7 false))
      (is (= [pdf-options/live-print-options 7 false] (second @shown))
          "the panel holds only which character to read")
      ((pdf-options/make-print-handler nil true))
      (is (= [pdf-options/live-print-options nil true] (second @shown))
          "the builder's character is read from the builder"))))

(deftest every-builder-section-gets-its-own-react-key
  ;; Each section is wrapped in render-guard with the edited item, whose :key Reagent would take as
  ;; the React key of every section.
  (let [el (.createElement js/document "div")
        errors (atom [])
        error (.-error js/console)]
    (set! (.-error js/console) (fn [& args] (swap! errors conj (apply str args))))
    (try
      (.appendChild (.-body js/document) el)
      (rdom/render [:div (views/guarded-form {:key :spell-a :name "A"}
                                             (fn [] [:div [:p "one"] [:p "two"] [:p "three"]]))]
                   el)
      (r/flush)
      (is (empty? (filter #(re-find #"same key" %) @errors)) "no two sections share a React key")
      (is (= "onetwothree" (.-textContent el)) "every section is drawn once")
      (finally
        (set! (.-error js/console) error)
        (rdom/unmount-component-at-node el)
        (.remove el)))))

(deftest the-file-name-preview-cleans-names-as-the-server-does
  (testing "in the browser too: letters of any script stay, emoji and invisible characters go"
    (doseq [[in out] [["Zoë D’Artagnan" "Zoë D’Artagnan"]
                      ["Кира 龍 🙂" "Кира 龍"]
                      ["Zoë" "Zoë"]
                      [". hidden ." "hidden"]
                      ["a​b" "ab"]]]
      (is (= out (pdf-spec/file-safe in)) (pr-str in)))))

(deftest tab-attrs-name-and-operate-a-tab
  (testing "role, state, name and focus, for a selected and an unselected tab"
    (doseq [[selected? state] [[true "true"] [false "false"] [nil "false"]]]
      (let [a (comps/tab-attrs selected? "Combat")]
        (is (= "tab" (:role a)))
        (is (= state (:aria-selected a)) (pr-str selected?))
        (is (= "Combat" (:aria-label a)))
        (is (= (if selected? 0 -1) (:tabIndex a)) "roving tabindex: only the selected tab is in the Tab order"))))
  (testing "Enter and Space click the tab and stop the page scrolling; other keys do not"
    (doseq [[k calls] [["Enter" 1] [" " 1] ["a" 0] ["Tab" 0] ["Escape" 0]]]
      (let [clicked (atom 0)
            prevented (atom 0)
            a (comps/tab-attrs true "Details")]
        ((:on-key-down a) #js {:key k :preventDefault #(swap! prevented inc)
                               :currentTarget #js {:click #(swap! clicked inc)
                                                   :closest (fn [_] nil)}})
        (is (= calls @clicked) (str "clicks for " (pr-str k)))
        (is (= calls @prevented) (str "preventDefault calls for " (pr-str k)))))))

(deftest tab-key-target-moves-between-tabs
  (testing "n tabs, index i, key: the index moved to, or nil"
    (doseq [[n i k want] [[4 0 "ArrowRight" 1] [4 3 "ArrowRight" 0]
                          [4 1 "ArrowLeft" 0] [4 0 "ArrowLeft" 3]
                          [4 2 "Home" 0] [4 0 "End" 3] [1 0 "ArrowRight" 0]
                          [4 1 "ArrowDown" nil] [4 1 "a" nil] [4 1 "Tab" nil] [4 1 "Escape" nil]
                          [0 0 "ArrowRight" nil]]]
      (is (= want (comps/tab-key-target n i k)) (pr-str [n i k])))))

(deftest sheet-tab-scope-ids
  (is (= "new" (views/sheet-tab-scope nil)))
  (is (= "17592186045418" (views/sheet-tab-scope 17592186045418)))
  (is (= "abc" (views/sheet-tab-scope "abc")))
  (testing "a sheet's instance number keeps one character shown twice apart"
    (is (= "new-3" (views/sheet-tab-scope nil 3)))
    (is (= "17592186045418-4" (views/sheet-tab-scope 17592186045418 4)))))

(deftest shown-tab-picks-a-rendered-tab
  (let [all [["summary" {}] ["combat" {}] ["equipment" {}]]
        two-column (rest all)]
    (is (= "combat" (views/shown-tab "combat" all)) "a rendered tab stays selected")
    (is (= "combat" (views/shown-tab "summary" two-column))
        "Summary is not a tab on the two-column layout: the first rendered tab is selected")
    (is (= "summary" (views/shown-tab nil all)) "no selection: the first tab")))

(deftest tab-attrs-ids-and-controls
  (testing "with ids, the selected tab controls the one rendered panel; others name no panel"
    (let [on (comps/tab-attrs true "Combat" {:id "sheet-tab-combat" :panel-id "sheet-tabpanel"})
          off (comps/tab-attrs false "Spells" {:id "sheet-tab-spells" :panel-id "sheet-tabpanel"})]
      (is (= "sheet-tab-combat" (:id on)))
      (is (= "sheet-tabpanel" (:aria-controls on)))
      (is (= "sheet-tab-spells" (:id off)))
      (is (not (contains? off :aria-controls)))))
  (testing "without ids, neither is added"
    (let [a (comps/tab-attrs true "Combat")]
      (is (not (contains? a :id)))
      (is (not (contains? a :aria-controls)))))
  (testing "the panel is a tabpanel labelled by the selected tab"
    (is (= {:role "tabpanel" :id "p" :aria-labelledby "t"} (comps/tab-panel-attrs "p" "t")))))

(deftest typed-hit-points
  (testing "a whole number is taken, 0 included"
    (is (= 7 (views/typed-hit-points "7")))
    (is (= 0 (views/typed-hit-points "0"))))
  (testing "a blank or unreadable box gives nothing, so nothing is saved and leaving it restores the number"
    (is (nil? (views/typed-hit-points "")))
    (is (nil? (views/typed-hit-points "-")))
    (is (nil? (views/typed-hit-points "3.5")) "a pasted decimal is not rounded down")
    (is (nil? (views/typed-hit-points "1e3")))
    (is (nil? (views/typed-hit-points nil)))))
