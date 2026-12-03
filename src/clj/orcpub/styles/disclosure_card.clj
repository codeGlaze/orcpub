(ns orcpub.styles.disclosure-card
  "The fold-away card (.disclosure-card, views/disclosure_card.cljs): amber-edged, its heading a
   toggle; open, a line, a row of items with peeking previews and an action; closed, the heading
   and the action share one row, the action dropping under it on a narrow phone.
   GOTCHA: a rule over eight properties is split into several maps, so declarations keep order."
  (:require [garden.stylesheet :refer [at-media]]))

(def ^:private amber "#f0a100")
(def ^:private amber-line "1px solid rgba(240,161,0,.45)")

(def styles
  "Garden rules for the card, appended to the app's stylesheet (styles/core.clj)."
  [[:.disclosure-card {:position :relative :border (str "1px solid " amber) :border-radius "8px"
                       :padding "14px" :margin "4px 0 14px" :background "rgba(240,161,0,.06)"}]
   [".app.light-theme .disclosure-card" {:background "rgba(240,161,0,.07)"}]
   [:.disclosure-toggle {:display :flex :align-items :center :gap "8px" :width "100%"
                         :min-height "44px" :margin "-6px 0" :padding 0 :border 0}
    {:background :none :color :inherit :font :inherit :text-align :left :cursor :pointer}]
   [:.disclosure-toggle:focus-visible {:outline (str "2px solid " amber) :outline-offset "2px"
                                       :border-radius "4px"}]
   [:.disclosure-icon {:font-size "20px" :color amber :flex :none}]
   [:.disclosure-title {:flex "1 1 auto" :font-size "16px" :font-weight :bold :line-height "22px"}]
   [:.disclosure-chev {:font-size "18px" :opacity 0.75}]
   [:.disclosure-sub {:font-size "13px" :line-height "18px" :opacity 0.85 :margin-top "2px"}]
   [:.disclosure-items {:display :grid :grid-auto-flow :column :grid-auto-columns "minmax(0,1fr)"
                        :margin-top "12px" :border amber-line :border-radius "6px"}]
   [:.disclosure-items.with-previews {:margin-top "50px"}]
   [:.disclosure-item {:position :relative :min-width 0 :padding "8px 4px" :border 0
                       :background :none :color :inherit :text-align :center}
    {:font-family :inherit :font-size "13px" :font-weight 600 :line-height "17px"}]
   [".disclosure-item + .disclosure-item" {:border-left amber-line}]
   [:button.disclosure-item {:cursor :pointer}]
   [:button.disclosure-item:focus-visible {:outline (str "2px solid " amber) :outline-offset "-2px"
                                           :border-radius "4px"}]
   [:.disclosure-item.up {:background "rgba(240,161,0,.12)"}]
   [:.disclosure-peek {:position :absolute :left "14%" :right "14%" :bottom "100%" :height "40px"
                       :overflow :hidden :border-radius "4px 4px 0 0"}
    {:box-shadow "0 -1px 4px rgba(0,0,0,.35)" :transition "height .15s"}]
   [".disclosure-peek img, .disclosure-pop img" {:display :block :width "100%"
                                                 :background "#fff" :border-radius "3px"}]
   [".disclosure-item:hover .disclosure-peek" {:height "50px"}]
   [".disclosure-item.up .disclosure-peek" {:visibility :hidden}]
   [:.disclosure-pop {:position :absolute :top "-44px" :left "50%" :transform "translateX(-50%)"
                      :width "230px" :z-index 5 :padding "4px" :border-radius "6px"}
    {:background "#fff" :box-shadow "0 6px 20px rgba(0,0,0,.45)"}]
   [".disclosure-item:first-child .disclosure-pop" {:left 0 :transform :none}]
   [".disclosure-item:last-child .disclosure-pop" {:left :auto :right 0 :transform :none}]
   [:.disclosure-action {:display :flex :align-items :center :justify-content :center :gap "8px"
                         :width "100%" :box-sizing :border-box :min-height "44px"}
    {:margin "12px 0 0" :font-size "14px" :font-weight :bold :white-space :nowrap
     :text-decoration :none}]
   [:.disclosure-card.closed {:display :flex :flex-wrap :wrap :align-items :center
                              :column-gap "12px" :row-gap "8px" :padding "8px 14px"}
    [:.disclosure-toggle {:flex "1 1 auto" :width :auto :margin 0}]
    [:.disclosure-action {:flex :none :width :auto :margin 0 :padding "0 16px"}]]
   (at-media {:max-width "411px"}
             [".disclosure-card.closed .disclosure-action" {:flex "1 1 100%"}])])
