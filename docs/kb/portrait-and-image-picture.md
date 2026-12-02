# A character's picture: portrait or image

A character keeps both a drawn portrait and an image link. `::character/picture-shown` ("portrait" or
"image") says which shows.

## The one rule

`char5e/shown-picture` and `shown-values` are the one rule every reader uses: the getters, the PDF,
the share card, `og:image` and the portrait store. No choice means the portrait wins. `shown-values`
keeps the image when the portrait shows, as the fallback for a portrait the site cannot draw (the
share-card test in `portrait_credit_test`).

## Decided 2026-11-10 (owner)

Plain switching between the two. A one-or-other deletion and a "set aside + Restore" flow were
rejected.

## The editor

A "Build a portrait | Use an image from the web" switch. The link is edited as `:portrait/link-draft`
and applied only by `:portrait/use-link`. Wording and layout rulings: [ux-guide.md](ux-guide.md),
Decisions log.

Related: [pdf-generated-vs-uploaded-images.md](pdf-generated-vs-uploaded-images.md),
[character-image-routes.md](character-image-routes.md).

## Notes folded from the PDF export and player-UI work (2026-11)

- "Randomize means everything"; "a character uses a link OR a portrait"; "replace only once they
  confirm"; Create PDF lives bottom-right (7 years); floating buttons never over a menu.
- Character picture editor: Build a portrait | Use an image from the web switch, link edited as
  `:portrait/link-draft`, applied only by `:portrait/use-link`; `character/with-image-url` /
  `with-saved-portrait` set `picture-shown` (both pictures kept). Owner called it a good RC
  2026-11-10; pill colours may be tweaked later (two rules in `styles/portrait.clj`). `portrait/roll` = Randomize everything; Keep colours toggle.
- **Decided 2026-11-10: both pictures are kept**; `::character/picture-shown` ("portrait"/"image")
  says which shows; `char5e/shown-picture` / `shown-values` is the one rule every reader uses
  (getters, PDF, share card, og:image, portrait store); no choice = portrait wins, as before.
  Rejected on the way: one-or-other deletion, and a "set aside + Restore" flow (mocked, two
  variants) - owner preferred plain switching.
- **Wording the owner settled:** "Build a portrait | Use an image from the web" (not "Picture link",
  which reads as making a link); a small "Active" tag on the option in use (not an "In use:"
  line); "Image address (URL)"; buttons "Switch to this image/portrait", "Save and switch";
  "... is kept. You can switch back any time." Best practice he accepted: verb-first labels, say
  where it shows, consequence + undo right above the action, button names the action.
- `.pl-empty-hint` is `position: absolute; inset: 0`: reused anywhere, its container needs `position: relative`, or it covers the whole fixed drawer invisibly (tabs and X stopped taking clicks in image mode). Check clicks with elementFromPoint, not just visibility.
- portrait_test reads ANY map literal `:style` key in portrait.cljs as inline CSS: build data maps
  with `assoc`.
- The portrait drawer sits outside `.app`: `.app.light-theme` rules (inputs, field-notice) don't
  reach it; restate under `.pl-root.light-theme`.
