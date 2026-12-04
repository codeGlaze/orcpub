# Someday roadmap (moved from BRANCH.md)

Owner-raised work with no branch yet, or riding a named branch, moved word for word from
`BRANCH.md` on 2026-12-02 (row 6 of [plan-agent-harness.md](plan-agent-harness.md)) so that file
stays short. `BRANCH.md`, "Someday", keeps one line per item with its owner date and points here.
Only change: links made relative to this folder. When an item starts, its branch handoff
(`branches/<branch>.md`) takes it over; when it lands, move it to that release's notes.

## Items

- **Roadmap: the spell table** (owner, 2026-11-24, "fine for now, room for improvement"). Desktop has
  room to spare that could carry some visual niceties. Long spell names wrap to two or three lines on
  phones; no answer without drawbacks yet. Review page: artifact `SmzV7PM1hVnauNLTv22CMS`.
- **Later: "Save a copy" and "Send changes back" for shared characters** (owner, 2026-11-23). A
  viewer's edits on someone else's sheet now stay on screen only. Next steps the owner raised: save
  the edited sheet as the viewer's own character (the builder's Clone already drops the id; the
  shared homebrew can already be added to a library; check that a signed-out copy survives sign-in
  through Unsaved drafts), and send an edit back to the player: the viewer shares the edited sheet,
  the owner opening it sees the changed fields beside their own and applies or ignores them. Open:
  fields both sides changed, and the server confirming the link's source character and owner.
- **Roadmap: every sheet roll opens the roll result sheet** (owner, 2026-11-25). Spell attacks reuse
  the Weapons table's `weapon-roll-result` (bottom sheet on phones, a card bottom-right on desktop),
  so to hit is followed by damage (dice from `spell-rolls.edn`, doubled on a crit). Skill, save and
  initiative rolls move there too, with only the result line. Today they go to the header's
  `:show-message` notice, far from the button. Mockup first; the branch needs the owner's name.
  Trace: [weapon-mastery-plan.md](weapon-mastery-plan.md), "What exists".
- **Roadmap: finish `feature/srd-pipeline`** (owner, 2026-11-25). Its one commit not on
  `integration` is `96925ceeb` (2026-10-19): weapons and armor read from the generated
  `resources/public/srd/2014/equipment.edn` instead of the hand-kept `weapons.cljc` and `armor.cljc`.
  It's a content change that has not been reviewed, and the branch is a month behind `integration`.
  Next: merge `integration` in, review where the two sources differ (`srd-2024-roadmap.md`, "Stage 1,
  first type"), then PR. After that, spells join the pipeline by generating into the
  `spells.edn` that `perf/srd-spells-static` creates.
- **Roadmap, not imminent: alternative rules** (owner, 2026-11-26). Table-wide rule variants that
  are switched on or off, not content:
  - official alternatives, such as how a critical hit's damage resolves (double the dice, or
    maximise one set and roll the other), rolled or average HP, feats or multiclassing off;
  - homebrew overrides of a rule's settings.
  Two pages:
  - a **build page** to author a homebrew variant;
  - a **view page** listing every variant with an on/off switch.
  Open: does a switch belong to the character or to a campaign? Rules have to be data with named
  options before any of this can switch them; the roll result sheet (above) is the first
  consumer, through crit damage. Not the same as class-feature swaps
  ([demo-content-tier.md](demo-content-tier.md), "variant rules"). It shares its
  provenance needs with the DM grants layer below.
- **Roadmap, not imminent: DM grants for players** (owner, 2026-11-26). A section where a player
  records the rules and bonuses their DM granted: an extra feat, "a tortle can wear armour",
  +1 AC for the party. Already proposed as a layer above the content silos, riding `:props`, with
  a ledger of who granted what:
  [rules-override-layer.md](rules-override-layer.md).
  The name is decided when the work starts (owner, 2026-11-26). "Boon" is taken twice in 5e (epic boons, DM boons), and the app already has
  `homebrew-boon` (Pact Boon). Candidates for the owner:
  - **Decree** — short, plainly the DM's word.
  - **Writ** — short, reads like a ledger.
  - **Dispensation** — exact for permissions, but long.
  - **Codicil** — precise, but obscure.
  - **Favor** — warm, player-facing, no 5e rules meaning.
  - **Edict** — firmer than a decree.
  - **Charter** — a standing grant to a party.
  - **Warrant** — an official permission.
  - **Privilege** — plain English for a permission.
  - **Table Ruling** — what it literally is, but two words.
  - **Accord** — something agreed with the DM.
  - **Patent** — as in letters patent; precise, but reads as intellectual property.
  - **Gift** — avoid: the 2024 rules and Theros use "supernatural gift".
  - **Blessing** — avoid: it collides with the Bless spell and clerical blessings.
