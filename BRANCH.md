# Branch Context: agents/develop — and the project's live state

Agent config, onboarding docs and the knowledge base. `.claude/` is tracked here because the
code branches gitignore it — this is the only place the hooks and skills can be versioned.
**This file is also the project-wide state and plan:** `agent-setup.sh` inlines it into every
code branch's `CLAUDE.md`, ahead of that branch's own handoff (`branches/<branch>.md`).

Carries integration's code, merged in periodically. Deliberate: KB docs cite `file:line`, and
a stale branch cites lines that have moved.

Earlier detail (the full Summer Patch merge list, the #669 merge plan, the picks-strand analysis,
the custom-item-classification table) is word for word in
[`docs/kb/branch-md-2026-10-23.md`](docs/kb/branch-md-2026-10-23.md).

## Current state

*Updated 2026-11-18, checked against `git` and `gh` that day. Update at every milestone — nothing
else here carries live state.*

### Releases: where they stand

- **The Summer Patch is public.** #32 (`integration` into our `develop`) merged 2026-11-05; upstream
  `Orcpub/orcpub` #674 (`contrib/summer-fixes`) merged 2026-11-07 (`5ca8fa090`). No tag was cut;
  upstream's latest is `v2.5.0.27` (2025-09-06). The Summer Patch Highlights paragraph does not
  mention the Rules tab (owner's call). Older detail, including the `.gitignore` conflict that held
  #32: [branch-md-2026-10-23.md](docs/kb/branch-md-2026-10-23.md).
- **The Long Rest Update is on our `develop`** (2026-11-20): #91 (`integration` into `develop`, PRs #82 to #90) merged with the owner's yes, `4ea30d5e4`. Not upstream: that needs the owner's separate yes. The DMV pre-merge (`premerge/integration-to-dmv`, gitea PR #10) carries the same `integration`.
- **Before #91:** on 2026-11-18, 197 commits not on `develop` (#82
  to #88, plus #89 once merged), all by codeGlaze with no agent trailers. Our `develop` is 3 behind
  upstream, all from #674's own merge. Upstream `hotfix/locale-safety` #695 is still open.
- **Release order (owner, 2026-11-29):** finish updating `integration` first; then #98 (`integration`
  into `develop`) merges; that merge is the trigger for the Gitea DMV pre-merge, which first takes in
  every admin commit on `gitea/dmv` (checked 2026-11-29: the admin's CI and workflow commits up to
  `51ea1ee3f`, 2026-11-24, are already in `premerge/integration-to-dmv`; check again at that time).
