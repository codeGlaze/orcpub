# fix/item-stable-identity

**Purpose:** renaming a custom magic item saved to an account no longer drops it from the
characters that have it. **Base:** `integration` (merged in at `f90868657`, through #102).
**PR into:** `integration`. **KB:** [plan-item-stable-identity.md](../../docs/kb/plan-item-stable-identity.md).

## State (updated 2026-11-30)

- Done, pushed at `d25ac63a0`: plan steps 0-3.
  - `::mi5e/identity-name` attribute; `add-key`, `expand-weapon`, `expand-armor` read it.
  - Server freeze, mint and lock in `src/clj/orcpub/routes/items.clj`; `save-item` wires them in.
  - `whitelist-shared` keeps only a well-formed identity name.
  - Minting stops after 1000 names, then refuses the save.
  - JVM tests, with fail-first breaks recorded in the tests commit's message.
  - Also carries four browser-test fixes from the DMV pre-merge (`21c147f09`).
- Verified at `d25ac63a0`: `lein test` 1725 tests, 0 failures; cljs 1062 passed; lint 48 known,
  0 new.
- Done, pushed at `d945fd84a`: plan step 4, `test/browser/item_rename_keeps_equipped_e2e.js`
  (run: `./scripts/e2e/run.sh test/browser/item_rename_keeps_equipped_e2e.js`, dev bundle, ~60 s).
  5/5 green; with `magic_items.cljc` and `routes.clj` at `f90868657` only "still equipped" fails
  (both outputs in the commit message). Full `lein test` at `d25ac63a0`: 1725 tests, 0 failures.

## Owner decisions

- 2026-11-29: the lean, non-destructive design; no backfill, no aliases, no rollback handling.
- 2026-11-30: step 4 in a fresh chat; no PR until it passes; independent code review before merge.

## Step 4 acceptance

- Signed in, save a custom weapon to the account, equip it on a saved character.
- Rename the item twice in the item builder, saving each time; reload the sheet.
- The weapon is still equipped, under its new name, with its attack and damage bonuses applied.
- Fail-first: with `src/cljc/orcpub/dnd/e5/magic_items.cljc` and `src/clj/orcpub/routes.clj`
  restored to `f90868657` (one break), the test fails on the "still equipped" check.

## Outside review of d945fd84a (2026-11-30): fixes pushed at `5132bc081`

- Item names capped at the `:text` field limit (255) in the Item Name field and `save-item`
  (`items/name-refused?`); a stored longer name saves unchanged or shortened, keeping it as identity.
- Share check: identity names up to a fixed 1024 characters ride along; an item over that is left
  out whole and named in the shared-content banner's left-out line.
- `item-keys` realises keys inside its `try` (defensive; its test's break narrows the catch).
- Step 4 test edits by id, checks the stored pick, no guarded checks; the shared-character suite
  renames the seeded item and checks every viewer.
- Kept as is: running out of mint names stays a generic error (it means a bug).
- Verified once: `lein test` 1727/0 (after a docstring trim, rerun narrowly), cljs 1063 passed,
  full lint 0 errors / 48 known warnings, both browser suites green; fail and pass outputs in the
  test commits.
- `::mi5e/name` has no history (`schema.clj`), so old names were never recoverable.
- Second outside review: the name check ran before the per-owner lock, so a stale tab could restore
  a long name another tab had shortened. Fixed at `e5b702e26` (check under the lock), test
  `27b5fa298`; full `lein test` 1728/0.
- PR #103 open (2026-11-30). Footer columns ride on it (owner: minor work stays on the open branch).
- CodeRabbit review 1 (at `27a1088ae`): the test-list race fixed in `1076e9a23`. Open for the owner:
  `docs/DOCKER.md` says orcpub can run several replicas, and `with-owner-lock` is per process, so
  minting and the name check are not atomic across replicas. Options: a unique owner+identity-name
  tuple with a retry, plus a CAS on the stored name; or document a single replica. Legacy same-named
  items would collide under a unique tuple when they freeze, so that path needs a rule.
- Owner: add the database guard. Done at `33796d9f8` (per-owner counter CAS, retry, 409), tests
  `6bf29f5c5`; the file input's button styled as `.form-button` in every theme (`02a9976e2`).
  Verified: `lein test` 1729/0, full lint 0 errors, both renamed-item suites green.
- CodeRabbit review 2 on `02a9976e2`: no actionable comments (2026-11-30 20:31).
- Unstyled controls fixed at `9ac79fba9` (owner: on this branch): homebrew editors' bare buttons
  take `.form-button.p-5` / `.link-button`, their rows `.gap-10`; `comps/selection` is a
  `.builder-option-dropdown.w-auto`; the portrait's Keep colours checkbox is themed; `html` declares
  `color-scheme` per theme. The audit was wrong about the inventory stepper and the portrait's
  pickers, sliders and dropdown (already styled). Review 3 requested on `9ac79fba9`.
- CodeRabbit review 3 on `9ac79fba9` (2026-12-01), two actionable:
  - share check kept an identity name equal to its own `::absent` marker: fixed `fb2e0d0ac`
    (`contains?`), test `8ebd76cda`; `lein test` 1729/0, cljs 1063 passed, lint 0.
  - allow shortening a long name to another over-limit name: kept as is (no new over-limit
    name is stored); PR text clarified to "shortened to within the limit"; answered on thread.
- Spinners (owner, 2026-12-01): kept; the dead rule removed in `1d19368e0` (unpushed at writing).
- PDF Options redesign (owner, 2026-12-01: in this PR). Reviewer's design A (fixed LTR columns,
  footer reason line, radial wash) mocked up v1.0.0: artifact `HhtnuqZNm18YjzvitprTh1`, script
  `scripts/design/pdf-options-mockups.js` (builds the caster at 1280px: export-character-pdf.js's
  `openBuilderTab` skips tabs right of x=650). v2.0.0 (reviewer round 2, 200 checks): layout
  plus phone changes (Other PDFs ends the body on phones, groups 16px apart) reviewer-approved;
  amber washes dropped for neutral flat/gradient/grain/both; three DMV membership-card approaches
  (card is DMV's repo, kept apart from this PR). Open for the owner: background, card. The script's
  theme switch dispatched a bare keyword until v2, so v1's "light" shots were dark.
  Not built; needs a CodeRabbit review once in.
- Owner on v2.0.0 (2026-12-01), more critiques still to come: the reviewer is weak on design; desktop
  A does not use the space well (~300px empty each side at 1857, short Character Sheet column).
  Proposed, unanswered: a sheet-style tile picker (real miniatures, from card 3) replacing the
  dropdown, DMV's locked tiles carrying the Patreon CTA. Cards: likes parts of all three; card 2
  pops in light; the preview tiles are strong. Backgrounds: textures "not working" = they don't
  actually render while agents report them done; diagnose on the rendered page, don't drop the idea.
  Review page is unfriendly for comparing on a phone: proposed a one-shot comparison view with a
  sticky variant/width switcher in the shared template. Card 1's pills lost their space (fixed in
  the script, shots predate it).
- Mockup v3.0.0 (2026-12-01, same artifact; script `b8e87d947`+ on agents/develop, 135 checks):
  - Owner, this round: card 2's style with card 3's icon, previews popping out on hover; the button
    says "Join on Patreon" (decided; "Come see what's inside" rejected twice). Shown: card 4.
  - Textures: v2's grain did render, but faintly (pixel spread ~2 of 255); full-width shots shrunk to
    a phone hid it. Now ~10, and the page shows 1:1 crops. Gradient drop ~10 (dark), ~12 (light).
  - Desktop: from 1500px, four columns (Spellbook and File name a column each): side gap 329 to
    109px at 1857, column spread 538 to 285. Below 1500 unchanged.
  - Open for the owner: four columns, background, card 4. Still unanswered from v2: the tile picker
    and the phone comparison view (not mocked).
  - Owner on v3 (2026-12-01): the grain is distracting (out: the background is flat or gradient).
    The preview pattern below is "peek and pop" (owner's name for it).
    Card previews: the thumbnails stick out of the card like toast from a toaster (tops always
    showing above the style strip), and a click or tap shows a slightly larger zoom. Not mocked yet.
  - Owner (2026-12-01): four columns on wide desktops, "as many as logical if there's space":
    decided at 1500px+. Background undecided: flat or gradient, asked for a grey watermark like card
    2's dragon.
  - Mockup v4.0.0 (same artifact): card 5, peek and pop (sheet tops peek above the strip, click or
    tap pops a 230px sheet, a second click closes), checks pass at 1857 to 344. The watermark (a
    grey FA5 d20, `MARK` in the script) did not render: `"\f6cf"` in a JS template is a form feed.
    Escaped since, NOT re-run; its gradient check needed a higher bar (the gradient alone spans 5).
    **Re-run 2026-12-02 (v4.1):** 108 checks, 0 failed; the watermark renders everywhere (luminance
    range 9 and 12.3 dark, 11.9 and 16 light, 12.9 on a phone). 19 shots in
    `/home/codeglaze/design-shots/pdfopt-v4.1/shots` (log `run.log` beside them). **Next:** build the
    review page (backgrounds flat / gradient / mark / gradient+mark in both themes, card 5 with
    hover and pop), republish artifact `HhtnuqZNm18YjzvitprTh1`. **Published 2026-12-02 as
    v4.1.0** (version `1796228708-b402`; v4.0 behind a tab; builder `rev41/build.py` in that session's
    scratchpad). Waiting for the owner's pick: background 1-4 and card 5.
    **v4.2.0 published 2026-12-03** (version `1796274855-c0d5`): owner supplied DMV seal SVGs and
    picked two for the faded watermark in place of the FA d20: A (`dmv-seal-solid-slate-panels.svg`)
    and C (`dmv-seal-solid-panels-and-ring.svg`). Drawn as-is (their own 6.5% opacity), 420px lower
    right; light theme darkens it with `filter:brightness(.35)` (the art is pale, made for slate).
    `MARK_SVG=<file>` in `pdf-options-mockups.js` selects it. 108/0 per logo. Files, shots and the
    page builders (`build.py`, `build42.py`, `check.js`): `/home/codeglaze/design-shots/pdfopt-v4.2/`.
    The seal is DMV branding: if picked, it ships from DMV's repo, like the card. Waiting for the
    owner: logo A or C, flat or gradient, card 5.
    **Owner on v4.2 (2026-12-03): "these look great".**
    - Both seals stay: A (slate panels) for everyone; C (with the gold ring) swaps in when a
      signed-in user is a patron, as a visible perk.
    - The card is collapsible: collapsed it is only the header and the "Join on Patreon" button, so
      it does not nag. Owner open to a better industry pattern. Proposed for the next mockup:
      first view expanded, collapsed after that by default; a chevron expands it; the choice is
      remembered; patrons never see the card (they get the gold ring instead).
    - Next mockup round (v4.3): A vs C by patron state, the collapsed and expanded card. Background
      flat vs gradient still unanswered.
    **v4.3.0 published 2026-12-03** (version `1796282835-ac82`, v4.2 to v4.0 behind tabs): seal A for
    everyone with card 6 (card 5 behind a disclosure header: closed is one 62px row, heading, chevron
    and "Join on Patreon"; under 380px the button drops under the heading; open is 223px); patrons get
    seal C and no card. 224 checks, 1 failed on purpose-found trouble: **C's gold ring reads grey** at
    the seal's 6.5% (red minus blue +7 dark, +2 light over A; the light filter mutes it further). Shown
    beside it: C+ (`seal-C-plus-ring18.svg`, a mockup copy, panels 6.5%, ring 18%: +19 dark, +6 light).
    Run, shots, builder `build43.py`, `check.js`: `/home/codeglaze/design-shots/pdfopt-v4.3/`
    (`MARK_SVG_A`, `MARK_SVG_C`, `MARK_SVG_C2` select the seals).
    **Owner on v4.3 (2026-12-03), decided:** the closing card as shown (open on the first visit,
    closed after, heading toggles, remembered); seal C as drawn for patrons, **C+ rejected, never use
    it**; gradient background (flat is only the fallback, being the default).
    **Built 2026-12-03, pushed** (`469969de2` code, `7191f1c81` fork contract and docs, `a15040f39`
    test, then the changelog line): fixed columns (`.pdf-col`; `.pdf-col-final` dissolves at 1500px+
    with `.has-spellbook`), footer reason line (`.pdf-status`), Other PDFs (`other-pdfs`,
    `.pdf-other-foot` / `.pdf-other-body`), "Choose a sheet style", gradient, fork hook
    `integrations/pdf-sheet-mark` (nil by default); `spellbook-group` is its own defn now. Test
    `test/browser/pdf_options_layout_e2e.js` 21/21, failing under both breaks (styles back: 12 fail;
    view and hook back: 10); its watermark check was weak once (an unsized SVG filled the panel) and
    was tightened. Verified once: `lein test` 1729, its 2 failures from this change (a 5-line comment;
    the hook missing from `fork_contract_test` `contract`) fixed and rerun narrowly; cljs 1063 passed;
    lint of changed files clean; `spell_layout_pdf_e2e` 34 and `portrait_pdf_export_e2e` 11 pass.
    PR #103 body updated (`gh pr edit` fails on Projects classic: PATCH with `gh api`). CodeRabbit
    review 4 requested 2026-12-03.
    Review 4 answered (`818ebb41a`, footer `7e4f64b38`). Outside review (ChatGPT, 2026-12-03): item
    save refusals now say why, name exhaustion is a 409 (`c076d8a98`, test `98addf1f8`).
    **The shared half of DMV's branding is on this branch** (owner, 2026-12-03: "it's suppose to be
    part of this branch and PR"; it had been parked as DMV-repo work without asking him):
    `pdf-options-slot` may return a map, drawn by `views/disclosure_card.cljs` (card 6: open the
    first showing, closed after, toggle remembered in localStorage `orcpub:card-open:<id>`); the light
    theme darkens `.pdf-sheet-mark` (`cf76d52ad`, test `4f9aa5621`, browser 32/32, `lein test` 1730/0,
    cljs 1064). CodeRabbit review 5 requested on `4f9aa5621`. Locale CI jobs: ignore for now (owner,
    2026-12-03); the tr_TR fail at `98addf1f8` was a Clojars download stall.
    Review 5 on `4f9aa5621` (2026-12-03): one finding, card previews had no keyboard focus ring;
    fixed `adbe75121`, test `88592b3d5` (browser 33/33, fails 32/33 with the style back), `lein test`
    1730/0; answered on its thread, no new review needed (the push only fixes the finding).
    **Merged 2026-12-03** (owner: "if it's ready, do the merge then the premerge"): folded into the
    Long Rest Update (`1210eb90e`, a semicolon bullet split in `c47b77a5d`), merged as `858aa5c61`
    (es_ES locale job cancelled on a Clojars stall; locale jobs ignored per owner).
    **DMV pre-merge done, pushed to Gitea at `6dce9766b`:** DMV's hooks, art and tests; notes in
    `docs/ops/dmv-premerge.md` there, "2026-12-03 update". Gitea PR #10's description lists #103
    (edited through the API, 2026-12-03). This branch is finished. Release order: #103 into `integration`, #98 into `develop`, then the
    Gitea pre-merge, where DMV's `fork/integrations.cljs` gets seal A for everyone and C for
    `patron-tier?` (`pdf-sheet-mark`; SVGs in `~/design-shots/pdfopt-v4.3/`) and the card map for
    non-patrons (`pdf-options-slot`), tested there with a faked patron before any Gitea push.
  - **Done 2026-12-02 (`2de89c278`):** skill `screenshots`, `.claude/hooks/image-read-guard.sh`, `scripts/design/look-thumb.js`.
  - **Before the re-run (owner, 2026-12-01): build a screenshots skill and an image-Read hook**
    (`.claude/` push to agents/develop approved). Why: the v2 to v4 rounds read shots back into the
    chat, 740 KB of a 3.5 MB transcript (AGENTS.md Token habits). Skill: start from
    `mastery-mockups.js` and the toolbox; measure for agent checks (`bgStats`, `peekCheck`,
    `popCheck`), screenshots for the owner's review only; one review page per area; runs in a
    subagent with a tool-call limit and a log file; the traps in memory `mockup-review-pages`.
    Reviewer's conditions (ChatGPT, pulled with `scripts/fetch-share.js`): the hook
    targets screenshot and mockup image reads only, has an explicit bypass for a deliberate look
    (a design can only be judged by eye), does not fire on the skill's own reads, stays cheap on
    ordinary calls, and is tested both firing and not firing before the push.
  - v4 page builder: `build-review4.py` + `summary4.html` in the session scratchpad (shots in shots/).
  - v3 inputs (sheet thumbs, page builder `build-review3.py`, summary) live in a session scratchpad:
    render thumbs again with `pdf-options/render-sheet-thumbs.clj` if it is gone.
- The step 4 test seeds its character through `from-strict` + `open-character` + `:save-character`
  and finds the item's key by expanding the saved builder item, so a rerun on the same server
  (which mints "Stormvein Edge 2") still passes.

- A fresh worktree has no playwright: `cd scripts/e2e && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`.
  The cljs harness then needs `NODE_PATH=$PWD/scripts/e2e/node_modules`.
- A new "Longsword" mints "Longsword 4": the built-in +1 to +3 weapons hold `:longsword-1` to `-3`.
- The lock is per process (`with-owner-lock` GOTCHA); fine while the app runs one server.
- A What's New backdrop in a failure's call log means overlay suppression missed
  ([e2e-runner.md](../../docs/kb/e2e-runner.md), "Two playwright copies").