- **Roadmap: make the test suites cheaper** (owner, 2026-11-25). `lein test` runs 1678 tests and the
  cljs suite 1042, and each run pays the JVM start before the first test. Measure before changing:
  time each namespace, find the slowest, look for tests that rebuild the same fixture (a full
  character build, an in-memory Datomic) where one shared fixture would do, and for tests that
  check the same thing twice. Then decide on sharing fixtures, a parallel runner, or a fast subset
  for local runs with the full suite left to CI.
- **On `perf/srd-spells-static` (owner, 2026-11-25), with the alias rename below. Cleanup pass: the 48 shadowed-name lint warnings** (owner, 2026-11-25: a separate pass, with
  other cleanup work). Mostly locals named `name`, `key` or `val` in live code, several in the big
  files. The list is `test/lint-baseline.txt` (on #97, `fix/class-picker-from-picks`); delete each
  line as its warning goes, and the CI ratchet holds the rest ([ci-signal-plan.md](ci-signal-plan.md)).
- **Near-term: rename the JSON library's alias** (owner, 2026-11-21; rides on `perf/srd-spells-static`, 2026-11-25). Five namespaces require
  `[charred.api :as cheshire]` and two `[charred.api :as json]`, so code reads `cheshire/...` while
  running charred, which will confuse. Pick one generic, descriptive alias (`json` is the one already
  in use) and find-and-replace it everywhere; it also makes a later swap away from charred a
  one-line change per file. Not to be done ad hoc: its own commit or branch. The trap it causes:
  [auth-library-assessment.md](auth-library-assessment.md).
- **Near-term question: where the Twitch live check lives** (owner, 2026-11-21). It sits in
  `artist_credit.clj` (#93) to avoid a new file. `oauth.clj` is the name that suggests itself, but it
  is 8 lines of URL helpers left from the removed Google/Facebook sign-in, not an OAuth client.
  Decide whether outside-service calls (Twitch, Turnstile in `security.clj`) get one home.

- **Trim the app bundle** (owner, 2026-10-27). The compressed `orcpub.js` grew from 842 KB to
  870 KB with #69, #75, #63 and #76 (measured by #66's `test/browser/page_load_budget_e2e.js`).
  Look for code a page loads but never runs, and for large dependencies, before raising the ceiling
  again.
  **2026-11-09: 924 KB compressed on `integration`, over the suite's 900 KB ceiling.** Measured by
  source on `fix/pdf-export` (source map, uncompressed): ClojureScript core 709 KB (23%),
  `views.cljs` 388 KB, SRD spell data `spells.cljc` 296 KB (10%), `events.cljs` 170 KB, magic item
  data 121 KB, `cljs.pprint` 98 KB, class data 95 KB, `cljs.spec` 56 KB. Removing our three
  `pprint` uses saved 255 bytes compressed: something else still pulls `cljs.pprint` in.
  - **In progress on `perf/srd-spells-static` (2026-11-25; handoff in `branches/`). To do (owner, 2026-11-09): ship the SRD spell data as a static file**, loaded when a page
    needs it, not compiled into the bundle (about 10% of it). The decision that SRD content is
    static data is in [`srd-2024-roadmap.md`](srd-2024-roadmap.md); magic items and classes
    are the next candidates.
  - **Ceiling raised to 940 KB on `fix/pdf-export`** (owner, 2026-11-09), headroom 16 KB. The size
    was steady until recent features piled on, so trimming also needs **code quality and efficiency
    checks** (owner, 2026-11-09): what each feature adds to the bundle, code a page ships but never
    runs, duplicated helpers, and which library still pulls `cljs.pprint` in. Measure by source
    first (a source map from `lein fig:prod` with `:source-map` and an `:output-dir` under
    `resources/public/js/compiled/`); do not trust a share of the uncompressed size as a
    compressed saving.

- **A homebrew generator for test and dev libraries** (owner, 2026-11-10: planned, build when
  needed). One seeded generator driven by `homebrew_shapes.cljc`, with a collisions mode that
  keeps what the scaled packs do on purpose: [plan-homebrew-generator.md](plan-homebrew-generator.md).
- **The Orcacle searches homebrew too** (owner, 2026-11-10). Today it searches only the SRD
  (`search-results`, `events.cljs` ~4142), so the "omni search" misses everything a player
  imported. Design: search the same lists the reference pages show (SRD plus enabled homebrew),
  not a second index; key results by each entry's own `:key`, never its name. Reference only:
  `claude/app-speed-fix-K8HwV` (deleted, tip `e8613ad66`) built an index for this, but covered 9
  types and merged by name ([branch-inventory.md](branch-inventory.md)).
- **Copy a built-in item into the custom item builder** (owner, 2026-11-10: set aside; its own
  branch when picked up). The builder takes plain fields (name, type, rarity, description,
  attunement, AC and attack bonuses) as they are, but 56 built-in items hold their rules effects
  as function calls (Cloak of Protection: `::modifiers (map #(mod5e/saving-throw-bonus % 1) ...)`,
  `magic_items.cljc`), which `to-internal-modifiers` cannot read back, and magic weapons and armour
  are generated variants (`expand-weapon`, `expand-armor`). The full copy needs effects as data
  both the game and the builder read. Start from `::mi/edit-custom-item` (`events.cljs`); drop
  `:db/id` and `::mi/owner`.

## Notes folded from the PDF export and player-UI work (2026-11)

- (2026-11-25) Where a roll's result shows: every sheet roll button (`roll-button`, views.cljs ~2078; spells, weapons, skills, saves) reports through the site-wide `:show-message` banner (events.cljs ~4216, 5 s TTL, ONE slot so a second roll replaces the first), drawn in the sticky page header (`header`, views.cljs ~656), left-aligned, `fit-content`. On desktop a spell's Mod. button at the far right puts the result ~1,400 px away in the top-left. The owner flagged it (screenshot, Guiding Bolt). The existing fixed, trigger-anchored building block is `.srd-preview` (styles/core.clj ~315). BUT weapons already route through `:on-roll` to `weapon-roll-result` (views.cljs ~3192: bottom sheet on phone, a 380px card bottom-right on desktop, attack, damage, crit, turn total; styles/weapons.clj ~253). Only roll-buttons without `:on-roll` (spells, skills, saves) fall back to the header banner. The fix is to reuse that sheet (spell-rolls.edn has each spell's dice), not a new popup. A design choice: mockup first.
- (2026-11-25) Before calling a roadmap step new, check `feature/srd-pipeline` and `srd52/develop`: integration already fetches rules, conditions and spell-rolls as static EDN on first use; srd-pipeline's only unmerged commit is weapons and armor from generated data (`96925ceeb`). `git cherry origin/integration <branch>` shows what really remains.

- **Eventual: the loading spinner between pages** (owner, 2026-12-03): "i'm still seeing the loading
  spinner a lot between pages, especially after clicking login. Just weird after all the work we did
  for efficiency." Not measured yet. The spinner counts per page generation (`event-utils/loading-gen`,
  bumped by `:route`): [test-suite-state.md](test-suite-state.md).
- **Eventual: a random pick in the builder** (owner, 2026-12-03): "a random button for picking
  spells... maybe anything in the character builder, really". The builder already has one for the
  name (the dice button, `::char5e/set-random-name`): [character-naming.md](character-naming.md).
- **Eventual: the spell counter stays on screen** (owner, 2026-12-03): "the spell counter while
  choosing spells should stay on screen somehow as you scroll so you know how many you have left.
  maybe a way to show how many of each level you've picked".
- **Eventual: the Rest button can be hidden** (owner, 2026-12-03): "maybe tweak the \"rest\" button so
  it can be hidden or not show in certain circumstances." Its build:
  [handoff-rest-controls.md](handoff-rest-controls.md).
