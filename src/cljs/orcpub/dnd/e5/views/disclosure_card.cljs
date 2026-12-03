(ns orcpub.dnd.e5.views.disclosure-card
  "A card that folds to its heading and its action: open the first time it shows, closed the
   times after, and a reader's own toggle remembered. PDF Options draws one when a fork's
   integrations/pdf-options-slot returns a map (docs/BRANDING-AND-INTEGRATIONS.md)."
  (:require [reagent.core :as r]
            [orcpub.components :as comps]))

(defn- storage-key
  "The localStorage key that holds card `id`'s open state: \"orcpub:card-open:<id>\"."
  [id]
  (str "orcpub:card-open:" id))

(defn- remember-open!
  "Stores whether card `id` is open (\"1\" or \"0\"); a refused write is ignored. Returns nil."
  [id open?]
  (try (.setItem js/localStorage (storage-key id) (if open? "1" "0")) (catch :default _ nil))
  nil)

(defn start-open?
  "Whether card `id` starts open: its stored state when there is one; otherwise true, and closed
   is stored so the next showing starts closed. Returns a boolean."
  [id]
  (let [v (try (.getItem js/localStorage (storage-key id)) (catch :default _ nil))]
    (if (some? v)
      (= v "1")
      (do (remember-open! id false) true))))

(defn- item-cell
  "One item of the card's row: `label`, and when `image` is given a preview that peeks above the
   label and opens full when tapped (`up?`, toggled by `on-toggle`); `alt` describes the image.
   Returns hiccup."
  [{:keys [label image alt]} up? on-toggle]
  (if image
    [:button.disclosure-item {:type "button" :class (when up? "up") :aria-expanded up?
                              :on-click on-toggle}
     [:span.disclosure-peek [:img {:src image :alt ""}]]
     [:span label]
     (when up? [:span.disclosure-pop [:img {:src image :alt (or alt label)}]])]
    [:div.disclosure-item label]))

(defn disclosure-card
  "The card for `card`, a map: :id (names its remembered state), :title, and optionally :icon (fa
   classes), :sub (a line under the title), :items [{:label :image :alt}] (a row of names, with
   previews when :image is given) and :action {:label :icon :href} (a button, shown open or
   closed, opening :href in a new tab). The heading toggles the rest. Returns a component."
  [{:keys [id]}]
  (let [open? (r/atom (start-open? id))
        up (r/atom nil)]
    (fn [{:keys [id icon title sub items action]}]
      ;; Read here, not inside the lazy `for`: a deref there escapes the render and redraws nothing.
      (let [shown @up]
        [:div.disclosure-card.main-text-color {:class (when-not @open? "closed")}
         [:button.disclosure-toggle
          {:type "button" :aria-expanded @open?
           :on-click (fn [] (reset! up nil) (remember-open! id (swap! open? not)))}
          (when icon [:i.disclosure-icon {:class icon :aria-hidden true}])
          [:span.disclosure-title title]
          [comps/caret @open? {:kind :angle :class "disclosure-chev"}]]
         (when @open?
           [:<>
            (when sub [:div.disclosure-sub sub])
            (when (seq items)
              [:div.disclosure-items {:class (when (some :image items) "with-previews")}
               (for [{:keys [label] :as item} items]
                 ^{:key label}
                 [item-cell item (= shown label) #(swap! up (fn [u] (when-not (= u label) label)))])])])
         (when-let [{:keys [label href] action-icon :icon} action]
           [:a.form-button.disclosure-action {:href href :target "_blank" :rel "noopener"}
            (when action-icon [:i {:class action-icon :aria-hidden true}])
            [:span label]])]))))
