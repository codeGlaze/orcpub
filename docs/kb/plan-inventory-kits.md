# Plan: inventory, kits and containers

Agreed with the owner 2026-10-20/22, in conversation. Building since 2026-10-22: what is built is marked in "Phases" and the "Built" sections below. Branch
`feature/inventory-kits`, cut from `integration` at `d51938c1` (2026-10-22), worktree `orcpub-inventory`.
Evidence for the problems: [equipment-parity.md](equipment-parity.md), "Gear, packs and quantities:
seen in the app"; [entity-options-architecture.md](entity-options-architecture.md), "Equipment
Storage: Map vs Vector".

## The problems today

- **Packs cannot be managed.** Choosing Explorer's Pack stores only the choice; its contents are
  recomputed on every build (`equipment-option`, `options.cljc`; `modifiers/equipment`), so the sheet
  lists them but nothing can edit, count down or remove them.
- **Same-key items overwrite.** Equipment is stored as a map keyed by item (`sequential? false`,
  `template.cljc`, `inventory-selection`), so a hand-picked Arrow (1) replaces the starting 20.
  Upstream #138 (pack items duplicating other items vanish), #340 (identical weapons shown as one),
  #229 (quantity on the view screen).
- **Pack rations have no name.** Packs ask for `:rations-1-day-`; the item's key is `:rations-1-day`
  since `0790b3cd`. Five packs. A contained fix, separate from this plan.
- **The picker starts every item at 1** and nothing reads `:sell-qty` / `:sell-container`.

## The model

```clojure
{:containers
 [{:id :backpack :place :carried :on? true                ; don/doff
   :items {:torch 13 :bedroll 2 :amulet 1 :lock-pick 5}     ; what you own: one total per item
   :kits  [{:id :kit-1 :name "Explorer's Pack"
            :items {:torch   {:held 3  :target 10}
                    :bedroll {:held 1  :target 1}
                    :amulet  {:held 1  :target 1 :choice-of :holy-symbol}}}
           {:id :kit-2 :name "Burglar's Pack"
            :items {:torch     {:held 10 :target 10}
                    :bedroll   {:held 1  :target 1}
                    :lock-pick {:held 1  :target 1}}}]}
  {:id :camp :place :not-carried :items {} :kits []}
  {:id :mule :place :not-carried :items {} :kits []}]}
```

- **Stored:** each container's item totals, and each kit's `:held` / `:target` per item. Named fields,
  one shape for every entry (no short form for full items: the display hides "1/1", the data does not).