- **Release steps, each when the owner says so:** a new release PR takes `integration` into our
  `develop` (owner, 2026-11-18: yes on our repo, after #89); the bundle-size browser test runs on
  `integration` first. **Nothing goes upstream without the owner's separate yes**; an upstream PR
  drops the fork-only files below and its text is drafted for the owner.
- **The dev site runs `codeglaze/orcpub` `develop`** (owner, 2026-11-11). A fix reaches testers only
  once a release PR takes `integration` into `develop`; for a "fixed, not on the dev site yet" list,
  use `git log --merges --first-parent origin/develop..origin/integration` plus open PRs.
- **SRD data** is generated on `srd52/develop` from the open5e clone's `srd-corrections` branch:
  [srd-improvements.md](docs/kb/srd-improvements.md); open5e corrections are filed upstream as PRs
  #995-#997 and #999, issue #998.
- **Upstream issues:** #704 (two-tab character contamination, below) and #705-#712, umbrella issues
  for outcomes no issue covered. The changelog cites them.
- **Fork-only files** (standing rule, owner, 2026-10-16: may live on our `develop`, removed before any
  PR to Orcpub/orcpub; the rule is in AGENTS.md, "PRs and releases"). Fork-only so far:
  `.coderabbit.yaml` (added on #64, so already on `integration`: reviews PRs into `develop` and
  `integration` once each, not on later pushes, since #71), and `.github/workflows/agent-trailers.yml`
  (added on #77: fails a PR whose commits carry agent trailers or session links). `.github/workflows/branch-shape.yml` (fix/release-cleanup: file count and stray files). Add each new one here.
- **Merge gate and CodeRabbit limits:** the rules are in `AGENTS.md`, "PRs and releases", and the
  mechanics in `docs/GIT_WORKFLOW.md`, "CodeRabbit" (moved 2026-10-23, so agents on code branches see
  them). Measured detail: the Advanced plan refills 10 reviews an hour
  below 50 in its rolling window and 1 an hour at 80+ (1 an hour on 2026-10-21); Greptile's trial is
  out of credits; plain `@coderabbitai review` works only while automatic reviews are paused
  (checked 2026-10-16 on #64); `.coderabbit.yaml` turns automatic reviews off (#73). Source: docs.coderabbit.ai/management/rate-limits.
- **In flight** (checked 2026-10-23; this list goes stale, so before starting anything also check
  `git branch -r` and the open PRs):
  - Open PRs: #35 (`hotfix/locale-safety`, targets `mirror/upstream-develop`).
  - Merged 2026-11-10: #83 `test/rescued-claude-tests` (reference pages moved to
    `views/reference.cljs`, source tags, ghost rows, the stuck spinner, rescued tests).
  - Merged 2026-11-09: #82 `fix/health-banner-contrast` (homebrew Markdown export, banner and
    caret fixes). Merged 2026-10-29: #74 `feature/weapons-table`. Merged 2026-10-28: #65
    `feature/artist-pages`, #70 `feature/registration-in-boot-report`. 28 fully merged branches
    deleted 2026-11-09 ([branch-inventory.md](docs/kb/branch-inventory.md), "Deleted").
  - Merged 2026-10-27: #66 `test/page-load-budget` (self-hosted font, cache-stamped assets, the
    page-load test with a 900 KB bundle ceiling).
  - Merged 2026-10-27: #63 `refactor/pdf-canvas` (the PDF drawing layer split out, A4, embedded
    fonts).
  - Merged 2026-10-26: #76 `fix/lookup-indexes` (indexed lookups, the email lookup key, GET /user
    once per page load; the changelog check now waits for the `ready to merge` label).
  - Merged 2026-10-26: #69 `feature/asi-spreads` (homebrew ability-score increases the player
    places, and save-proficiency grants).
  - Merged 2026-10-26: #75 `feature/email-and-alerts` (email outbox, admin alerts, crash
    evidence, the startup report and email; brings the heavy Docker checks to `integration`).
  - Merged 2026-11-27: #99 `feature/character-rescue` (Data View, the server's version check, #295;
    merge `69edbbc27`). Not on the dev site until a release PR takes `integration` into `develop`.
  - Merged 2026-11-28: #100 `test/browser-toolbox` (place map, census, shared controls; merge `502683084`; steps 7-9 go to a follow-on branch, [plan-browser-toolbox.md](docs/kb/plan-browser-toolbox.md)). Not on the dev site until a release PR.
  - Merged 2026-11-28: #101 `hotfix/image-link-requests` (typed picture links never request our server; merge `7673e2f0d`; upstream issue Orcpub/orcpub #737). Not on the dev site until a release PR takes `integration` into `develop`.
  - Merged 2026-11-29: #102 `fix/pre-release-cleanup` (spell options stop caching, dead memoized helpers and `compute-sorted-items` removed; merge `b8ff3456a`). Not on the dev site until #98 merges.
  - Active, no PR yet:
    `feature/inventory-kits` (the `inventory` namespace and the Kits panel,
    [`plan-inventory-kits.md`](docs/kb/plan-inventory-kits.md)), `feature/srd-pipeline`.
    (`feature/guarded-homebrew` is fully in `integration`; its remote branch was deleted 2026-11-09.)

### The tree

```
integration          hotfixes; mints the Summer Patch tag, then quiet
   └── refactor/main  trunk of the refactor tree (renamed from refactor/content-extensibility,
        │             2026-10-24). Pulls integration in; leaves are cut from it and merge back
        └── feature/grant-rows   built on it; the most active Fall Update branch.
                      Also built on it (merged it in): feature/extras-companions,
                      srd52/develop, feature/fighting-style-authoring

agents/develop       a silo, off to the side, not a leaf of anything. Pulls stable changes
                     in; ships nothing back. Holds the agentic tooling and the docs that
                     carry flow across conversations.
```

