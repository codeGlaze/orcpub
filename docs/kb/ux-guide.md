# OrcPub UX Guide

The baseline for anything a player sees or touches in the builder: where things go, what they say,
and how designs get reviewed. Read it before designing a screen, a notice or a control. Every
picture is the real builder at phone width; designs are made and reviewed at every width, phone to
desktop ("Phone to desktop" below). Colours and themes have their own system
([frontend-redesign-parallel-work.md](frontend-redesign-parallel-work.md)); content names follow
[content-naming-style.md](content-naming-style.md). The owner reviews it as a page:
https://claude.ai/artifact/GMj4ybrucJCesuKC3AU7xp

## A floor, not a ceiling

The app's screens are meant to keep getting better. This guide records the best agreed so far, so
every change starts there and nothing agreed gets lost.

- **A better pattern replaces the old one here,** in the same change, and the log says what it
  replaced.
- **Existing screens are not precedent.** "The app already does it this way" is a starting point to
  improve on.
- **Propose improvements** with a mockup, rather than quietly matching an older screen.

## Show it beside the control that changes it

A planned pick sits by the level picker that brings it back. A heading for a choice the player
cannot make yet makes them hunt for it.

| Do | Avoid |
|---|---|
| ![Planned: Steel Will (L7) under the class row, beside the level picker](assets/ux-guide/c1-one-planned.png) | ![A Defensive Tactics heading with no options, only a Planned line](assets/ux-guide/r1-own-section.png) |
| Under the class, beside the level picker. | A heading for a section the player cannot use yet. |

## Size things by the layout, not by their content

A box takes its width from the page: it shares the edges of the column it sits in, and it keeps its
size when its text changes. Shrink-wrapping a box to its text gives every state a different,
arbitrary width.