- **Computed, never stored:** leftovers (total minus every kit's `:held`), the global alphabetical
  list (every container summed, each line tagged with where it is), kit counters ("Torches 3/10").
- **The rule:** kits' `:held` for an item never exceed the container's total for it.
- **A kit is a shorthand, not a container.** It owns no items; deleting every kit leaves a normal
  inventory. A pack is a kit created by choosing the pack: its recipe fills the targets and adds the
  items, and the pack itself is not stored as an item.

## The actions

| Action | Effect |
|---|---|
| Buy | container total up; it lands in leftovers |
| Choose a pack | adds its items to the total, creates the kit with `:held` = `:target`; asks any choice (which holy symbol) |
| Refill (free, "reorganize") | the kit clicked claims from leftovers up to its targets |
| Restock (paid) | if still short, asks "buy 7 torches? (7 cp)"; raises total and `:held` |
| Use | kits give up top-down, in kit order |
| Sell or lose | kits top-down, then leftovers (layout review round 1) |
| Delete a kit | `:held` gone, totals unchanged: its items become leftovers |
| Move a kit to camp | its `:held` items move with it to that container |
| Doff the backpack | a flag: items greyed under "not carried", still counted |
| Change a choice | reopen that kit's picker; swaps that one item |

Order only matters for using items. Refill goes to whichever kit is clicked, which is why `:held` is
stored: the same 13 torches split 10/3 or 3/10 depending on refill history.

## Phases

1. **Storage, part A: gear. Sum at build; no data conversion** (revised 2026-10-22 from the map
   below). Stored picks are already one entry per item; the overwrite happens when the sheet is built,
   because every source writes its quantity with `map-mod`, a plain `assoc`. Building the equipment
   maps by adding quantities instead fixes the overwrite (20 starting arrows + 1 picked = 21) and #138,
   and leaves saved characters untouched. Check first that no item legitimately arrives twice for the
   same reason (a stored class starting item and its own modifier), or summing would double it.
   **Built 2026-10-22** on `feature/inventory-kits` (`4c549456`, `ab76e660`, `ce16a329`): packs' rations
   use `:rations-1-day`; `modifiers/equipment` and `deferred-equipment` add with `add-item-cfg`
   (summed quantity, equipped if either source is, today's behaviour when a quantity is missing);
   `equipment_totals_test` (rations 11, arrows 21, torches stay 10, every pack item real) seen failing
   first. No class or background emits gear from its own modifiers, so no source is counted twice.
   In the app: Arrow 21 and named rations seen; adding a ration by hand was not driven in the browser.
   Also fixed: the sheet's magic items list now includes magic armor (it read magic items twice).
   Treasure (coins) still replaces rather than adds; not in part A.
   **Part B: weapons and armor**, on the same structure, only after part A is proven in use (owner,
   2026-10-22). Fixes #340 (two handaxes shown as one; the reporter asks for a count).
   **Part B built 2026-10-22** (owner moved it ahead of "proven in use"): `weapon`, `magic-weapon`,
   `armor` and their deferred forms add with `add-item-cfg` (`ff6500da9`). Two Handaxes plus one picked
   = 3, Chain Mail plus one picked = 2, seen failing first. 186 tests, the ring-AC and SRD-equipment
   browser tests pass. The sheet's weapons table shows no count yet: that display is
   `feature/weapons-table`'s (#340 asks to see the count).
   **Then #229** (edit quantities on the character sheet, not only in the builder): wanted, design to
   be worked out when it is reached.
2. **Packs as kits.** Starting-equipment pack choices and the picker create kits; counters, refill,
   restock, use order, delete, choices. This is where stored data changes: existing characters' chosen
   packs become kits by a repair on read inside `char5e/from-strict`, idempotent like
   `vectorize-equipment` (the precedent), never a migration pass and never a stored "done" marker
   ([data-safety-layers.md](data-safety-layers.md): heal lazily; save is a subset of load).
3. **Containers.** Don/doff; Not Carried places (camp, mount, wagon, ship); moving kits; grouped and
   alphabetical views; the PDF lists each place under its own header.
   **Split (owner, 2026-10-23):** backpack on/off lands on `feature/inventory-kits`; camp, mount,
   wagon (and moving kits between places) wait, deferred until the owner picks them up.
   **Backpack on/off built (2026-10-23):** a "Backpack" line at the top of the sheet's Other
   Equipment (no icon, so the backpack glyph is not repeated) with a compact Worn | Off (`.seg`).
   It is the Backpack pick's own Carried? flag (`inventory/backpack-worn?`, `set-backpack-worn`),
   so the builder's checkbox is the same setting and nothing new is stored. Off: every other Other
   Equipment row shows greyed under "In the backpack, not carried", still counted; items keep their
   own flags, so the PDF is unchanged until the PDF work (after `feature/weapons-table`).
   **Future (owner):** some gear counts as carried on the person by default (a waterskin, a pouch's
   tinderbox) and stays carried with the backpack off; needs a per-item default and override.
4. **Homebrew kits.** A content type: name, cost, container, items with targets, choices from a pool
   (the pool + grant layer, [content-extensibility-framework.md](content-extensibility-framework.md)),
   able to list custom items.

Later, separate items: carrying capacity and encumbrance (the mule's `:carrying-capacity` exists);
paying for restocks from coins; ammunition starting at its bundle from the picker.

## Phase 2 design (2026-10-22, before code)

**Storage (decided 2026-10-22: no schema change).** Kits are picks in the generic structure every
choice already uses, so they need no new Datomic attributes and a rollback loses nothing:

```clojure
[::entity/options :kits]
[{::entity/key :explorers-pack                                   ; one kit per pack, in kit order
  ::entity/options {:held [{::entity/key :torch ::entity/value 7}   ; stored as int-value
                           {::entity/key :rations-1-day ::entity/value 4}]}}]
```

Targets are read from the pack definition (`equipment5e/packs` `:items`), never stored. `:kits` joins
`picks/structural` so the Choices list does not report a kit as a missing choice (it lists every stored
pick and flags any the template does not offer). The held-pick hold (`disqualified`, `overflow`) only
looks at selections the template offers, so it never holds a kit.

**Choosing a pack makes it real.** The pack option stops emitting its contents as build-time
modifiers. Choosing it (builder event, and the picker) adds each item to the stored Equipment picks,
**adding to an existing pick's quantity** (not `add-associated-options`, which drops a key already
held: the pack's torches would vanish for a character who owns torches), and records the kit with
`held` = `target`. Pack contents then show in the builder as ordinary picks: editable, removable.

**Existing characters: repair on read**, inside `reconciled-character` (it runs on every load path:
`set-character`, `character-updated`, the by-id sub). If a pack choice is selected and no kit has that
`source`, materialize it as above. Idempotent: the kit's presence is the marker. Kept by the user's
next save, like the other heals. Packs stored as a fixed class item (`:equipment {:explorers-pack 1}`,
`classes.cljc:69`, `:785`) and packs granted through `:equipment-selections` appear, by reading the code (not yet seen on screen), as one
"Explorer's Pack" line, unexpanded: the same repair covers them.

**Slices.**
- **2a, no new UI:** schema, kit record, choose-to-materialize, repair on read. Visible result: a pack's
  contents become ordinary editable picks (the original complaint). Tests: a fresh choice, an existing
  character repaired once and only once, a character who already owns torches keeps both counts.
- **2b, the kit panel:** counters, Refill (free), Restock (paid, asks), delete, change a choice. Built
  only after a phone-width mockup is reviewed (ux-guide.md).
- **2c, using items:** top-down use order, and #229 (quantities edited on the sheet).

**Decided before 2a (owner, 2026-10-22):**
1. **Class change:** when the pack choice disappears, ask the player "Remove what the Explorer's Pack
   added?", removing up to what the kit still holds; nothing goes silently.
2. **A pack's own choice** (the Priest's and Monster Hunter's "holy symbol"): on repair, scan the
   character's items. Exactly one holy symbol (amulet, emblem or reliquary) owned: that is the choice.
   Several: ask. None: add the generic "Holy symbol" to pick later.

## Built: 2a wiring and 2b kit panel (2026-10-22, `feature/inventory-kits`)

**Wiring.** A pack option and a pack's Equipment pick build no modifiers (`options.cljc`
`equipment-option`, `template.cljc` `inventory-selection`); its items exist only as the picks the kit
made. `kits/repair` runs in `reconciled-character` on every load, and after any edit that moves the
character's Equipment picks or classes, as the follow-up event `::kits/repair` queued by the
`queue-kit-repair` interceptor (never inside the edit). A decrease typed into a gear row is taken
from the kits top first (`change-inventory-item-quantity-with-kits`); removing a row clears it from
every kit.

**Where a kit comes from (changed from 2a).** A pack stored as an Equipment pick is no longer
replaced by its items: the pick stays, hidden from the builder's list, as the kit's source. So Add a
kit, the item picker and a class's fixed pack all work one way, and a kit whose pack is no longer
chosen (class change, the pick removed) is detectable: it asks "Remove what the Explorer's Pack
added?" (Remove takes off what it still holds; Keep re-adds the pick as its source). Remove kit on a
pack chosen in starting equipment leaves a marker (`:removed`) so repair does not make it again; the
marker is dropped once the pack is no longer chosen.

**Holy symbol (changed from the decided rule).** The generic "Holy Symbol" is a group, not an
Equipment item: a pick of it builds nothing and the Choices list flags it. So when none is owned
nothing is added and the kit asks "Which holy symbol for the ...?" with Amulet, Emblem and Reliquary;
several owned asks among those. Exactly one owned is claimed, as decided. Confirmed by the owner 2026-10-22, as is the orphan prompt's wording (Remove / Keep).

**Panel** (layout agent's 5a with the round 1 rulings): Kits header, "Spending uses the top kit
first" at two kits or more, Add a kit (pack picker, "Every pack is already a kit."), the dashed empty
slot, kit rows (low targets orange `Torch 7/10`, full ones muted), Restock only when low, asking in a box under the kit
"You have 3 spare torches. Use them first?" (Yes / No / Cancel; owner, 2026-10-22; Reorganize
hides while it is open) when spare stock could fill it, tap a kit for Use first and Remove kit
(keep items), the Reorganize line, and one Undo for Restock, Reorganize and Add a kit (cleared by any
other edit). Gear rows a kit tracks get the share line (`Explorer's 7/10 · 3 spare`). Restock costs
nothing yet: paying from coins is later. Styles: `.kit-*` in `styles/core.clj`, coloured from
`currentColor` so every theme draws them.

## 2c built: kits on the character sheet (2026-10-23, `7916b8e1`)

The sheet's Other Equipment (`views/inventory.cljs` `sheet-equipment`, called by `views.cljs`
`other-equipment-section-2`) shows the kits always, each with Restock (owner). A Manage inventory
switch turns the search box from filtering the list into adding items (amber ring, "Adding items",
"Add to inventory…"; "Add", not "Buy", until coins are wired), shows the dashed Add a kit slot under
the kits and − / + on keyed gear, and ends at a filled Done. The switch is local to the section, so
it is off again when the player taps Done, leaves the tab or leaves the sheet (owner: it turns off
once they're done). Edits on a saved character go through `update-character-fx` (autosave; the
builder's copy follows), Undo per character id; the builder's Details tab uses the builder events.
The sheet's character-by-id reaction runs `inventory/repair` for display, so a character saved
before kits shows its packs as kits on its sheet, not as missing items. `svg-icon`'s drawing moved
to `components/themed-icon` so `views.inventory` need not require `views.cljs`. Browser tests:
`test/browser/inventory_kits_builder_e2e.js` (33 checks), `inventory_kits_sheet_e2e.js` (18).

**#229 on the sheet (2026-10-23):** the switch belongs to the Equipment tab (`equipment-details`
holds it; Done sits below Treasure). Treasure, moved to `views/inventory.cljs` `sheet-treasure`,
gives every coin (and keyed treasure) a number box while managing, since coins change by any amount
(`inventory/set-quantity`). Armor and Other Magic Items have no quantity column on the sheet, so
nothing to edit there. Left for after `feature/weapons-table` merges, because that branch rewrites
both: Weapons counts on the sheet (#340's display) and kits in the PDF (`pdf_spec.cljc`).

## Design handoff v2 and pack counts built (2026-10-23, `b1eff815`, then counts)

Built from the designer's `Kits_UI_v2` handoff (5a layout, 6a Restock prompt, final copy in its
section 5), with three of the owner's earlier decisions kept over it: the search box's Packs preset
instead of a separate picker; which items a kit shows (more than one per pack, or low) instead of a
consumable flag; the light theme's blue buttons. The handoff's link style (11px small capitals,
`.link-button.quiet`) and the strip that becomes Restock's question live in the shared
`notifications/callout` (`:quiet?`, `:title`, `:actions-below?`), not in kit-only markup. The kit
line folds to the Kits block's live width (ResizeObserver; `inventory/contents-line`). The
designer's word-choice comment sits beside the copy in `inventory/act` (approved in
`test/comment-baseline.edn`).

**Pack counts (owner, 2026-10-23):** two of the same pack are one kit with a count, stored as the
kit pick's number (missing reads 1). The count is how many packs the character has
(`source-count`: starting choices plus the Equipment pack pick's quantity); `repair` keeps the kit
to it (`set-kit-count`). Targets multiply by it; "shows" is judged per pack, so two backpacks never
reach the kit line. "Remove one pack" appears when a bought pack can go; its share becomes
unbundled. Adding gear already in the Equipment list raises its quantity instead of a second row.

## Reuse audit (2026-10-23, before more kit work)

Read against `feature/inventory-kits` `f2e7f7d2`. What the kit code built that the app already has:

| Kit code | Existing code that does the job | Verdict |
|---|---|---|
| `.kit-well` boxes: Reorganize, Restock's question, the orphan and holy-symbol questions, the Undo line | `notifications/callout` (text, link actions, `:compact?` with the invisible 44px tap layer, `:tone :note`) | Replace; the spacing fix under review is what `callout-compact` already does |
| `kit-undo` r/atom | `::e5/restore-notice` (db state, Undo/Redo in a compact callout, `picks-notice`) | Follow that pattern: db, not a view atom |
| "Add a kit" pack picker, `.kit-pack-option` | The Equipment "Filter or browse" combobox already lists every pack, and picking one makes the kit | Drop the second picker; the empty slot can open the combobox |
| `choice-groups` | `equipment5e/equipment-map` `:holy-symbol {:values ...}`; `options.cljc` `equipment-group-choosers` | Read the existing group data |
| `kits/pluralize`, `count-label` | `display.cljc` `unit-amount-description` + `plural-map` | Reuse for the plurals; containers ("flasks of oil") are new |
| `kits/add-item`, `remove-items`, `pick-qty` | `event-handlers/add-inventory-item` (no summing), `change-inventory-item-quantity` | One inventory API in `event_handlers.cljc` that sums, used by the picker and kits |
| `queue-kit-repair` interceptor | `queue-settle` -> `::e5/settle-picks`, the existing after-the-edit step | Run the kit repair as a step of settle, not a second follow-up |
| Orphan question, `:removed` marker | Starting items carry `::class-starting-equipment?`; `remove-starting-equipment` drops them on a class change, and an edited quantity drops the flag so it survives | Flag a pack's items the same way; the owner's "ask first" becomes a choice about that one existing path |

New and kept: the kit record (`held`, targets from the pack), and the rules on it (refill, restock,
top-kit-first, the share line).

## Reuse refactor done (2026-10-23, `83ac1bb3`)

One inventory home: rules in `orcpub.dnd.e5.inventory` (was `kits.cljc`), the builder's inventory
lists and the Kits block in `orcpub.dnd.e5.views.inventory` (moved out of `character_builder.cljs`,
3,072 to 2,501 lines). Containers and other inventory code go in these two, never new files (owner,
2026-10-23). Kit notices are `notifications/callout`; Undo is `::inventory/undo` in the db; the kit
repair is a step of `settle-picks-fx`; the equipment groups are `equipment5e/groups`, read by options
and inventory. `expand-button` and `show-info-button` moved to `orcpub.components`. "Add a kit" and the
empty slot now open the inventory search box with a preset (`inventory-combobox` `preset`: a label
and the item keys it lists, cleared by × or a pick), showing the packs not already kits; the separate
pack list is gone (owner, 2026-10-23). The preset is a general option of the search box, for any
inventory list.

**Found while checking it:** a new character starts as a Barbarian, whose fixed starting equipment
includes an Explorer's Pack. Settle runs on opening, so that pack becomes a kit at once; switching
class then asks "Remove what the Explorer's Pack added?" on a character the player has not touched.
Owner's rule (2026-10-23): don't bother players with questions they did not earn. So a class change
asks only about a kit the player has used (`inventory/untouched?` is false) whose pack the new class
neither grants nor offers through a pack choice still open (`offered-packs`, `open-offer`). An
untouched kit whose pack is gone takes its items off quietly in settle; a kit the new class offers
stays. A new Barbarian switched to Fighter asks nothing.
The shared callout puts its actions beside the text, not under it.

## Layout review, round 1 (2026-10-22, owner)

The layout agent's "5a Kits, quieter" (tweaking_Kits_v1) is the base, with these rulings:

- **Decreases take from the top kit first; spares last.** Kits then show what is low, so Restock stays a
  useful shortcut. (Supersedes "sell or lose: leftovers first" in "The actions" above, which got the
  owner's rule backwards.)
- **Both buttons:** each kit has its own refill button (fills that kit), and one Reorganize button for
  the whole backpack inventory (fills every kit in order).
- **The empty-slot look stays:** a dashed tile with a faint icon when no pack is chosen, not only an
  "Add a kit" link. (Superseded 2026-11-16: see "Packs chips and the Add a kit tile".)
- **What a kit shows:** every item whose target is more than 1, plus any item below its target (a lost
  bedroll). No "used up" flag on items.
- **Live buttons unchanged:** the light theme keeps its blue `.form-button`; amber in the drawing was a
  shortcut.
- **The drawing's inventory rows are not the app's:** the real rows (checkbox box, "Filter or browse"
  search) stay unchanged, as the agent's own handoff says.

## The map: where equipment is written, read and saved (2026-10-22, `integration` `d51938c1`)

Three read-only searches; the load-bearing claims re-checked by hand.

**Written.** Picks are a vector at `[::entity/options <sel>]`, one entry per item key, for `:weapons
:armor :equipment :treasure :magic-weapons :magic-armor :other-magic-items` (`equipment-keys`,
`character.cljc:69`): `{::entity/key k ::entity/value {::quantity n ::equipped? b}}`, with
`::class-starting-equipment?` / `::background-starting-equipment?` on starting items. Writers:
`add-inventory-item` (`event_handlers.cljc:69`, no duplicate check); `:remove-inventory-item`,
`:toggle-inventory-item-equipped`, `:change-inventory-item-quantity` (events.cljs ~3171-3231; changing a
quantity deliberately drops the starting flags, so an edited item survives a class change);
`use-class-starting-equipment` (`character.cljc:912`); `add-background-starting-equipment`
(`event_handlers.cljc:46`). Custom gear is separate: vectors of `{::name ::quantity ::equipped?}` at
`[::entity/values ::char5e/custom-equipment]` and `custom-treasure`. Computed every build, never
stored: starting-equipment option modifiers (`equipment-option` and `equipment-grant->modifier`,
options.cljc), packs' `:items` included.

**Built and read.** All sources meet in `?equipment ?weapons ?armor ?magic-weapons ?magic-armor
?magic-items ?treasure` via `map-mod` (`entity_spec.cljc:110`, `assoc`: last write wins). Read by the
accessors in `character.cljc:480-513`, the subs in `subs.cljs:998-1175` (armor combo, carried
filters on `::equipped?`), the sheet (`other-equipment-section-2`, `treasure-section` show quantity;
armor and weapons tables do not), and the PDF (`equipment-fields`, `pdf_spec.cljc:168`, prints
"Name xN" and unequipped items as treasure). AC and wield picks do not read quantities. The builder's
own list reads the raw picks, not the built maps.

**Saved and moved.** Server save stores the strict form (`to-strict`, `::se/entity` checked,
`routes.clj:1971`); reads return the raw pull and never rewrite. Browser drafts store strict data
(`db.cljs:215`), restored with a `::se/entity` check. Shared links carry homebrew only; the character
loads by id. No character file import or export exists. Every load runs `char5e/from-strict`
(`vectorize-equipment` converts the old map shape, idempotently) and `reconciled-character`
(heals renamed keys). New stored fields need Datomic schema attributes and must fit `::se/entity`.

**Found in passing (on the sheet, `views.cljs`):** the weapons table destructures `equipped?`
unqualified (~3902), so it never matches; `magic-items-section-2` subscribes `::char/magic-items`
where `magic-armor` is meant (~3983).

## Sheet Undo and the autosave (2026-11-14, PR #85 review)

- **Found:** the sheet's kit Undo line shows only while the saved copy `=` what the action left
  (`::inventory/undo` sub, `subs.cljs`). The autosave fires 7.5 s after the last edit
  (`autosave_fx.cljs`, `throttled-save-timeout`), and its reply replaces the saved copy
  (`character-save-success-fx` dispatches `::char5e/set-character` with new ids and version), so Undo
  lasts at most about 7.5 s. No browser test covered Undo on a saved sheet until #85's review.
- **Fixed (`9661f56c4`):** the sheet's Undo compares only the option keys the action changed, ids
  stripped (`inventory/undo-applies?`), and restores them without stale save ids; a later edit to the
  same gear ends it. The builder's Undo still compares the whole character (it restores the whole one).
- **The "missing at 300 ms" failure was the test:** the Undo link renders as "UNDO", and the check
  matched /Undo/ case-sensitively. Browser checks for link text match case-insensitively.

## Order on a saved sheet: settle, then repair (2026-11-15, PR #85 second review)

- `subs/shown-character` (the `::char5e/character` by-id reaction) settles the picks first, then runs
  `inventory/repair`, the same order as `settle-picks-fx`. Repairing first made a kit, with its
  items, from a starting pack pick the settle then held (a class that is no longer the starting one).
- `remove-items` takes gear off every matching Equipment row in order, not only the first: saved
  characters from before #138 can hold the same item in several rows.

### Test timing traps (2026-11-18)

- A new character starts as a Barbarian with a fixed Explorer's Pack, which becomes a kit just after
  load. A test's `:set-character` lands inside the 500 ms build debounce, so wait for the loaded rows
  before measuring.
- Sheet edits autosave throttled: wait for the POST `/dnd/5e/characters` reply before reloading.
- A browser check that adds gear must use an item the kit does not hold (abacus, not rope), because
  adding owned gear raises its quantity and the row count cannot see it.

## Patterns to reuse

- Stable identity from existing keys, never generated ids
  ([growable-option-menus.md](growable-option-menus.md), `menu-id`).
- Starting equipment's grant-and-choose shape for a pack's choices
  ([starting-equipment.md](starting-equipment.md)).

- The local-store cofx reads with `when-let`, so a stored `false` reads as absent. Store the inverse
  (a "hide" flag, not a "show" flag).

## Open (owner)

1. Using an item when every kit is empty: take from leftovers automatically, or ask first?
2. Inventory order: grouped by container by default, alphabetical as an option?
3. PDF: leave doffed and stored items off, or list them under each place's header?

## Kit icons: a bag per pack, colour as an account choice (owner, 2026-11-15)

- **Each pack gets its own bag shape with a small corner badge**, composed in the icon workbench
  ([icon-workbench.md](icon-workbench.md); live copy https://claude.ai/artifact/2q42mLhgGFCeB5A2sS53ex).
  The owner liked the "different bag for each" set, with two changes: the Explorer's Pack keeps the
  plain backpack, and the disc golf bag is the Priest's. Final picks come back from the workbench's
  result. Bags not yet in the app (from game-icons.net) are added with their authors in `ATTRIBUTION.md`.
- **Colour per bag, as an account preference** (owner idea, not yet decided): tinted edge, soft glow,
  coloured badge, badge on a coloured disc, badge ring, badge glow or corner flag (large or small) "might all be nice customizations to let
  people pick from their account". Each bag has one hue at a shared soft saturation, tuned per theme
  and clear of the error reds and the amber accent. Owner leans to the badge ring or a small corner flag; torn, which is the case for a setting. Default and where the setting lives: open.

### The picks (owner, 2026-11-17, from the workbench's Result box)

Every pack: badge bottom-right at half size, cut-out backing, badge in ink, colour as a badge ring.
Build these into the kit tiles; the ring hue is per bag. Whether colour is an account setting is
still open (above); the ring is the default.

```clojure
{:burglars-pack {:base "swap-bag" :badge "snatch" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 265}
 :diplomats-pack {:base "briefcase" :badge "scroll-unfurled" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 300}
 :dungeoneers-pack {:base "knapsack" :badge "torch" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 185}
 :entertainers-pack {:base "hand-bag" :badge "drama-masks" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 335}
 :explorers-pack {:base "backpack" :badge "compass" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 115}
 :priests-pack {:base "disc-golf-bag" :badge "sun-priest" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 55}
 :scholars-pack {:base "light-backpack" :badge "read" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 215}
 :monster-hunters-pack {:base "chest" :badge "holy-water" :corner :br :scale 0.50 :backing :cutout :tint :ink :colour :ring :hue 25}}
```

**Built (2026-11-17, `feature/inventory-kits`):** `resources/kit-icons.edn` holds the picks;
`scripts/build-kit-icons.py` writes `resources/public/image/kits/<pack>-<dark|light>.svg` (static
files, nothing added to the bundle) and `--check` fails when they or `kit-icon-packs` in
`views/inventory.cljs` drift from the EDN. The cut-out is an SVG mask, not a tile-coloured circle,
because `.kit-tile` is translucent. Light ink is black at 0.7, as `themed-icon`. Homebrew packs
keep the backpack or chest.

**Kits grid (owner, 2026-11-17):** `.kit-grid`, `repeat(auto-fill, minmax(300px, 1fr))`: one column
on a phone, two in the builder's column, more on a wide sheet; an open kit spans the row. A strip
of tiles was rejected ("garbage"): it hid each kit's contents.
Each kit is a framed `.kit-card` and Add a kit a dashed one: an unframed grid read as one loose
line at 2000px ("this isn't a grid"), with Restock floating between kits. The sheet e2e checks the frames.
On a desktop browser the sheet keeps the kits block at 710px: two kits across at 1440 and 1920px.

The workbench that made them: `scripts/design/icon-workbench/` (template, build script, extra icons,
and `kit-icon-workbench.html`, the page as the owner used it).

## Packs chips and the Add a kit tile (owner, 2026-11-15/16)

- **Packs scope is a pill in the search box** (owner, 2026-11-16, after research: Apple search tokens,
  Salt tokenized input, 5etools): `inventory-combobox` `:scope` (a no-arg fn returning a preset). On,
  its label is an amber `.chip.chip-choice.on.inv-combo-token` inside `.inv-combo-field`, the input
  padded past it; × or Backspace in an empty box clears it. Off, the dropdown's first row is "Packs
  filter" when the box is empty or the query matches, so the filter is always one step from coming back.
  Rejected on the way: the old removable pill over the box ("anemic", no way back), All items | Packs
  chips (an All chip with nothing else to choose is noise), a scope dropdown in the box (no research
  backs it). NN/g: a preset scope goes unnoticed, so keep it visible with a one-step way back to all.
  GOTCHA: the token's position rule is nested under `.inv-combo-field`, because `.chip-choice`'s own
  `position: relative` otherwise wins.
- **Packs in the filter box too** (owner, 2026-11-16): with Manage inventory off, `filter-box` offers
  "Packs filter" on click; on, its pill narrows the list to `::inventory/panel` `:contents` (every item
  a kit holds when full, from `inventory/targets`). Words: no "inventory" jargon in labels (owner:
  "Adding items"/"Add to inventory" read as accounting); the box ring had a box-shadow, which a legend
  does not cut (it struck the label through), so the border itself is 2px.
- **Add a kit is one tile under the kits, every width:** `button.kit-row.kit-add`, an empty kit tile
  (the kit tiles' border, no fill) with a white + and a regular-weight label: content outranks the add
  control, so it takes no amber at rest (an amber neutral state outshone the white kits; owner). The owner's "it's grey" meant restyle, not remove:
  the faded dashed slot read as disabled; a header link alone lost the tile. The header link and the
  "+ Adding items" pill are gone. The sheet's adding box is `fieldset.inv-combo-adding`: the amber
  2px border with "Add equipment" notched in by its `legend` (hint "Search equipment… (N)") (the auth `.notch`'s type; a legend cuts the
  border itself, where a painted patch would show on the dark gradient), for players who would not
  notice the box changed job (owner, 2026-11-16).
- **The tile lights while Packs is on** (`.kit-add.on`: the chip's amber border and fill), back to the
  outline on All items or after a pick. Grey is what reads disabled, not fading (owner). The centred
  "+" is settled; only its line colour and weight get tuned.
- Mockups and shots: https://claude.ai/artifact/GZmCBChWwZMNS5aQCmnt1N

## Owner corrections and traps carried from the area notes (2026-11)

- "Buy" is wrong until coins are wired: say "Add". Designer copy: Re-bundle / Unbundled.
- The owner reviews design from a dedicated designer agent's zip handoffs; their copy section is
  final, but the owner's later decisions win (Packs preset over the designer's picker).
- `for` cannot start with `:let`; garden has no `f-s-13`; a pseudo-element row breaks a table.
- `equipment-map` shadows group keys (`:holy-symbol`) with plain items: use `equipment5e/groups`.
- The builder's sheet preview has no id: never infer "builder" from nil id.
- Owner (2026-11-16): "your Add a kit is grey" meant FIX THE GREY, not remove the icon tile. I replaced
  the tile with the small header link and he asked why desktop's "cool icon button" became "a small orange
  link". Read a complaint about a control's look as a request to restyle it, not delete it; ask if unsure.