**Checked 2026-10-24.** `feature/grant-rows` is 230 commits behind `integration`. **Every refactor leaf belongs on
the `refactor/main` line** (owner, 2026-10-24). Some refactor branches went straight to `integration`
instead, made before the Fall Update became this trunk or without the owner's approval as leaves:
`refactor/garden-harvest` and `refactor/picks-namespace` merged there; `refactor/pdf-canvas` (#63,
with `refactor/card-shape-layer`) and `refactor/garden-inline-styles` still target it. Left as they
are; not a pattern to copy. `refactor/views-extraction` and `refactor/data-extraction`: below.

Releases are tags, not branches, so no branch name says which release it serves.
**Summer Patch** shipped from `integration`: our `develop` 2026-11-05 (#32), upstream 2026-11-07 (#674); not tagged.
**After that tag, everything is Fall Update: the refactor tree.**

`refactor/main` is not a release family — it predates the Summer Patch. Don't rename it after a
release; the next one inherits the branches. `refactor/views-extraction` (dead: it raced a
churning mainline) and `refactor/data-extraction` are both kept for analysis as references for
splitting the monoliths, neither revived (owner, 2026-10-19 and 2026-11-29). Splitting the monoliths now goes one small extraction at a time
(AGENTS.md, "Shrinking the big files").

### Fall Update leaves

**`feature/grant-rows` is the live one** (unmerged; last code commit 2026-10-19) and everything below is
downstream of it. Its KB came over in the 2026-09-13 merge. Start at
[`docs/kb/roadmap.md`](docs/kb/roadmap.md) (labelled 2026-09-25 as `feature/grant-rows`' own
plan), then [`docs/kb/handoff-grant-rows.md`](docs/kb/handoff-grant-rows.md).

- **Companions, summons and Wild Shape** —
  [`docs/kb/plan-companions-and-wild-shape.md`](docs/kb/plan-companions-and-wild-shape.md) and
  [`docs/kb/extras-definitions.md`](docs/kb/extras-definitions.md).
  Researched, unbuilt. Belongs on `feature/grant-rows`, not beside it: the grant vocabulary a
  companion needs is the one being built there. Blocked on: CR is a string on the character and
  a number on the monster; and nothing lets content declare that a feature grants a creature.
  **Edition is not a blocker** — both rulesets ship and mix, so both get built; only the default
  is open.
  **Read before extending it** — written before the merge, so they do not cite:
  [`pool-grant-map.md`](docs/kb/pool-grant-map.md),
  [`authoring-vocabulary.md`](docs/kb/authoring-vocabulary.md),
  [`edition-drift.md`](docs/kb/edition-drift.md),
  [`requirements-registry.md`](docs/kb/requirements-registry.md),
  [`rules-override-layer.md`](docs/kb/rules-override-layer.md).
- **NPC statblock customizer** —
  [`docs/kb/plan-npc-statblock-customizer.md`](docs/kb/plan-npc-statblock-customizer.md).
  DM-facing, not character-facing. Researched, unbuilt. Independent of the Extras leaf but
  shares the copy-on-adopt statblock shape.
- No other leaf planned or started.

### Picks: the hold and the rescue

`src/cljc/orcpub/dnd/e5/picks.cljc` is the shared store-and-rewrite layer for a character's stored
picks. The hold (`fix/hidden-multiclass-skill-pick`: a pick whose gate has closed is held out of the
built character) **merged as #67** on 2026-10-16. The rescue (`feature/character-rescue`: Data View
and its Remove, Undo and Save) is in flight and carries #67's `picks.cljc`.

**Open for the owner:** do the hold and the rescue share one mechanism or two? The rescue agent's
view is two: the hold decides what the built character applies; Data View edits what is stored.

### Done: the picture-link hotfix (merged as #101, `7673e2f0d`, 2026-11-28)

