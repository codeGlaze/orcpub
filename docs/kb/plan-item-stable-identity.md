# Plan: stable identity for account-saved custom items (v2.0.0, 2026-11-29; major.minor.revision)

**Status: the owner said yes to this lean direction (2026-11-29). Steps 0-4 built and pushed on
`fix/item-stable-identity` (2026-11-30, step 4 at `d945fd84a`:
`test/browser/item_rename_keeps_equipped_e2e.js`); the PR waits for the owner's review.** Minting
tries at most 1000 names, then refuses the save: with keys that ignore the identity name every
candidate clashes, and an unbounded loop hung the server thread in a fail-first break. Build on
`fix/item-stable-identity` after the release PR #98 merges, merging the latest `integration` in
first. v2 replaces v1's heavy design (UUID keys, alias tuples, a backfill job) with the project's
usual pattern: non-destructive, the item carries its own record, the app heals lazily. Reviewed
twice by outside models ([second-opinion-briefs.md](second-opinion-briefs.md)); their claims were
checked at `7673e2f0d`.

## The bug

The first write-up (2026-08-26, moved off the code branch 2026-11-30): [item-stable-identity.md](../issues/item-stable-identity.md).

A custom magic item saved to an account (Datomic, one entity per item, `::mi5e/owner`) has no stored
key: `add-key`, `expand-weapon` and `expand-armor` (`magic_items.cljc`) work it out from the current
name on every load. A character stores that key when it picks the item, so a rename drops the item
from every character that has it, silently. Renaming it back restores it. Built-in SRD items are
never renamed and are out of scope. Library homebrew already keeps its key
([character-heals.md](character-heals.md), "Not covered").

## Design

1. **One new attribute:** `::mi5e/identity-name`, a string with history (`string-prop`, not the
   `-no-history` helper `::mi5e/name` uses). It is the name the item's keys are worked out from.
   The app transacts the schema at every start (`datomic.clj`, `schema/all-schemas`), so no
   manual server step.
2. **Keys come from the identity name:** `add-key`, `expand-weapon` and `expand-armor` use
   `::mi5e/identity-name` when present and the display name otherwise. The key algorithm itself is
   unchanged, so every key, single-variant and multi-variant, is exactly today's key until a
   rename. Display names still come from `::mi5e/name`.
3. **Freeze on first save:** when the server saves an item that has no identity name, it stores the
   name **as stored before this save** (so a rename in that same save keeps the old keys), in the
   same transaction as the edit, guarded by `[:db/cas id ::mi5e/identity-name nil <name>]` so two
   tabs freezing the same item cannot disagree.
4. **New items are minted around taken keys:** for a new item the server expands the candidate
   (its name, then "<name> 2", "<name> 3"...) and takes the first whose expanded keys clash with no
   key already offered: every expanded key of the account's items (frozen or not) and the
   built-in item keys. A player who renamed "Bastard Sword" to "Bastard Blade" and makes a new
   "Bastard Sword" gets identity name "Bastard Sword 2", key `:bastard-sword-2`. The player still
   sees "Bastard Sword".
5. **Concurrent saves, on any server:** every item save transacts a compare-and-set that bumps a
   per-owner counter (`:orcpub.item-saves/count` on an entity keyed by the unique
   `:orcpub.item-saves/owner`). A save that read before another save for the same owner committed
   fails as a whole and retries from a fresh read (name check and mint run again), up to
   `items/max-save-attempts`, then answers 409. **Reversal (2026-11-30):** v2 said the server runs
   as one process and used an in-process per-owner lock; `docs/DOCKER.md` says orcpub can run as
   several replicas on one transactor, and CodeRabbit's review of #103 caught it. The lock is gone.
6. **Server-controlled:** `save-item` drops any identity name a client sends; the item builder
   never shows or sends it. The save response already replaces the cached item
   (`:item-save-success`), so the client picks up the frozen name with no extra code.
7. **Sharing:** shared items expand through the same functions, so they carry their frozen keys.
   `whitelist-shared` (`share_bundle.cljc`) accepts `::mi5e/identity-name` as a letter-leading
   string of up to a fixed 1024 characters, not the configurable field limit: a frozen name is
   whatever the item was called at its first save, which nothing bounded, and must stay valid if
   the limit is lowered. An item over the cap is left out whole and named in the banner.
8. **Name limit:** new and changed item names are capped at the `:text` field limit in the builder
   and in `save-item`; a stored longer name may be saved unchanged.

No backfill, no aliases, no `:former-keys` for account items, no character changes, no change to
the heal.

## Known and left alone (each is today's behaviour, not made worse)

- Two same-named items saved before the fix share a key; which one wins is not fixed, because
  `item-list` returns an unordered query result.
- A custom item named like a built-in item is shadowed in the weapon lookup.
- A weapon item whose set of matching base weapons changes gets new variant keys.
- A deleted item's key can be reused by a new item, capturing an orphaned pick.
- Nothing here is destructive, so no rollback handling is planned.

## Build order

0. **Pin today's keys first:** a JVM test that expands a plain item, a single-variant weapon, a
   multi-variant weapon and a multi-variant armour item and records their exact keys, to be
   unchanged after every step.
1. Schema attribute; the three key functions read it.
2. `save-item`: drop client values, freeze with CAS, mint new items around expanded and built-in
   keys under the per-owner lock.
3. `whitelist-shared`.
4. A browser check: equip a custom weapon, rename it twice, reload; the sheet still shows it.

## Acceptance

Each test is seen to fail before its code lands (AGENTS.md, "Tests").

- Step 0's keys are exactly unchanged, single- and multi-variant.
- Renaming an equipped item repeatedly keeps it on the character with its bonuses.
- Freezing and the rename are one transaction: the frozen name is the pre-rename name.
- A new same-named item gets a distinct key that clashes with no expanded account or built-in key,
  including the `:flame-blade-longsword` case (an item named "Flame Blade Longsword" beside a
  multi-variant "Flame Blade").
- Two simultaneous creates of the same name get different keys; two simultaneous first saves of
  one item leave one identity name.
- A client-sent identity name is ignored.
- Shared payloads still carry no `:db/id` or owner; built-in keys unchanged.
