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
- Verified at `d25ac63a0`: cljs 1062 passed; lint 48 known, 0 new. The full `lein test` on that
  commit is in the handoff prompt's first step.
- Next: plan step 4, a browser test (below), then the PR. No PR until step 4 passes.

## Owner decisions

- 2026-11-29: the lean, non-destructive design; no backfill, no aliases, no rollback handling.
- 2026-11-30: step 4 in a fresh chat; no PR until it passes; independent code review before merge.

## Step 4 acceptance

- Signed in, save a custom weapon to the account, equip it on a saved character.
- Rename the item twice in the item builder, saving each time; reload the sheet.
- The weapon is still equipped, under its new name, with its attack and damage bonuses applied.
- Fail-first: with `src/cljc/orcpub/dnd/e5/magic_items.cljc` and `src/clj/orcpub/routes.clj`
  restored to `f90868657` (one break), the test fails on the "still equipped" check.

## Gotchas for the next agent

- A fresh worktree has no playwright: `cd scripts/e2e && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install`.
  The cljs harness then needs `NODE_PATH=$PWD/scripts/e2e/node_modules`.
- A new "Longsword" mints "Longsword 4": the built-in +1 to +3 weapons hold `:longsword-1` to `-3`.
- The lock is per process (`with-owner-lock` GOTCHA); fine while the app runs one server.
- A What's New backdrop in a failure's call log means overlay suppression missed
  ([e2e-runner.md](../../docs/kb/e2e-runner.md), "Two playwright copies").
