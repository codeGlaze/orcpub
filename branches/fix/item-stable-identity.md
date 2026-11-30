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
- Next: the owner reviews step 4, then the PR (owner's go), then an independent code review.

## Owner decisions

- 2026-11-29: the lean, non-destructive design; no backfill, no aliases, no rollback handling.
- 2026-11-30: step 4 in a fresh chat; no PR until it passes; independent code review before merge.

## Step 4 acceptance

- Signed in, save a custom weapon to the account, equip it on a saved character.
- Rename the item twice in the item builder, saving each time; reload the sheet.
- The weapon is still equipped, under its new name, with its attack and damage bonuses applied.
- Fail-first: with `src/cljc/orcpub/dnd/e5/magic_items.cljc` and `src/clj/orcpub/routes.clj`
  restored to `f90868657` (one break), the test fails on the "still equipped" check.

## Outside review of d945fd84a (2026-11-30), waiting on the owner's go

- Held: the share check's 256 cap (`share_bundle.cljc`) can drop a valid identity name. Item
  names were never length-capped (no `maxLength` on Item Name, no server check), so legacy
  names of any length exist and get frozen as they are.
- Proposed fix 1: the `:text` field limit on display names in the builder and `save-item` (an
  existing long name may be saved unchanged or shortened); minted identity names within limit
  plus suffix; frozen names kept exactly; the share check gets a fixed cap independent of `.env`,
  and an over-cap item is dropped whole with a viewer notice (the `:dropped` count reaches no UI
  today).
- Proposed fix 2: the step 4 test edits by `:db/id` and checks the stored pick. Fix 4: realise
  `item-keys` inside its `try` (works today; defensive). Plus a renamed item in
  `scripts/e2e/shared-character-shows-its-items.js`.
- Dropped: a 400 for `:item-name-exhausted`; reaching 1000 candidates means a bug.
- `::mi5e/name` has no history (`schema.clj`), so old names were never recoverable.

## Gotchas for the next agent

- The step 4 test seeds its character through `from-strict` + `open-character` + `:save-character`
  and finds the item's key by expanding the saved builder item, so a rerun on the same server
  (which mints "Stormvein Edge 2") still passes.

- A fresh worktree has no playwright: `cd scripts/e2e && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`.
  The cljs harness then needs `NODE_PATH=$PWD/scripts/e2e/node_modules`.
- A new "Longsword" mints "Longsword 4": the built-in +1 to +3 weapons hold `:longsword-1` to `-3`.
- The lock is per process (`with-owner-lock` GOTCHA); fine while the app runs one server.
- A What's New backdrop in a failure's call log means overlay suppression missed
  ([e2e-runner.md](../../docs/kb/e2e-runner.md), "Two playwright copies").