| Do | Avoid |
|---|---|
| ![The notice at the options column's width, on its edges](assets/ux-guide/layout-sized.png) | ![The notice shrink-wrapped to "Undone", narrower than the page](assets/ux-guide/content-sized.png) |
| The column's width; the same size for every state. | Sized to its text; it changes width when the text does. |

## Nothing hides, and each fact has one home

Every stored choice can be seen, or reached in one tap, from where a player would look. Say it once,
where it belongs; do not repeat it on other sections.

| Do | Avoid |
|---|---|
| ![3 planned at higher levels, tapped open, with the level each returns at](assets/ux-guide/c3-several-open.png) | ![Planned: Steel Will repeated on the Ranger Archetype section](assets/ux-guide/r2-on-subclass.png) |
| One line per class; tapping lists every planned pick. | The same fact repeated on another section. |

## Label only what the player would miss

Every label costs attention, and labels add up. An automatic change always says what it did. A rare
case, or the leftovers of something the player removed on purpose (deleting a class, changing race),
gets no label of its own: the player expects those gone, and a notice covers a change of mind.
Before adding a marker, count what the screen already shows.

## The fallback is the exception

Wrapping and overflow handle rare cases. Design so the usual case fits on one line, and check with
long real names ("Great Weapon Fighting").

| Do | Avoid |
|---|---|
| ![select 1, Planned: Archery (L10), complete, on one line](assets/ux-guide/f1-same-line.png) | ![A long Planned label squeezing select 1 onto two lines](assets/ux-guide/c5-race.png) |
| The marker fits in the row. | A long label squeezing the row: rethink the placement. |

## Quiet, unless the player must act

Status is calm. A notice that carries an action stays until it is dealt with; a banner that
disappears is for confirmations.

| Do | Avoid |
|---|---|
| ![Notice box with a history icon and a balanced amber ring: Rogue picks restored (7) · Undo](assets/ux-guide/b1-restored.png) | ![The top banner showing Rogue picks restored (7) · Undo](assets/ux-guide/n1-banner.png) |
| A notice with Undo, in the builder's notice box. | An action in a banner that goes away by itself. |

## Mistakes cost nothing

An automatic change says what it did and can be undone; Undo then offers Redo in the same place
("Undone · Redo"). A player's experiments never lose their work.

## Words

A few glanceable words: the thing's name, then when or why. The player's words, in the present
tense. Internal terms (*hold*, *set aside*, *settle*, *ghost*, *disqualified*) stay in the code.

| Say | Not |
|---|---|
| Steel Will auto-fills at level 7. | Steel Will will be restored when its gate reopens. |
| Planned: Archery (L10) | 1 set aside · Archery held |
| 3 choices don't apply right now · Details | 3 ghost selections were found and cleaned |
| Rogue picks restored (7) · Undo | Restored 7 entries from the planned hold |
| Undone · Redo | Undo complete |

## Where things go

The app's patterns and what each is for. When a better one is agreed, it replaces the old one here.

| Pattern | For | Example |
|---|---|---|
| Top banner | a confirmation or error that needs no action, gone by itself | "Saved" |
| Notice box above the options column, at its width: an icon and a balanced gradient ring (amber on dark, the light theme's blue on light), no coloured fill, text left and action with its close mark right | a notice with an action, until dismissed; never reads as a warning | ![Notice box: 1 choice doesn't apply right now · Details](assets/ux-guide/b1-opened.png) |
| In the section row | the state of that section | "Planned: Archery (L10)" |
| Under a class row, beside the level picker | what the class's level or order is holding back | "3 planned at higher levels" |
| The panel behind a Planned line | tapping the line (a button with an arrow) opens its picks in the ringed box: a row each with Clear, saying only what the line does not. One pick: when it returns. Several at levels: name and level. A reason the line states: names only | "3 planned at higher levels" opens to "Whirlwind Attack · level 11 · Clear" |
| Details under a notice | a list behind a notice's "Details": a square band across the box with the box showing below it, like an opened shell; names in one column, when each applies in the next; an arrow on "Details" that flips when open | ![Notice box open: three picks and when each auto-fills](assets/ux-guide/notice-details.png) |
| A small outlined mark before a row | a state one row holds and another can take: lit on the one that has it, faded on the others, a tap moves it | "1st" before each class row; a tap makes that class the starting class |
| A list behind a link above the options | everything stored, where a broken pick can still be reached: the actionable rows first (missing, planned) with Clear, then the rest by section | "Choices" |
| Link button inside text | an action within a sentence | "Details" |

## Phone to desktop, and how designs are reviewed

- **Every screen is designed on purpose at every width, phone to desktop** (owner, 2026-11-15: "the
  app and design to work expertly, intentionally, from mobile to desktop"). Not phone-first with
  desktop left to stretch: a layout that only stacks wastes a wide screen. Decide what each width
  does with its room (columns, a grid of tiles, actions beside content) and review both.
- Check every placement at 400px wide and at desktop width (1280px and up), with long real names.
- One line unless it truly cannot fit. Tap targets at least 44px tall.
- Mockups are real builder states reached by clicking, with only the new parts drawn in, shown at
  phone width and at desktop width. No abstract canvases. The owner often reviews on a phone, which
  sets how the review page is laid out, not which widths get designed.
- One review page, one card per decision, two or three options each. The owner's ruling goes in the
  log below, with the date and the reason, in the same change.
- Screenshots show what a player sees. A full-page capture is fine, but release the sticky header
  first (`.sticky-header` to `position: static`): captured as-is it is painted across the middle of
  the page and reads as a bug. A phone shot uses a phone context (`isMobile`, `hasTouch`, a phone
  user agent), not just a narrow desktop window.
- Mockup pages are laid out like the screen they show: one column at phone width, scrolling the way
  the app does, desktop as a second view. Never a large free-form canvas to pan and zoom (owner,
  2026-10-22: "a bear to navigate on a phone, not much better on PC").

## Decisions log

Newest last. Date, ruling, and what it replaced.

- 2026-10-03: "Planned" is the player's word for a pick that stopped applying and will return.
  Replaced "set aside" in player copy.
- 2026-10-03: no "Keep instead" action; switching a pick is just a click.
- 2026-10-08: notice wording for testing: "Steel Will auto-fills at level 7."; "Rogue picks restored
  (7) · Undo", then "Undone · Redo"; "3 choices don't apply right now · Show details".
- 2026-10-09: content names in Title Case.
- 2026-10-11: the Planned marker sits in the section row; several become a count ("2 planned"); it
  wraps to its own line only when the row cannot fit it.
- 2026-10-11: notices with an action go in the builder's notice box, with a subtle flair so they are
  noticed.
- 2026-10-13: picks waiting on a level show once, under the class, beside the level picker.
  Replaced headings for sections that are not open yet.
- 2026-10-13: picks waiting on the starting class use the same line under that class, as a fallback
  until a better design is found.
- 2026-10-13: the notice box gets an icon and a balanced amber gradient ring, no coloured fill.
  Replaced the faint outline.
- 2026-10-13: boxes are sized by the layout, not their content; the restore notice spans the
  options column. Replaced a notice shrink-wrapped to its text.
- 2026-10-14: a toggle keeps one short label in both states ("Details"), so the notice stays on
  one line at phone width. Replaced "Show details" / "Hide details".
- 2026-10-14: a notice's details sit in a square, edge-to-edge band with the box showing below it,
  as two columns (name, then when). Replaced a plain list run on under the sentence.
- 2026-10-14: on the light theme the notice ring is the theme's blue, not amber: the light theme
  uses blue where the dark one uses amber.

- 2026-10-15: label only what the player would miss. Picks waiting on a deliberate change (a
  subrace on its race, a deleted class's picks) get no UI of their own; the designs are parked in
  `decision-gate-hidden-picks.md` on `feature/grant-rows`. Closed the open question on where a
  subrace waiting on its race shows.
- 2026-10-15: say a thing once. A Planned panel leaves out what its line says (it repeated the pick's
  name, or the starting-class reason on every row). Clear stays; the ringed box stays. A Planned
  line is a button with an arrow and a 44px tap area. Replaced the sentence-per-pick panel.
- 2026-10-16: "Make starting class" is the "1st" mark before each class row (round 4), and every
  stored choice is reachable from "Choices", missing ones clearable there (round 4).
- 2026-10-15: long forms repeat their navigation and add buttons at the bottom (character builder
  Back / Next, the homebrew builders' add buttons, Add Option). A bottom add button shows once the
  list has an item. The bottom Back / Next scroll the new page to its top, below the sticky header,
  and move focus to the page title. Replaced top-only buttons (`feature/form-bottom-buttons`).
- 2026-10-15: small spaces (a table row, an attack line, a PDF box) get a short summary of an
  effect, a word or two; the full text, SRD wording where there is some, goes in the details or
  description. First use: the Net ("restrains"; PDF "None (restrains)"; the SRD paragraph in its
  expanded details). Replaced a sentence-long summary that wrapped to four lines on a phone.
- 2026-10-16: a leftover character draft (unsaved changes from a closed tab) is offered once, in the
  builder's notice box: "Unsaved changes from Tue 14:02 · Restore" with the close mark for "not
  now"; Discard lives only in the drafts list, so the line never asks what the close mark does to
  the draft. After Restore: "Changes from Tue 14:02 restored · Undo", then "Undone · Redo". Chosen
  over Restore · Discard on the line: a shorter line. Review page:
  claude.ai/artifact/C5pLwAPXYHnmpfkrsHeNuW; rules in plan-character-drafts.md.
- 2026-10-16: a character open in another tab is held in the builder until "Edit here": "Open in
  another tab · Edit here". Chosen over a notice with only a close mark: both tabs share one draft,
  so editing in two at once loses one tab's changes.
- 2026-10-16: unsaved drafts that are not offered (out of date, or offered once and ignored) are
  listed in an "Unsaved drafts (n) · Details" box both above the builder's options and on the
  character list, each with Open and Discard. Shown only when there are any.
- 2026-10-16: when two good options both have fans (white or dark button text, damage-type dots or bars),
  one is the default and the other is an account preference, rather than forcing a winner. Contrast
  ratios are reported and weighed, not treated as rules. Settings show live examples of each choice.
- 2026-10-16: a builder Save the server refuses because the character was saved elsewhere since it
  was opened says "Saved somewhere else since you opened it · Details · Save mine · Use saved".
  Details lists each field that differs, here and saved. Save mine saves over the other; Use saved
  loads it and keeps the builder's version in Unsaved drafts. Chosen over the two choices alone:
  the player sees what they would overwrite. Review page claude.ai/artifact/C5pLwAPXYHnmpfkrsHeNuW.
- 2026-10-21 (design note, not yet designed): a section with its own display settings gets an icon
  that links to that section's customization menu (the Weapons table to its display settings, for
  example), so a player can find what changes it from where they see it.
- 2026-10-21: a "New" tag on a row is not used: it was missed even when looked for, and reads as new
  to the site. A control the player has not used yet glows instead, a few pulses slowing to a stop
  (the 1H / 2H switch's pulse), and opening it once stops it for good.
- 2026-10-22: new controls start at the sizes of the controls beside them (`.form-button.p-5`, 12-14px
  text). The app is careful with space; a 44px tap area is met with an invisible hit area, not by
  drawing the control bigger. Replaced full-width rest buttons in a box (round 8 of the rest mockups).
- 2026-10-22: an option that changes what a button does sits above the button: set it, then act.
  The result (an Undo line) sits below. First used for "dawn passes" over the rest buttons.
- 2026-10-22: the builder's "select any number / complete" line is hidden on sections with no minimum, no maximum and no held picks: it can only ever say complete (Label only what the player would miss). A switch under Developer mode, "Hide empty pick counts", brings it back; on by default. `planned-text/count-says-nothing?`, `feature/inventory-kits`.
- 2026-10-25: Data View, in a tab with no draft of its own: a list of this browser's drafts, one card
  each with Show, newest edit first (the newest is the likeliest to be the broken one); drafts open
  in another tab are listed and marked. Once one is shown, a dropdown at the top switches drafts,
  each entry with name, kind, time edited and "open in another tab". Replaced a message sending the
  player back to the builder. `feature/character-rescue`.

- 2026-11-17: the site footer is labelled rows, then a muted band (owner approved the live version).
  Help, Support and Legal each get one row: a small-caps label, then their links inline. Below
  1100px the rows stack with labels at one width; from 1100px (where DMV's full link set fits) they
  sit on one line spread edge to edge, matching the band under them. One link per line wasted space
  and an unlabelled dot row had no structure. Copyright, SRD notice, credits and version go in the
  band below a hairline. `views-shared/site-footer`, `site_footer_e2e.js`, `feature/inventory-kits`.
  Supersedes the column layout in the 2026-11-13 entry below.
- 2026-11-20: What's New announces a release in three groups, New, Improved and Fixed, in a plain
  announcement voice: say what a thing is and does, with no hype and no promises (owner rejected both a
  dev-changelog voice and a salesman voice). Headlines name the feature a player knows ("Overhauled
  weapons and attack table", "Floating ability score increases for homebrew"); Fixed entries are one
  line. Never imply rules parity the app lacks (no "new rules" or 5.5e claims). Credit the portrait
  artist by name with a link to her page. A rewrite gets a new panel id. `fix/long-rest-wrapup`.
  Layout (owner approved): the header holds the eyebrow, version, title and Credits link only, no
  summary line; group names are real headings (title case, amber, a rule under each); the patron
  thanks is a card on the support pills' raised surface with a heart, set apart from the list.
- 2026-11-13: support links never displace legal text. The home page shows What's New, Support the
  Server and Fuel the Dev as raised pills under the tiles; the site footer shows the two support
  links compact (icon and word at the footer's text size) under Feedback and What's New, so the
  footer row is no taller and the copyright and SRD notices stay where they were. Footer columns
  share one top edge and are spaced by the row's gap, so a wrapped column keeps the left edge.
  `views-shared/support-pills`, `fix/pdf-export`.
- 2026-11-10: reference list rows (Spells, Monsters) end in the source's short tag at the right,
  before the caret, as 5etools does: the tag My Content shows (stored, else derived;
  [source-tagged-keys.md](source-tagged-keys.md)), amber for homebrew, "SRD" in the subheader's
  grey. It replaces the beer-stein icon, which was not a button and only said "homebrew". Long names
  end in an ellipsis so the tag never wraps. Chosen over the tag on the second line and over a tag
  only on repeated names (which hid a homebrew entry replacing an SRD one). Review:
  https://claude.ai/artifact/Jio8hodHEUpQma5GApGx1n. `test/rescued-claude-tests`.

- 2026-11-10 (owner): the portrait editor reads "Build a portrait | Use an image from the web" (not
  "Picture link"). A small "Active" tag marks the option in use, reusing `.share-pill.share-pill-shared`.
  The field is "Image address (URL)"; the buttons are "Switch to this image/portrait" and "Save and
  switch"; the line "... is kept. You can switch back any time." sits with them. Verb-first labels,
  say where it shows, and put the consequence and the undo right above the action. Randomize means
  everything, with a Keep colours toggle. Model: [portrait-and-image-picture.md](portrait-and-image-picture.md).
- Modals that are dark in both themes (`#1a1e28`) are an oversight (owner, 2026-11), not a pattern
  to copy.
- Chrome offers to translate the site from French because of "5e": leave it (owner: "stupid, but
  harmless"; every fix failed). "D&D 5e" stays as text for search engines.

## Site footer (owner, 2026-11-17)

- The owner liked labelled groups (Help / Support / Legal + a muted legal band) for structure but
  rejected one-link-per-line lists as wasting space; compact variants C (label + inline row) and D
  (two across) are on https://claude.ai/artifact/GcDnqKt9tp85UmG2Ef7F4K.
- The footer needs ~990px for DMV's full link set on one line; the one-line breakpoint is 1100px.

## Owner's notes (recorded 2026-11-01)

- No emojis on the live site; use purposely chosen colourized SVG icons (2026-09-06).
- Unearthed Arcana is always `ua` in keys and abbreviations (2026-09-08).
- Marketing wording stays plain: "You can move things between homebrew libraries now!" (2026-09-07).

## Decided 2026-11-02 (owner)

- **One portrait editor.** The builder's Portrait tab shows the portrait, its credit, Randomize and
  Edit portrait; the pop-over is the only place layers are picked. A second, cramped copy of the
  editor in the tab read as a worse version of the pop-over.
- **What's New is reachable from every page:** in the account menu, and as an orange link with a
  gift icon at the start of the header's second row, beside the social icons, in a dark pill
  (`.whats-new-pill`): bare text floated on the header art. Under LOGIN it read as a caption on the
  button; grey was too easy to miss.

## A card with its own background sets its own text colour (found 2026-11-05)

The library-health banner (`.health-card`) set a dark background and no text colour. The page container
sets none either, so its text fell back to the browser default, black: `rgb(0, 0, 0)` measured on the
`#171d27` card, and the 70%-opacity detail line was nearly invisible. Any new card, banner or panel that
paints its own background also sets `color`, in both themes. The weapon description caret was a text
"▾" at 12px; an icon-font caret at 16px is the size to match (`fix/health-banner-contrast`).

## Focus rings

The global `*:focus {outline:none}` strips focus rings, so every new button needs a `:focus-visible`
ring. Reuse `.share-action:focus-visible` (2px amber, offset 2px; light theme blue). Browser check:
press Tab until `document.activeElement` matches, then read the computed outline.

## The portrait drawer's CSS traps

- The portrait drawer sits outside `.app`, so `.app.light-theme` rules do not reach it; restate
  them under `.pl-root.light-theme`.
- `.pl-empty-hint` is `position: absolute; inset: 0`: its container needs `position: relative`, or
  it covers the drawer and tabs stop taking clicks. Check clicks with `elementFromPoint`, not
  visibility.
- New surfaces copy `.rest-fab-sheet` (`#2c3445` dark, `#fff` light) and take `.main-text-color`.
- Before styling a small status, look for `.share-pill-*` and `.lib-badge-*`; check every state
  (selected, not, both themes).
- `portrait_test` treats any map literal with a `:style` key in `portrait.cljs` as inline CSS: build
  such maps with `assoc`.

## Notes folded from the PDF export and player-UI work (2026-11)

- **Badges: reuse the site's.** A new filled green badge was "too loud"; the "Active" tag reuses
  `.share-pill.share-pill-shared` (restated under `.pl-root.light-theme` for the drawer). Before
  styling any small status, look for `.share-pill-*` / `.lib-badge-*` first. **Check every state a
  piece can appear in** (selected and not, both themes) before sending: the pill on the amber
  selected tab clashed and the owner asked "did you bother to use your design systems?".
- **Owner correction, 2026-11-13 : "not even semi-professional" layout.** I dropped the support icons into the What's New footer beside the existing version text without laying the row out: the version floated between unrelated groups and the icons were centred over their words, off the label's left edge. While wrapping a release, every new UI piece gets an intentional layout before it is shown: decide the clusters, the shared edges and the shared axis, then MEASURE them in the running app (boundingBox: equal left x, equal centre y) before sending a screenshot. Fix used: the footer holds two clusters only (support | Got it), the version moved to the header beside the eyebrow on one baseline, icons inline with their words.
- **Footer alignment, 2026-11-13 , three owner corrections in a row:** measure the WHOLE row in one script (each column's top, each line's left edge, and the legal block's top with and without the new element) before showing anything; fixing one edge per build cost three rebuilds. Traps: `.m-l-5` and other utility margins are `!important`, so a nested override loses (change the class instead); a taller middle column pushes the legal block down (support links never displace legal text).
- Trap: .roll-button has min-width 68px (styles/core.clj ~2596); in a table cell it keeps a column wide even with short text. Phones override it with min-width 0 for ability scores (core.clj:1734).
- (2026-11-24) Owner correction: a spell row is the digital version of the paper sheet's quick-view list; the spell's details are in the opened row, so "the row says nothing" was wrong. Research the existing UI before calling something missing.
- (2026-11-24) My "rest button covers the last spell row" came from an element-cropped screenshot; scrolled to the end, the list clears it. The real overlap was the footer's version link and icon credits (fixed: padding under .content:has(> .site-footer) when .rest-fab-slot exists). Measure with elementsFromPoint at max scroll before claiming an overlap.
- (2026-11-26) Codex as second opinion reads raw.githubusercontent.com, which caches (it quoted plan text one revision old) and can't run git (no history or churn). Give it pushed refs and expect stale reads; check its claims against the tree before accepting. Trap I shipped: role="tab" with tabIndex 0 on every tab, Enter and Space only, is a partial WAI-ARIA tabs pattern. The full one needs roving tabindex (only the selected tab is 0), Left/Right/Home/End, and aria-controls to a tabpanel.
