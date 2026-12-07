# Library management + import/export key conflicts

How the **My Content** homebrew library works, and how the app resolves the one
hard problem it has: two pieces of content that claim the same key. This is
reference documentation — the mechanism and the reasoning behind it — not a
status list. Roadmap items live in [docs/TODO.md](tracked-issues.md).

## Data model

Homebrew content is stored as a `plugins` map, keyed by source, then content
type, then item key:

```clojure
{"My Pack" {:orcpub.dnd.e5/spells   {:fireball {:name "Fireball" :key :fireball …}}
            :orcpub.dnd.e5/monsters {:goblin   {:name "Goblin"   :key :goblin   …}}}}
```

A **source** (a.k.a. option source / plugin / `.orcbrew` file) is one top-level
entry. My Content lists sources; each source expands into per-content-type
categories (`my-content-types` drives that list, so empty categories hide and a
single add-content menu creates the first item of a missing type).

## Why a duplicate key is a problem

Content is read by merging every enabled source. For most content types a
duplicate key is harmless — the item merely appears twice in a pool (feats,
languages, backgrounds, subclasses, …). But for six types the merge **collapses
same-key items to one**, and *which* copy survives is decided by source-name hash
order — nondeterministic from the user's point of view:

```clojure
orcbrew-validation/collision-risk-types
;; => #{::e5/spells ::e5/races ::e5/classes ::e5/monsters ::e5/encounters ::e5/selections}
```

For these "collapse" types, leaving two same-key copies both enabled yields an
unpredictable winner. That is the latent bug the resolution machinery exists to
remove.

## Enable / disable model

Both a source and an individual item carry an optional `:disabled?` flag in the
plugin data (so it travels with an exported `.orcbrew`). Disabled content is
filtered out of the merge but kept in the library, dimmed and reachable via each
source's "show disabled (N)" toggle.

An item may also carry `:disabled-reason`, which records **why** it is off:

| `:disabled-reason` | meaning | badge |
|--------------------|---------|-------|
| *(absent)* | you turned it off | blue "N off" |
| `:compat` | the app turned it off to resolve a key conflict | amber "N off · compatibility" |

`source-disabled-counts` buckets a source's disabled items by reason to drive the
two library-header badge colors. A user toggle always **clears** `:disabled-reason`
— once you make a choice, the app's earlier compat-disable no longer applies.

## Duplicate-key resolution

`detect-duplicate-keys` finds two kinds of clash: **internal** (two sources
inside one multi-source import) and **external** (an import vs. already-loaded
content). Both feed the conflict modal, which offers per-conflict decisions:

- **Rename the import** — give the incoming item a fresh key (`generate-new-key`).
- **Rename the existing one** — keep the import's key as base and re-key the
  already-loaded item instead (the moderator's "decide what stays base").
  Renames are source-scoped and rewrite references (subclass→class, etc.) via
  `apply-key-renames`; the item's own `:key` field is updated too, so a renamed
  item cannot re-collide.
- **Keep both, turn one off** — for the collapse types, import (or keep) both but
  set `:disabled?` + `:disabled-reason :compat` on the loser, so exactly one is
  enabled and the winner is deterministic.
- **Keep both** — honest only for the pool types, where a duplicate is harmless.
- **Skip** — drop the incoming item.

The **internal keeper-picker** handles the all-one-import case: nothing is
already loaded, so nothing is "base" — the user picks which source keeps the key
(default = first source alphabetically, overridable).

### Opinionated default (import) vs. the advanced panel

An import doesn't open cold on the full per-conflict panel — that overwhelms a
non-technical user. Instead every conflict is **pre-resolved with a safe,
deterministic default** (`opinionated-default-decision`), and the modal opens on
a plain-language **summary** view with a one-click **Import**:

- internal + risky → keep the first source's key, rename the peers (both kept,
  enabled, distinct keys — nothing turned off);
- external + risky → import the newcomer OFF (existing content is the untouched,
  deterministic winner);
- anything harmless → keep both.

A **"Review / change"** link flips to the advanced panel (every option, per
conflict) and **"‹ Back to summary"** returns; the summary recomputes from the
live decisions, so it stays accurate after edits. Nothing is written until the
user clicks Import/Apply. This mirrors the export-warning modal's opinionated
"Auto-Fix primary + raw hatch" pattern. Library and export resolutions are
deliberate power actions, so they skip the summary and open straight to advanced
(`:view :advanced`, no pre-fill).

Because the import popup only fires *on import*, already-loaded libraries can
still hold a silent nondeterministic winner. The **"Check for conflicts"** button
in My Content (`::e5/check-content-conflicts`) runs the same `correct-library`
analysis on demand and opens the modal in `:library` mode.

## Mutual exclusion — one enabled twin at a time

When two collapse-type items share a key across sources, only one may be enabled
(the ≤1-enabled invariant). That state is made legible instead of magic, and it
is **computed at display time** from a `collision-twin-index` over the live
plugins — nothing new is stored:

- **Per-row note.** A disabled item with an enabled same-key twin reads
  `off — "<twin>" in <source> is on`; the enabled winner reads
  `on — duplicate "<this>" in <source> is off`. Fires only for a genuine
  cross-source collision in a collision-risk type — never for a plain user-disable
  with no live twin (`twin-note`).
