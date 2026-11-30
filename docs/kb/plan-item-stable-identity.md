# Plan: stable identity for account-saved custom items (v1.0.0, 2026-11-29; major.minor.revision)

**Status: for the owner's review; nothing is built.** The owner said yes (2026-11-29) to building
the fix on `fix/item-stable-identity` after the release PR #98 merges, merging the latest
`integration` in first, with this plan reviewed before any build. Independently reviewable: it
changes stored data and what an item's identity means.

**The bug:** a custom magic item saved to an account has a key rebuilt from its name on every load
(`magic_items.cljc` `add-key`, `expand-weapon`, `expand-armor`), so a rename drops it from every
character that picked it. Also: a weapon or armour item whose set of matching base items grows from
one to several changes its variant keys with no rename; two same-named items in one account share a
key; a custom item named like a built-in one is shadowed in the weapon lookup
(`compute-all-weapons-map` lists built-in items last, and `map-by-key` is `zipmap`, last wins).
Library homebrew is not affected ([character-heals.md](character-heals.md), "Not covered").

How the design was reached: the write-up `docs/issues/item-stable-identity.md` on the branch, an
outside review checked at `7673e2f0d` ([second-opinion-briefs.md](second-opinion-briefs.md)), and a
second analysis that set the acceptance conditions below. Trims taken from the review: delete the
uncalled `compute-sorted-items` (done on `fix/pre-release-cleanup`), tuples instead of component
entities, and today's collision precedence kept.

## Design

- **A permanent key per account item:** `::mi5e/key`, keyword, cardinality one, `:db.unique/value`,
  minted by the server as `:item-<uuid>` the first time the item is saved. Never derived from the
  name, never changed afterwards.
- **Variant keys from the permanent key:** a weapon or armour variant is `:item-<uuid>--<base key>`
  (`--longsword`), however many base items match. Other items use the permanent key as it is.
- **Old keys kept as data:** `::mi5e/legacy-keys`, cardinality many, a tuple of two keywords
  `[old variant key, new variant key]`: the exact keys the item offered before the fix, computed
  from the stored item with today's algorithm. New items have none.
- **Characters follow through the existing heal,** not new resolution code: legacy keys are fed to
  `content_reconciliation.cljs` as former keys of the matching variant, so a pick of an old key is
  rewritten in memory to the new key at the three heal sites, and stored on the character's next
  save. The heal already refuses when the old key is still offered, so a built-in item of the same
  name keeps winning, as today.
- **Today's precedence for same-named custom items:** before the indexes are built, each legacy key
  is given only to the item that wins it today (the last one in expansion order; shared items are
  appended last and so win on a shared sheet, `::mi5e/expanded-custom-items`). The heal then sees
  one claimant. No ambiguity notice: a separate improvement.
- **Server-controlled identity:** `save-item` (`routes.clj`) drops any `::mi5e/key` and
  `::mi5e/legacy-keys` a client sends. On create it mints the key; on update it keeps the stored
  ones, and if the stored item predates the fix it computes the legacy keys from the **stored**
  item (before the edit) and mints the key, in the same transaction as the edit. Neither attribute
  can be retracted through a save.
- **Sharing:** `share_bundle.cljc` `used-custom-items` matches a character's picks against new and
  legacy keys, so a shared sheet of a not-yet-healed character still carries its items.
  `whitelist-shared` accepts the two fields only in their exact shapes (a letter-led keyword; a
  vector of keyword pairs), bounded in count.

## Migration

- **Additive schema:** two new attributes, no retractions; old code ignores them.
- **Backfill at start, in the background,** copying `orcpub.user-email`'s component (`backfill!`,
  batches of 500, off the startup path). Each item gets one transaction of
  `[:db/cas id ::mi5e/key nil <new key>]` plus its legacy keys, so:
  - **idempotent:** an item that has a key is skipped, and a rerun writes nothing;
  - **safe against concurrent saves and renames:** a save that mints the key first makes the
    backfill's CAS fail, and that item is skipped; the save computed the legacy keys from the
    stored, pre-rename item, so nothing is lost either way.
- **No character is migrated in bulk.** Characters heal on load and store new keys when next saved.
- **Already-lost items stay lost:** item names keep no history (`string-prop-no-history`), so a
  rename before the fix cannot be traced back.

## Rollback

Old code reads characters by name-derived keys. After a rollback, a character saved since the fix
(healed, or with a new pick) holds new keys that old code cannot resolve: its custom items are
hidden, not lost (the character keeps the keys; rolling forward shows them again). Characters not
saved since the fix are unaffected, and the new attributes are ignored. **For the owner:**

- **One release, "hidden, not lost" on rollback** (recommended: the DMV dev site runs it first).
- **Two releases:** resolve new keys in the first, mint them in the second. A rollback to the first
  is clean, but shipping takes twice as long.

## Build order

0. **Measure first, before any change:** a JVM test that builds characters picking (a) a custom
   item, (b) a custom weapon with several variants, (c) two same-named custom items, (d) a custom
   item named like a built-in one, (e) a shared item clashing with the viewer's own, and records
   which item each pick resolves to today. It is the before-and-after proof. Also check here that
   Datomic Pro 1.0.7745 transacts and pulls a keyword-pair tuple in the in-memory test database,
   and what shape the tuple has after transit to the client.
1. Schema and the `save-item` rules, with their tests.
2. Key derivation in `expand-magic-items` and its two helpers: the stored key when present, the
   name-derived fallback for built-in items and items not yet backfilled.
3. The backfill component.
4. Legacy keys into the heal's indexes, with today's precedence.
5. Share matching and the whitelist.
6. A browser check: rename an equipped custom weapon, reload, the sheet still shows it.

## Acceptance

Each test is seen to fail before its code lands (AGENTS.md, "Tests").

- **Migration safety:** the backfill run twice writes nothing the second time; a save racing the
  backfill leaves one key, never two.
- **Identity protection:** a save that sends a changed, removed or forged key or legacy key leaves
  the stored ones unchanged.
- **Backward compatibility:** step 0's characters resolve to the same items after the migration,
  including the built-in, custom and shared clashes.
- **Variant stability:** adding a base weapon or armour type to an item keeps every existing
  selection.
- **Rename survival:** renaming an equipped item repeatedly keeps it on the sheet with its
  modifiers.
- **Rollback:** whichever option the owner picks, written in the PR.
- **Built-in keys unchanged;** shared payloads still carry no `:db/id` or owner.

## Not in scope

No bulk character migration, no rewrite of the reconciliation code (only its indexes gain an
input), no ambiguity notice, no unrelated refactoring.