**Owner, 2026-11-27: teed up for right after the toolbox wraps; do not let it slip.** A player was
banned by CrowdSec on the DMV site: they pasted prose into a picture-link field, the app used the
text as an `<img src>` on every keystroke, it resolved to `/pages/dnd/5e/<text>`, and each edit was a
GET answered 404. Still on `integration` `69edbbc27`. Branch: `hotfix/image-link-requests` from
`integration`, **approved by the owner 2026-11-28**: cut it once #100's CodeRabbit review is addressed and
the PR is running its last checks before merging. **Cut 2026-11-28 at `502683084` (#100 merged); worktree
`/home/codeglaze/projects/orcpub-hotfix`; no commits yet.** The browser test can use the toolbox and add
the fields to the place census.
- **Where:** five `<img src>` sites: `character_builder.cljs` picture link (~2163) and faction image
  (~2174); `portrait.cljs` ~1544, ~1597, ~1694.
- **Spec (owner and reviewer, 2026-11-27):**
  - one shared rule in `orcpub.image-url`, used by all five sites;
  - the platform's own parser (browser `URL`, Java `URI`): http or https and a non-empty host; no
    hand-written hostname pattern;
  - invalid text never becomes an image source, and editing a valid link into invalid text clears
    or suppresses the old preview (no stale picture);
  - valid http(s) links keep previewing as they do now;
  - out of scope: a preview delay or debounce, CrowdSec or server changes.
- **Tests (browser):** ordinary prose; partial text before the host (`htt`, `https:/`); malformed
  http(s); valid http(s), still previewing; a valid link edited to prose (assert the old picture is
  no longer shown, not only that no request went out); a saved character whose
  stored link is prose, opened on its sheet. For invalid input, assert **zero requests to our own
  origin** (not only `/pages/`), not just that an error note shows. `https://i.im` while typing is a
  valid address and may request that outside host; that is accepted.
- **Changelog:** a Fixed line, plus an upstream issue if it reached a dev-site build
  ([upstream-issues.md](docs/kb/upstream-issues.md)).

### Someday — when there is a session to spare

- **Merged: #96 `fix/sheet-polish` into `integration` (2026-11-24, `5aaf6a9c9`)**, folded into the
  Long Rest Update; with #97, in release PR #98 to our `develop` and on DMV's pre-merge (Gitea PR #10,
  `d15feb575`). Tester
  reports after #95: the spell attack roll on
  every spell, the Firefox notice wash, edits on a shared character tripping the leave prompt and
  sign-in, the squashed pasted portrait. The spell table's Attack column was folded into Mod. there
  (2026-11-24): the roll button is Mod. on attack spells. Every row keeps its own Source, Ability,
  DC and Mod.: moving them to a line per class was rejected, since a rushed player reads one row.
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
  Trace: [weapon-mastery-plan.md](docs/kb/weapon-mastery-plan.md), "What exists".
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
  ([demo-content-tier.md](docs/kb/demo-content-tier.md), "variant rules"). It shares its
  provenance needs with the DM grants layer below.
- **Roadmap, not imminent: DM grants for players** (owner, 2026-11-26). A section where a player
  records the rules and bonuses their DM granted: an extra feat, "a tortle can wear armour",
  +1 AC for the party. Already proposed as a layer above the content silos, riding `:props`, with
  a ledger of who granted what:
  [rules-override-layer.md](docs/kb/rules-override-layer.md).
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
  line as its warning goes, and the CI ratchet holds the rest ([ci-signal-plan.md](docs/kb/ci-signal-plan.md)).
- **Near-term: rename the JSON library's alias** (owner, 2026-11-21; rides on `perf/srd-spells-static`, 2026-11-25). Five namespaces require
  `[charred.api :as cheshire]` and two `[charred.api :as json]`, so code reads `cheshire/...` while
  running charred, which will confuse. Pick one generic, descriptive alias (`json` is the one already
  in use) and find-and-replace it everywhere; it also makes a later swap away from charred a
  one-line change per file. Not to be done ad hoc: its own commit or branch. The trap it causes:
  [auth-library-assessment.md](docs/kb/auth-library-assessment.md).
