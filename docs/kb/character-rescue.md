# Character rescue: a way to fix a character that works without the app

*DESIGN, owner-approved direction 2026-10-04. Built: layer 1 (`picks`, #47) and the ledger (the Character data page) with Remove, Undo and Save. Not built: key editing and the entry points. Code on `feature/character-rescue`, from `integration`.*

## The ledger: the Character data page (decided 2026-10-06; commits 1 and 2 built)

The owner's picture of the rescue: a structured view of the stored character, like a spreadsheet
or a data table with a few buttons, that never asks the app to draw it. It replaces both the bare
repair page (layer 3) and the later in-app list (layer 4): one page, saved and browser-only alike.

| decided | what |
|---|---|
| how it reads | its own script, `ledger.js` (`ledger.cljs.edn`, `src/cljs/orcpub/ledger.cljs`), built from the shared code (`picks/addresses`, the EDN reader); never `orcpub.js`. Loaded only on that page |
| where | `/pages/dnd/5e/characters/<id>/data`; `/repair` opens the same page; `/pages/dnd/5e/character-data` for this browser's draft (`orcpub.ledger-page`) |
| names | on screen "Data View" (the gear's label, the page title) and "Repair this character" (rescue notice, won't-load panel, support email). "Ledger" is internal only: the spellbook print options already show a "Ledger" layout |
| rows | one per stored pick (`orcpub.dnd.e5.ledger/rows`), each with its label, stored key and a readable value (`readable-value`: ability scores as `STR 15 · DEX 14`, quantities, flags). Removing a parent removes its children (they are stored inside it); its button reads "Remove (+N)" |
| layout (owner, 2026-10-21) | a card per top-level pick; inside it a small heading per section and the picks indented under it; anything deeper in a shaded inset under its parent. Buttons at least 44px. "Show stored data" shows the stored map as read |
| removing | marked in place, struck through, "Removed, not saved", with Undo on the row; picks under it struck through with no button (`removal-mark`). Race, class and ability scores ask first in a popup (`ledger/warning`); Save asks in a popup naming each removal. The save notice ("N removed, not saved" + Save) sticks to the top on a desktop and to the bottom of the screen on a phone (under 640px) |
| who | owner only (stored owner matches the login's username or email). Anyone else, or logged out: "Only the owner can open this". This is not privacy: `GET /dnd/5e/characters/:id` is public |
| support | no admin or moderator role (none exists; the two-person team does not want one). "Copy for support" copies the rows as text; the player makes the fix. A share link (`routes/share.clj`, the character's homebrew by token) lets a mod see it with the right homebrew |
| later commits | 2: Remove, Undo, Save. 3: editing a stored key, only with dev mode on (localStorage `"dev-mode"`). 4: the links in, and the rows in the support email. 5, if wanted: keep a copy of a browser draft the app cannot read |
| unreadable data | shown raw with a Download button, so nothing is lost |

**How Save works (commit 2):** `ledger/save-data` replaces only the stored map's selections, from
`entity/to-strict` of the edited character; values, summary and owner go back exactly as read
(`char5e/to-strict` is not used: it rewrites values the page never touches). A saved character goes
through the app's own save route as transit, with the login's token; the browser draft is written
back to localStorage `"character"`. Measured in `ledger_save_test.clj`: a removal retracts exactly the
removed pick's records.

- **The summary is not rebuilt:** the page cannot build the character, so the character list may
  show the old race or class until the app next saves it.
- **Emptied lists stay:** removing the last pick of a multi-pick selection leaves the selection,
  empty, as unticking it in the builder does; a one-pick selection is removed whole.
- **Damaged stored copies:** the save route replaces such a character's contents under the same id
  (fixed on this branch; "Save replaces an invalid character" below).

**Save checks first (commit 2b):** before writing, the page reads the character again. If it
changed since the page opened (`ledger/same-stored?`, which ignores list order), nothing is written:
"This character changed since you opened this page", with **Reload and keep my removals**, which
applies the pending removals to the fresh copy (`ledger/reapply`) and names any no longer stored.
A gap of a moment between that read and the write remains; closing it needs the server.
**Removing the race, a class or the ability scores asks first** (`ledger/warning`), saying what goes
and what the builder will ask for. It warns, it never blocks: removing a broken class is a repair.

**Production settings (measured, `test/e2e/character-data-strict.js`, 11/11):** under
`CSP_POLICY=strict` the page's one script carries the request's nonce and runs; Remove, Save, Copy
for support and the server request all work, and nothing is blocked. On a phone (Android user agent,
412 px) the page does not scroll sideways; the table (515 px) scrolls inside its box, so each row's
Remove button is the first column, on screen without scrolling.

**Removing an essential choice (measured, `test/e2e/remove-essentials.js`):** neither breaks the app.

| removed on the data page | the app opens it | Save as opened | the builder's way back |
|---|---|---|---|
| the class (with its 4 levels) | yes, no errors; sheet at level 0 | saves (200) | "Add Levels in Another Class", then saves |
| the ability scores | yes, no errors; scores show 0 | refused before sending: "You must provide values for all ability scores" | pick a method (Standard Scores, Point Buy...), then saves |

So the data page warns, it does not block: the warning says what goes and what the builder will ask
for. Removing the race was not measured.

**Measured:** `ledger.js` is 1.2 MB, 264 KB gzipped; the app's `orcpub.js` is 3.2 MB, 813 KB gzipped
(`integration` 63d63add; `develop` 15e1fe04: 2.9 MB, 725 KB). Most of either is built-in game data;
`picks` brings it into `ledger.js` through `library.cljc` (without `picks`: 96 KB gzipped). In the
browser with no app loaded, `ledger.js` read the saved Tide Pak wizard and listed all 11 choices.

**Found on the way, not this branch's:** the server gzips `orcpub.js` (812 KB sent), but sends no
`Cache-Control` and no `ETag` for it (the `etag-interceptor` in `pedestal.clj` is wired in yet none
comes out), and answers `If-Modified-Since` with the full file. A browser that checks before reusing
its copy downloads 812 KB on every visit. Fixing it needs its own branch.

## Save replaces an invalid character (fixed 2026-10-08: same id)

**Current behaviour:** when the STORED character fails `::se/entity`, a save retracts the entities it
holds (selections, values, summary) and writes the new contents onto the SAME id
(`routes/update-character`, `held-entity-ids`). Folders, parties (anyone's) and share records keep
pointing at it; a tab holding an older copy saves to it (the later save wins, as between any two
tabs). Pinned in `test/clj/orcpub/save_replace_research_test.clj` r2, r7, r8, r11; putting the old
code back fails 25 of their assertions.

**Before the fix (2025-09 upstream code to 2026-10-08), measured the same way:**

| claim | verdict | evidence |
|---|---|---|
| R1 valid stored character: same id, folder, party and share intact | CONFIRMED | r1 |
| R2 invalid stored character, a save that removes the bad part: 200, new id, old address answers 400 | CONFIRMED | r2, both causes below |
| R5 then: dropped from its folder and party (references), share records left on the dead id (numbers) | CONFIRMED | r2 |
| R3 invalid stored, and the save still invalid: refused (400), nothing changes | CONFIRMED | r3 |
| R4 the save route refuses to create an invalid character | CONFIRMED | r4 |
| R7 the app's own load-then-save merges duplicate selections, so the app's autosave takes the replace path too; a digit key survives the round trip and the app's save is refused | CONFIRMED | r7 |
| R8 a tab still holding the old id is then refused: 401 "You do not own this character" | CONFIRMED | r8 |
| R9 the save check refuses a key starting with a digit; the app cannot make one today (the loader quarantines such homebrew in `plugins:rejected`; `name-to-kw` itself does not repair) | CONFIRMED | r9, e2e 4/4 |
| R10 two saves made from the same older copy, each adding the same selection, store two selections with one key: the stored character then fails the check | CONFIRMED (simulated race) | r10 |

**How invalid data gets stored.** Only the save route writes characters, and it refuses invalid
input (R4). So invalid stored data comes from (a) data saved before today's checks, or (b) two saves
racing from the same older copy (R10): two tabs, or a double save. Its NEXT valid save, by the app's
autosave (R7) or by the data page's Save, moves it to a new id (R2).

**Why the data page makes it likelier:** repairing means removing the bad part, which is exactly
"stored invalid, incoming valid".

**Still true after the fix:** R3, R4, R9 and R10. Two saves racing from one older copy can still
store duplicate selections (R10); the next valid save now repairs them in place.

**Not known, and not polled (owner, 2026-10-08):** how many stored characters fail the check in
production. Read-only, on a copy of the database, if ever needed:

```clojure
(require '[datomic.api :as d] '[clojure.spec.alpha :as spec] '[orcpub.entity.strict :as se])
(let [db (d/db conn)]
  (frequencies (for [id (d/q '[:find [?e ...] :where [?e ::se/owner]] db)]
                 (spec/valid? ::se/entity (d/pull db '[*] id)))))
```

## Settled by test (phase 1, 2026-10-06)

Measured on the seeded server (Tide Pak wizard from `orphan-clear.js`, clicks only) and in a JVM
probe against an in-memory Datomic with the real schema.

| question | answer | evidence |
|---|---|---|
| how picks are stored | every selection and every option is its own component entity with a `:db/id` (`::strict/selections` → `::strict/option` or `::strict/options` → `::strict/selections` …). A `picks` address maps to exactly one option entity | `GET /dnd/5e/characters/:id` returns `d/pull [*]`: feat at `[:feats :tidebreaker]`, spell at `[:class :wizard :wizard-spells-known :brine-lash]`, race at `[:race :tidefolk]` |
| removing one | `[:db/retractEntity <option id>]` removes it and its subtree; the character still passes `::se/entity` | JVM probe: 19 keyed entities → 16, no trace of the three picks |
| empty selection | a one-pick selection left with no option reads back through `from-strict` as `[]` (`:race []`) | JVM probe. `picks/remove-at` avoids it: it dissocs a one-pick selection |
| auth from a page without the app | works unchanged: a script reads `:token "…"` from localStorage `"user"` (EDN) and sends `Authorization: Token <jwt>`; `check-auth` gives 200, and 401 for no token or a bad one | Playwright on `/privacy-policy` (no `orcpub.js`) after a real login. Zoe's token on Kaylee's character: `DELETE` 401 |
| does the builder's address know the id | **no.** It is always `/pages/dnd/5e/character-builder`; the server's HTML has no id. The id is only in the localStorage draft (`"character"`, strict EDN). A regex cannot pick it out safely: the first `:db/id` printed belongs to a selection | Playwright: builder URL and draft read after Open → Edit |
| what the app sends on save | `application/transit+json` (`:transit-params`, `http_safe.cljs` `wrap-transit-params`); the response is `application/edn` | request captured from a real Save click |

**Consequences for the build:**
- Layer 2 remove = `from-strict` → `picks/remove-at` → `to-strict` → the existing `update-character`,
  which already owner-checks and retracts the ids that are gone. No new transaction code.
- The rescue routes take JSON (or the address in the URL) and answer JSON: the page script never
  ships transit or parses EDN.
- The builder's rescue bar cannot get the id from the server; it needs the draft read by something
  that parses EDN (see the browser-only question below).

**`picks/addresses`** (added on this branch, the owner's call relayed from the planning session):
every stored pick as `[address entry]`, the address `remove-at` and `put-at` take, a parent before
its children. A separate function, not a change to `walk`: `walk-typed` and the heal rely on
`walk`'s selection-keys-only path. An entry with no `::entity/key` has no address and is left out.

**Found on the way, not this branch's to fix:** `save-character` reads `:transit-params` only. A
body in any other format reaches it as nil, passes the spec as `{}`, and creates a blank character
owned by the caller, with 200.

## Why

Characters have carried data that broke the builder on load, with no way for the player to fix
them. Measured examples (`hidden-selection-picks.md`, "Trapped picks"; `test/e2e/orphan-clear.js`
on `fix/hidden-multiclass-skill-pick`, `ab89f88e`): with a homebrew pack not loaded, a feat pick
cannot be cleared by any route, and a spell pick only by changing class. "Missing Content" lists
them and offers no action.

**Owner's rules:**
- Nothing stored on a character may be trapped with no way to clear it.
- Clearing is an option the player takes, never automatic: homebrew lives in one browser, so a pick
  missing here may be fine in another.
- Only the character the player decides on is saved: rescue is a view over stored data, never new
  stored data.

## The principle: an emergency path at the bottom, nicer layers on top

If bad data can stop the app from loading, anything that lives inside the app can be taken out by
the same bug. The foundation works without the app running; each layer above works if everything
above it is broken.

| layer | what | depends on |
|---|---|---|
| 1. engine | two pure functions over the stored character: list every stored pick with its path; remove the pick at a path. No template, homebrew or rendering. Shared code, JVM-tested. Shows nothing by itself | the stored data only |
| 2. server routes | list the picks on a saved character; remove one. Behind the existing login and owner checks, like saving a character | layer 1, the database |
| 3. emergency page | server-rendered, at a plain address (e.g. `/characters/:id/repair`), with its own tiny script and none of the app bundle. Prints the raw list, Remove per line. Reached from the boot-rescue bar, the "won't load" recovery panel, or typed directly | layers 1–2 |
| 4. in-app choices list | the friendly version: active / planned / missing, Clear, Reset all (mocked: `inactive-picks` review, round 4 "m8"). Same engine, so it cannot disagree with layer 3 | the app |
| 5. builder markers | "Planned: …", the "1st" badge (`decision-gate-hidden-picks.md`) | the builder |

**Browser-only characters** (made logged out, never saved) are not on the server, so layers 2–3
cannot reach them. They take time to make, so they get rescue too: the same layer-1 engine behind
a client-side page in the boot-rescue style, which depends on nothing the app owns.

## Layer 1 spec: the shared `picks` namespace (decided 2026-10-04)

One engine over a character's stored picks, used by this rescue work AND the hidden-pick work
(`decision-gate-hidden-picks.md`). Built ONCE, as its own small PR from `integration`, first.

**Built** on `refactor/picks-namespace` and **merged into `integration`** as `d2137952` (#47, 2026-10-04).
As built: `walk` (public), `walk-typed` (private), `keys-of`, `relink` (the four moved, token-identical
bar the names), plus `remove-at` / `put-at`. `remove-at` returns `{:character :removed}`; `:removed` is
`{:address :entry :multiselect?}`, which `put-at` takes. Address: `[selection key, entry key]` pairs, the
app's option-path format.

**Storage shapes, and why `:multiselect?` is recorded.** A selection stores its picks as a vector when
it is `::t/multiselect?`, otherwise as the one entry map; absent means never chosen. `remove-at`
leaves a multiselect's vector in place, empty if it took the last pick: the same state unticking
the last pick leaves (`event_handlers.cljc` `update-multi-select`), so it is not a new state, and
saving strips empty collections (`entity/remove-empty-fields`), so it never reaches storage. A single
pick's selection is dissoc'd, as if never chosen. Neither shows its shape afterwards, so the removed
record carries `:multiselect?` (the template's own word, `::t/multiselect?`) for `put-at`: true appends
to the vector, false makes it the selection's entry.

**`put-at` writes only into an empty place** (`453aff1d`). A multiselect already holding the key, or a
one-pick selection already holding any pick, is left alone and `put-at` returns nil, as when the path is
gone. That is the decided rule (`decision-gate-hidden-picks.md`): a new pick in that slot retires the held
one, so the player's later choice is never overwritten or duplicated. Nil means "retire the held copy". JVM 542, cljs 546, lint 0 errors and no new warnings, dev build clean.

**It is a consolidation, not new code.** Three walkers over stored picks already exist; a fourth
would be the duplication to avoid:

| existing | where | this PR |
|---|---|---|
| `walk-entries`, `walk-picks`, `picks-of`, `relink-picks` | `content_reconciliation.cljs` (the heals) | **move** into `src/cljc/orcpub/dnd/e5/picks.cljc`, bodies unchanged; callers updated, no aliases left behind |
| `flatten-options`, `build-option-paths` | `entity.cljc` (the build, hot path) | **not touched** |
| `extract-content-keys` | `content_reconciliation.cljs` (Missing Content) | **not touched** |

**New, and only this:** `remove-at` and `put-at`. A pick is addressed by its selection path plus
its own key, never by its index in a vector (indices shift when another pick is removed). Planned
later on top, by the hidden-pick work: `disqualified`, `overflow`, `to-planned`, `from-planned`,
and `::picks/planned` (the in-memory hold).

**Why `.cljc`:** the rescue server path (layers 2–3) must walk and remove picks without the app;
the server's stored format converts with `entity/from-strict` / `to-strict`, both already shared.
Bonus: the heal-walker tests then also run in the JVM suite, which CI gates on.

**The `.cljc` traps, and the rules that keep this PR safe** (`testing-infrastructure.md` on
`agents/develop`; `clojurescript-type-tolerance.md`):
- JVM and browser can disagree: `(into #{} …)` once diverged on 159 of 808 graphs in the browser
  only. The namespace never depends on the iteration order of a set or map; its docstring says so (`keys-of` returns a set, used only for membership).
- CI runs only the JVM suite, so this PR also runs the browser suite by hand
  (`lein fig:test` + `node test/e2e/cljs-harness.js`).
- No browser calls; one broken `.cljc` blocks the whole browser test build.
- **Proof of a pure move:** the moved bodies tokenize identically to the originals (comments
  stripped, strings masked); the heal tests pass unchanged on both platforms.

**Not built, on purpose:** a general tree library, history, or an undo framework. Undo for an
automatic change is keeping the previous character value (immutable, free to keep) until the notice
is dismissed; Redo keeps the undone one.

## Layer 0: the hatch finds the player

A hatch nobody can find is not one. Entry points, most robust first:

1. **A rescue bar on every character page, boot-rescue style.** The server already renders each
   character's page (`routes.clj` `character-page`, which knows the id before any app code runs).
   It writes a hidden one-line bar with that character's repair link, shown unless the app reports
   the character rendered within a few seconds. A white screen or an endless spinner still shows
   "This character didn't load. Repair it." Check whether the builder's own address knows the
   character id server-side; if not, it needs the same.
2. **The "won't load" recovery panel** links to the repair page.
3. **The character list:** a "Repair" item per character (the list reads summaries, so it usually
   survives one broken character).
4. **Support:** the "report a character that won't load" email carries the repair address.
5. **The plain address** (`/characters/<id>/repair`), last resort.

Browser-only characters: the same bar and repair page, run from the browser's own storage.

## Precedents to build on, not beside (D29)

- `orcpub.index/boot-rescue` (`index.clj`): the homebrew dead-man's switch. Server-rendered, inline
  styles, plain `localStorage`, shown unless the app reports it booted. The model for layer 3 and
  for the browser-only page.
- The "character won't load" recovery panel and its report action (CHANGELOG, Summer Patch:
  `d50eaf87`, `c2bc7d03`): the natural in-app entry point to layer 3.
- Character routes (`routes.clj`): `get-character` (`:get` on `dnd-e5-char-route`, no auth),
  `save-character` (owner-checked), `delete-character` (`check-auth`). Layer 2 follows their auth.
- The login token is in `localStorage` under `"user"` (`db.cljs`, `local-storage-user-key`), as an
  EDN string, so a page without the app reads it the way boot-rescue reads `plugins`.

## Limits, stated up front

- **An open builder tab no longer undoes a repair (2026-10-22, with integration merged):** the app
  sends the version it opened (#64) and the server refuses an older one, so a builder opened before
  a Data View save gets "Saved somewhere else since you opened it" (Save mine / Use saved) instead
  of writing the removed pick back; the sheet's autosave rebases only the values it edited.
  `character-data.js` checks it, and the Save popup's close-other-tabs line is gone. Save mine
  still overwrites on purpose.
- **Layer 3's Remove is raw:** it deletes a stored entry by path without knowing the rules. Right
  for an emergency tool; the friendly layers sit above it.

## Plan, in order (owner, 2026-10-14)

1. **Done 2026-10-16:** entry points (`test/e2e/data-view-entry-points.js`, each check seen to
   fail). A muted 44px gear, owner only, at the right end of the character page's share line and
   after Delete in the opened list row; it opens Data View directly, named by `title` and
   `aria-label` (owner, 2026-10-16: no big button, no one-item menu). "Repair this character"
   first on the won't-load panel; "Fix in Data View" on the Missing Content warning.
2. **Done 2026-10-16:** the rescue notice (`index.clj` `load-rescue`): the builder's notice-box
   look, under the loading picture, shown after 8 s unless the app has rendered
   (`window.orcpubBooted`, set by `orcpubBootOk`). "This character didn't load. · Repair this
   character" goes to `/characters/<id>/repair`; "The builder didn't load. · Repair this draft" to
   `/character-data` (owner, 2026-10-16: B + C).
3. **Done 2026-10-16:** the support email (`email/character-report-message`) adds, between the
   error and the raw data, the Data View repair address and the saved character's stored choices
   (`routes/character-report-details`, read from the database, so it works when the browser's
   copy is unreadable; left out when no saved character has that id). The repair link opens only
   for the owner, who is cc'd; support uses it to point them there (owner, 2026-10-16).
4. **Server side done 2026-10-16:** duplicate prevention and lost edits. Through
   `routes/do-save-character`, each save taking its own `(d/db conn)` as the db interceptor does,
   two saves made from the same copy, 100 trials per delay, in-memory database (one save: median
   1.9 ms):

   | second save starts | duplicate selection (both add one) | lost edit (each changes a different value) |
   |---|---|---|
   | together | 99/100 | 100/100 |
   | 2 ms later | 5/100 | 100/100 |
   | 5, 10, 25, 50 ms later | 0/100 | 100/100 |

   A duplicate needs the two saves to overlap on the server (a window of about one save's time;
   longer on the live transactor, not measured). A lost edit needs only that both saves started
   from the same copy, at any distance apart: the later save writes back the older value. The
   proposed fix covers both: a version number on the character, checked with `:db/cas`, so a save
   made from an older copy is refused instead of written.
   Built (`routes/update-character`): `::se/version`, set to 1 on create and bumped by every save
   with `:db/cas`. A save sending a version other than the stored one is refused: 409
   `{:error :stale-character :current <stored character>}`. A save sending none is accepted only
   while the stored character has none (its first save since versions, `:db/cas` from none to 1);
   once it has one, an unversioned save is refused and writes nothing. The retry this replaced
   reran the same stale copy and could overwrite newer data (owner, 2026-11-25). A loaded character
   carries its version (`entity/from-strict`), so only an app copy from before #64 sends none. The
   version has `:db/noHistory`. The same transaction removes what the save left out
   (`entity/removed-value-retractions`; tracked-issues.md, #295), so a refused save removes
   nothing either. Tests: `save_removals_test.clj`. Refs are skipped: a kept selection moved
   to another parent (same `:db/id`) saves with 200 and ends up under both parents, the old link
   never retracted (probe, 2026-11-26; raised by Codex, which guessed the save is rejected). No app
   path moves a saved selection: the builder edits by path and a changed pick gets a new option
   map (read, not tested). Unchanged from before #295. Data View sends the
   version it opened with and shows its "Reload and keep my removals" on a 409. The app's side
   (carrying the version through `entity.cljc`, rebasing on a 409, the builder notice) is #64's.
   Tests: `save_version_test.clj` (50 concurrent pairs each way), R8 and R10 rewritten,
   `character-data.js`.
5. **Done 2026-10-16:** an unreadable character draft is kept, not deleted. `db.cljs`
   `preserve-on-unreadable-keys` now holds `"character"`, so it moves to `character:corrupt`
   like homebrew; Data View's draft page shows it with Download when the active slot is empty
   (`test/e2e/draft-backup.js`). Since #64 a character draft lives at `character-draft/<key>`; an
   unreadable one goes to `character-draft-corrupt/<key>` (`drafts/corrupt-key`, outside the draft
   prefix so it is never read as a draft). Data View's draft page shows this tab's own draft
   (`drafts/tab-key`, sessionStorage), else the old slot, else a set-aside one; a tab with none says
   how many other drafts the browser holds (a picker waits on a mockup). Other builder drafts are
   still removed.
6. **Done 2026-10-21, except one:** the race, class and ability-score popups, "No longer stored"
   and the draft page's guard are checked in a browser (`character-data.js`); `remove-essentials.js`
   now asserts what each removal leads to in the app (no errors; no class still saves and offers Add
   Levels in Another Class; no ability scores refuses Save until a method is picked), and a builder
   opened before a Data View save has its Save refused (2026-10-22).
7. Key editing behind dev mode.
8. Data View script size (264 KB, mostly built-in data pulled in through shared code).
9. **Drafts per id, for every builder** (#704, `multi-tab-character-contamination.md`), last.
   The character builder's drafts landed in #64 (`character_drafts.cljs`, `plan-character-drafts.md`);
   the rest below is for the other builders.
   One shared draft store for the 17 single-slot drafts in `db.cljs` (the character, the homebrew
   builder forms, encounter, combat), keyed by id. It reuses the library's cross-tab design
   (`commit-library`: revision counter, three-way merge, `storage` listener), so two tabs on the same
   thing mirror each other, a duplicated tab included. Each tab remembers the id it shows in
   `sessionStorage` (proposed before, `homebrew-keys-design.md`); builder addresses are unchanged.
   Existing drafts move to their own id's key, read as EDN; a saved draft is deleted. The builder
   names what is open, and a drafts list keeps every draft reachable (mockup first). Check
   `builder-origin` first: if two tabs on two items of one kind can save to the wrong item, that
   comes first. Known catches: a closed tab forgets its id (the draft survives); private windows.

## After the plan: ideas, not scheduled

- Measure the database's size per character (current values against history, and which fields
  churn), on a copy of the database, never the live site. The sheet's autosave
  (`autosave_fx.cljs`, 7.5 s after the last change) sends the whole character on every HP or
  spell-slot change.
- Moderator view (owner, 2026-10-14). Safe shape: site numbers from a server-side report first, no
  account; if a page later, counts only, read-only, cached, the flag set only from the server
  console, views logged. Helping a player uses an expiring, read-only link the player issues, not a
  moderator role. "Orphaned" needs a definition before anything is counted.

## Open, for the owner

- Asset caching: is another agent already on it, and should it include version-stamped addresses
  (return visits make no request) or stop at a working 304 plus `Cache-Control`.

## Decided

- #67 saving a character cleaned when it is opened (held picks memory only): approved by the owner
  (2026-10-16), despite the rescue rule that clearing is the player's choice.

- No "Reset all choices" on the repair page: it amounts to a new character (owner, 2026-10-06).
- Changelog: Summer Patch, on integration.

## History

- 2026-10-08: a save of an invalid stored character kept its contents but moved it to a new id, out
  of folders and parties; now it keeps the id.

- 2026-10-06: the separate list/remove server routes (layer 2) dropped: the ledger reads through
  the existing character read route and will save through the existing save route.

- 2026-10-06: the three open questions (storage, auth, builder id) settled by test; see the table
  at the top.

## Notes folded from the PDF export and player-UI work (2026-11)

- #295 CONFIRMED live (2026-11-25 rerun): Long Rest dissocs ::char5e/current-hit-points (absent = max), autosave POSTs 200, but the server keeps the old value. Cause: routes.clj `update-character` retracts only sub-entities whose ids vanished (`entity/db-ids` difference); a plain attribute dropped from an entity that keeps its id is never retracted. Same code upstream. Any "clear a field by dissoc" has the same bug.
- (2026-11-25) Correction to the #295 notes: spell slots-used is a ref, so a rest resets slots correctly. Only plain values (current HP, maybe the features-used unit sets) are affected. The owner pushed back twice: "over-engineered", then "is it really that broad?". Once the design was explained ("nothing saved = baseline"), the server fix fits it, and that choice is back with the owner. The branch name is still open (`fix/rest-resets-not-saved` or `fix/cleared-values-not-saved`).
- (2026-11-25) Owner correction: "why haven't you tested the other props" after rounds of "probably". Test before claiming scope. A JVM test through `do-save-character` with a `from-strict`/`to-strict` round trip settled it in two minutes (reuses features_used_save_test `with-conn`). Real results: HP, XP and a single unticked slot are lost; feature ticks and prepared spells work, because `update-values-from-strict` drops their ids so the record is replaced whole. Codex and I had both claimed feature ticks were broken; that came from reading the schema without the client's conversions. The server-side version check (`:db/cas` on ::se/version) is on unmerged feature/character-rescue; the client half has been on integration since 0d0ace873.
- (2026-11-25) #295 fix on feature/character-rescue. Traps hit:
  - A JVM test that round-trips `from-strict`/`to-strict` loses `::se/summary`, because the real client rebuilds and sends it on every save (events.cljs `make-summary`). Without it, the id diff retracts the summary and an "unrelated save" test fails for the wrong reason.
  - In a removal walk over pulled entities, a card-one ref is a map; treating it as a collection emits retracts of MapEntries, which Datomic reads as lookup refs ("lookup-ref-attr-not-unique").
  - The research tests r8 and r10 pinned "unversioned save still wins"; they were changed with the rule.
  - Fail-first for a pure fn: give it the old logic first (blank HP parsed to NaN), see the test fail, then write the real body.
- (2026-11-27) Data View suites need ledger.js (lein cljs:ledger); run.sh never built it, so a fresh worktree times out on an empty Data View page (rows:0). Build it first until run.sh's Needs: ledger lands (toolbox step 4).