- **Library banner.** A line at the top of My Content —
  `N items off because a duplicate is on — review` — links into the conflict
  modal (`mutual-exclusion-off-count`).
- **Swap on enable.** `::e5/toggle-plugin-item` is exclusivity-aware: enabling a
  collision-risk item turns its live same-key twins OFF first (marking them
  `:disabled-reason :compat`), then turns this one ON, in a single atomic
  `set-plugins`, with a toast naming both items and their sources. Off-first is
  deliberate: only-one-enabled stays true throughout, so the nondeterministic
  winner never flickers. Restoring the other side is one click away, so the swap
  is automatic (no confirm gate) — the toast plus the recomputed notes make it
  self-evident (`enabled-twin-paths`).

## Disable hierarchy

Content can be turned off at four levels, checked as an OR — an item is hidden
from the builder if **any** level disables it:

| Level | Stored where | Travels with export? |
|-------|--------------|----------------------|
| global | `:disable-overlay :global?` (local) | no |
| source | `:disabled?` in plugin data | yes |
| section (a content-type within a source) | `:disable-overlay :sections` (local) | no |
| item | `:disabled?` in plugin data | yes |

The two new levels — **global** ("disable all homebrew") and **section**
("disable all spells in My Pack") — live in a **local overlay store**
(`:disable-overlay` in app-db, persisted to its own `disable-overlay`
localStorage slot), never inside the plugin/`.orcbrew` data. That keeps them a
zero-cost, per-device *view* preference: no format or spec change, existing
libraries are untouched, and a section/global disable does **not** travel with an
exported pack (source and item disable still do, because they're in the data).

> A section disable must not be written into the content-type map as a
> `:disabled?` key — the value under a content type must be an item, so a stray
> flag there fails the `::plugin` spec and quarantines the whole source. That's
> exactly why section state lives in the overlay, keyed by `[source content-type]`.

The overlay is applied at the same chokepoint as the data-level flags —
`process-plugin-vals` / `compute-plugin-vals` (and `process-plugins-with-sources`,
which feeds the class/subclass dropdowns) — so every downstream `plugin-*` sub
respects it automatically. `:global?` short-circuits to nothing; a `:sections`
pair drops that content type from that source. The overlay applies to the user's
own library only, never to view-once shared content. My Content shows the
effective (inherited) state: a section reads off — dimmed, "· section off" — when
its own flag or the global toggle is off. Toggled via
`::e5/toggle-global-disable` and `::e5/toggle-section-disable`.

## Move / copy content between sources

Items can be relocated between sources — single or bulk through **one** mechanism:
a "Move / copy" mode reveals a `select` checkbox on every item; ticking one is
single, ticking many is bulk. A bar then Moves or Copies the whole selection to a
chosen target source. The selection (`:content-selection`, a set of `[source
content-type key]`) is ephemeral UI state, cleared after the action.

`relocate-content` (pure) applies a predictable, clobber-free policy:

- **Move** relocates the item with its key preserved, *unless* the target already
  holds that key — then it's given a fresh unique key so nothing is overwritten.
  Moving an item to the source it already lives in is a no-op.
- **Copy** always mints a fresh unique key: a copy is a new, independent variant,
  which also avoids creating a nondeterministic same-key twin of the original.

The placed item's `:key` and `:option-pack` are retagged to its new home, and the
batch is applied in order so keys minted earlier are accounted for when
uniquifying later ones. A stale selection (item no longer present) is counted and
skipped, never a crash. The result reports what happened in one message
("Moved 3 items to X (renamed 1 to avoid a name clash)"). References are by global
key, so a moved item still resolves its cross-source references without rewriting.

## Health status — surfacing problems without a screen of red

Problems are surfaced by one passive card (`library-health-status`), not a button
the user has to press. It appears **only when something needs attention** and
collapses to nothing when the library is clean. The design rules exist so a big
mess can't flood the page:

- **One card, one line per problem *type* with a count** — never one line per
  item. Ten conflicts read as "10 key conflicts", not ten rows. Each line routes
  into the existing resolver (`::e5/check-content-conflicts` for conflicts,
  `::e5/export-all-plugins` for missing-field / export-blocker fixes) — the card
  detects and directs; it owns no new resolution logic.
- **A severity vocabulary, used everywhere** so a problem looks the same wherever
  it shows up:
  - **warning-yellow** (`#ffd21a`, `styles/core.clj` `warning-yellow`) — an
    *attention* item that's resolvable: unresolved key conflicts, missing required
    fields. Also tints the offending library rows and the conflict-modal title so
    a person who clicks a yellow banner lands in a modal speaking the same yellow.
  - **red** (`#e5637a`, `broken-red`) — *broken*: a source that can't export
    because its data is invalid. Reserved, so red always means "actually broken."
  - brand-**orange** (`#f0a100`) stays the ambient/structural accent — the
    confident "Ready to import" summary is orange because it's *resolved*, not
    flagged.
  A one-time flash (`health-pulse`, reduced-motion-guarded) fires when the card
  appears or its numbers change, so a new problem is noticed without a persistent
  siren.

**Where it shows, and dismissal.** The card is rendered centrally by
`content-page`, so it appears on every D&D content view — people aren't surprised
by a problem only the My Content page knew about. Behavior by surface:

| Surface | Shows? | Dismissable? |
|---------|--------|--------------|
| My Content (the content hub) | always | no — the hub always owns its problems |
| any other content view (spells, monsters, the builder, …) | yes | yes — a `×` |
| the character list | never | — (not a content-management surface) |

Dismissal is remembered against a **signature** of the current problem set
(`hash` of the sorted conflict keys + the missing/blocked counts), persisted to a
`health-dismissed` localStorage slot. So a dismissal sticks for *that* set of
problems and the card re-surfaces the moment the set changes — a fixed-then-
differently-broken library speaks up again rather than staying silent.

**Cost.** The detectors walk the whole library, and several My Content components
need them, so they are exposed as **memoized re-frame subscriptions** keyed on
`::e5/plugins` (`::e5/collision-twin-index`, `::e5/library-health`,
`::e5/mutual-exclusion-off-count`) — never called raw in a render body. re-frame
caches each reaction, so a walk runs **once per plugins change** and is shared
across every row, section, and page, instead of being rebuilt per component on
every re-render (which, before this, meant dozens of full-library walks on a
single search keystroke).

## Where the code lives

- `orcpub.dnd.e5.orcbrew-validation` — the canonical `collision-risk-types` set;
  `detect-duplicate-keys`, `correct-library`, `generate-new-key`,
  `apply-key-renames`, `relocate-content` (move/copy); the mutual-exclusion
  helpers `collision-twin-index`, `twin-note`, `enabled-twin-paths`,
  `mutual-exclusion-off-count`; and the health detectors `unresolved-collisions`,
  `unresolved-conflict-sources`, `library-export-issue-counts`,
  `classify-plugins-for-export`.
- `orcpub.dnd.e5.events` — `::e5/toggle-plugin`, `::e5/toggle-plugin-item`
  (swap-aware), `::e5/toggle-global-disable`, `::e5/toggle-section-disable`, the
  move/copy selection events (`::e5/toggle-select-mode`,
  `::e5/toggle-content-selection`, `::e5/relocate-selected`), the
  `:apply-conflict-resolutions` (including `drop-skipped-imports`) /
  `:start-conflict-resolution` flow, `::e5/check-content-conflicts`, and
  `::e5/dismiss-health`.
- `orcpub.dnd.e5.spell-subs` — `::e5/plugin-vals`, `::e5/plugins-with-sources`;
  the overlay subs (`::e5/disable-overlay`, `::e5/global-disabled?`,
  `::e5/section-disabled?`); the memoized health subs (`::e5/collision-twin-index`,
  `::e5/library-health`, `::e5/mutual-exclusion-off-count`); and
  `::e5/health-dismissed`. `orcpub.dnd.e5.db` — the `disable-overlay` and
  `health-dismissed` localStorage slots, writers, and boot cofx.
- `orcpub.dnd.e5.views` — My Content UI: `my-content`, `my-content-item`,
  `my-content-type`, `source-disabled-counts`, the per-row twin note, the library
  banner, and `library-health-status` (rendered by `content-page`).
- `orcpub.dnd.e5.views.conflict-resolution` — the conflict modal and the export
  warning modal (both aligned to the warning-yellow severity vocabulary).

## Related

- [keyword-trap-name-repair.md](keyword-trap-name-repair.md) — the adjacent case
  where a name derives an *invalid* key and the item is quarantined for repair.

## "Use suggested" and "Rename All" seem to do nothing (checked 2026-12-05)

Reported by the owner from Review / change in the import's conflict modal, with a patch
(`.claude/261205-rc2.patch` in the main checkout; corrupt at its last line, so `git apply` refuses it).
On `integration` (`858aa5c61`) both buttons change the decisions: real clicks in
`fixes_persist_e2e.js`'s one-spell conflict moved the radios each time. What looks broken:

- Use suggested, right after opening Review / change, re-selects what is already selected, since an
  import opens with the suggestions applied.
- Rename All changes only radios scrolled into view, and nothing says it happened.

The patch adds a status line (`:bulk-action` in `:conflict-resolution`, cleared by
`:set-conflict-decision`). Its white text suits both themes: the modal is dark in both
(`styles/core.clj`, `.conflict-modal-body`). Applied uncommitted in the main checkout for the
owner to try (2026-12-05); with it, `fixes_persist_e2e.js` plus the patch's click checks passed
38/38 (`E2E_PORT=8893`, since the owner's site holds :8890). Now #104
(`fix/conflict-bulk-feedback`, 2026-12-06): fix `b06085263`, test `08f58e74a` (fails only its two
status checks without the fix; 40/40 with it); CodeRabbit: no actionable comments. Merged into the
DMV pre-merge ahead of `integration` on the owner's word (`6d16b66fb`). Left for later: the status
line's inline style as a Garden class. A test that clicks a bulk button must wait for the status
text before reading the radios: reading at once raced the re-render.