- **Near-term question: where the Twitch live check lives** (owner, 2026-11-21). It sits in
  `artist_credit.clj` (#93) to avoid a new file. `oauth.clj` is the name that suggests itself, but it
  is 8 lines of URL helpers left from the removed Google/Facebook sign-in, not an OAuth client.
  Decide whether outside-service calls (Twitch, Turnstile in `security.clj`) get one home.
- **Done: a check for personal data before pushes** (2026-11-19). Our own rules
  (`scripts/personal-data-scan.py`, `.personal-data-allow`) plus gitleaks run in CI on every push
  and PR, and in `pre-push`.
- **Settled: DMV's workflow names** (admin, 2026-11-19). Detail lives in DMV's own `docs/ops/`.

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
    static data is in [`srd-2024-roadmap.md`](docs/kb/srd-2024-roadmap.md); magic items and classes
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
  keeps what the scaled packs do on purpose: [plan-homebrew-generator.md](docs/kb/plan-homebrew-generator.md).
- **The Orcacle searches homebrew too** (owner, 2026-11-10). Today it searches only the SRD
  (`search-results`, `events.cljs` ~4142), so the "omni search" misses everything a player
  imported. Design: search the same lists the reference pages show (SRD plus enabled homebrew),
  not a second index; key results by each entry's own `:key`, never its name. Reference only:
  `claude/app-speed-fix-K8HwV` (deleted, tip `e8613ad66`) built an index for this, but covered 9
  types and merged by name ([branch-inventory.md](docs/kb/branch-inventory.md)).
- **Copy a built-in item into the custom item builder** (owner, 2026-11-10: set aside; its own
  branch when picked up). The builder takes plain fields (name, type, rarity, description,
  attunement, AC and attack bonuses) as they are, but 56 built-in items hold their rules effects
  as function calls (Cloak of Protection: `::modifiers (map #(mod5e/saving-throw-bonus % 1) ...)`,
  `magic_items.cljc`), which `to-internal-modifiers` cannot read back, and magic weapons and armour
  are generated variants (`expand-weapon`, `expand-armor`). The full copy needs effects as data
  both the game and the builder read. Start from `::mi/edit-custom-item` (`events.cljs`); drop
  `:db/id` and `::mi/owner`.

### Deferred to the refactor — known, not yet owned

- **Multi-tab character contamination** (#704) —
  [`docs/kb/multi-tab-character-contamination.md`](docs/kb/multi-tab-character-contamination.md).
  **The character builder's half landed in #64:** one draft per character
  (`src/cljs/orcpub/dnd/e5/character_drafts.cljs`, [`plan-character-drafts.md`](docs/kb/plan-character-drafts.md)).
  The other builders (homebrew forms, encounter, combat) still share one slot per kind.
  `::char5e/notes` carries `:db/noHistory`, so what an overwrite replaces is unrecoverable. The rest
  of the fix is a storage-shape change: do it in `refactor/` when the storage shape is already
  being moved, not as a hotfix. Pinning
  tests sit on `claude/fix-character-notes-merge-4YNzf` (`702fffc7`, unmerged).

## Active sequence — do these in order

*Set 2026-09-13; statuses checked 2026-10-23. Each step names its own blocker.*

1. **Land the #669 stale-filtered-list fix.** Done 2026-09-13 (`3bd77862`). Plan and proof:
   [`plan-669-merge-verification.md`](docs/kb/plan-669-merge-verification.md).
2. **Vet the roadmap that lives here.** Half done: on 2026-09-25 `roadmap.md` was labelled as
   `feature/grant-rows`' own plan. Still open: does this branch grow a roadmap that spans the tree?
   Its status claims are commit-anchored and therefore checkable, which is what makes vetting worth
   doing rather than guessing.
3. **Finish `fix/custom-item-classification`.** Not started: still unmerged, untouched since
   2026-08-30, and further behind `integration` every day. Its own last commit: *"Paused for a
   security branch, so the reasoning is written down rather than carried in someone's head"*. What is
   left: bulk review of unclassified items, designed, not built
   (`docs/issues/bulk-review-of-unclassified-items.md` on that branch); the feature is absent from
   `integration`. **Merge `integration` into it before anything else.** `integration` has since renamed its
   suite (`run.sh` is the entry point now), so after that merge rename the branch's own
   `scripts/e2e/run.js` to match. Then lift its `login()` helper into the shared
   `scripts/e2e/lib.js` ([`e2e-logged-in-sessions.md`](docs/kb/e2e-logged-in-sessions.md)). Full
   table: the 2026-10-23 snapshot.
4. **Then comb branches.** Resumed 2026-10-06: [branch-inventory.md](docs/kb/branch-inventory.md),
   with the deletion log. Re-run it before trusting a row. Earlier findings:
   [`claude-branch-triage.md`](docs/kb/claude-branch-triage.md),
   [`unsaved-knowledge-on-prunable-branches.md`](docs/kb/unsaved-knowledge-on-prunable-branches.md),
   [`rescued/`](docs/kb/rescued/README.md). Deletion is the owner's call, branch by branch.

## Agent tooling

Everything this branch exists to hold. **The hooks arm themselves at session start**
(the SessionStart hook, `.claude/hooks/session-start.sh`, runs `agent-setup.sh --session`); `agent-setup.sh --check` says whether they are armed and current.
One installer, one versioned set: [`docs/kb/agent-hooks.md`](docs/kb/agent-hooks.md).

| Piece | What it does |
| --- | --- |
| `START-HERE.md` | Entry point. Prompt a new session with *"read START-HERE.md on agents/develop and follow it"* |
| `scripts/agent-setup.sh` | Pulls this branch's tooling into any code branch's working tree (gitignored there, so it cannot reach a PR), generates its `CLAUDE.md` (AGENTS.md, this file and the branch handoff inlined), arms the hooks, prints where the KB is. `--check` verifies only |
| `branches/` | One handoff per code branch (`branches/<branch>.md`), from `TEMPLATE.md`; rules in `branches/README.md` |
| `scripts/clj-grep.py` | Greps Clojure with `#_` discards separated from live code. `classes.cljc` has 160 discarded `:name "` hits against 346 live — plain grep reports both as real. Also on `integration` |
| `scripts/check-docs.sh` | Dangling links, orphaned KB docs, the develop superset. Runs from `pre-commit` |
| `.githooks/commit-msg` | Strips agent attribution trailers (`Co-Authored-By: Claude`, `Claude-Session:`) |
| `.githooks/pre-commit` | Blocks `CLAUDE.md`, `AGENTS.md`, `BRANCH.md` or `.claude/` on a code branch; blocks a commit that adds a function without a docstring; warns on history wording; runs `check-docs.sh` here |
| `.githooks/pre-push` | Blocks an un-folded branch changelog onto integration, develop or main; prints the heavy-Docker heads-up when a push changes deployment files |
| `.claude/hooks/kb-doc-reminder.sh` | On push: code changed, no docs? Nudge. Register in `.claude/settings.json` |
| `.claude/hooks/kb-audit-reminder.sh` | Same nudge at Stop. Register under `Stop` |
| `docs/kb/README.md` | The index. An unlinked KB doc is invisible; `check-docs` fails the commit |

## Rules for work on agents/develop itself

These apply when working on this branch, not on a code branch.

- Findings go in `docs/kb/`, linked from its README.
- **Before planning Fall Update work here, bring `feature/grant-rows`' KB into agents/develop.** It is
  where the content track's decisions live, and it moves daily. Since 2026-10-24 that branch (and
  the others cut from it) no longer tracks the agent files, so a plain merge deletes them here.
  Merge with `git merge --no-commit --no-ff origin/feature/grant-rows`, then
  `git restore --source=HEAD --staged --worktree -- CLAUDE.md AGENTS.md BRANCH.md .claude .gitignore`,
  check `git status` shows none of them, and commit.
- When merging integration into agents/develop, keep the `.gitignore` exception for `.claude/`.

## Related

- [`docs/kb/documentation-discipline.md`](docs/kb/documentation-discipline.md) — what earns a doc, reversals, verification
- [`docs/DOC-CONVENTIONS.md`](docs/DOC-CONVENTIONS.md) — three-tier structure, KB conventions
- [`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md) · [`SETUP.md`](SETUP.md) · [`CODEBASE.md`](CODEBASE.md)
