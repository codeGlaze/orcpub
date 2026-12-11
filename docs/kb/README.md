# Agent Knowledge Base

Verified, research-backed findings from in-depth investigations. Each document is sourced from
direct inspection of code, logs, or authoritative references. Speculation is marked
**⚠️ UNVALIDATED SPECULATION** and must not be treated as fact without further verification.

Two knowledge bases were merged here on 2026-09-13 when `feature/grant-rows` was pulled into
`agents/develop`: the Fall Update content-extensibility track (51 docs, indexed first) and the
agent/operations KB (73 docs, indexed second). Neither was a superset of the other, and both
sides had been written blind to the other's findings.

## Start here

| If you are | Read |
| --- | --- |
| Taking over the Fall Update content work | [roadmap.md](roadmap.md), then [handoff-grant-rows.md](handoff-grant-rows.md) |
| Looking for which doc owns a topic | [topic-index.md](topic-index.md) |
| New to the codebase | [namespace-architecture.md](namespace-architecture.md) |
| About to touch a builder, a control, or CSS | [before-you-start.md](before-you-start.md) |
| [second-opinion-briefs.md](second-opinion-briefs.md) | **Asking an online-only model for a second opinion:** when it is worth a round, keeping the brief public and pinned (full-hash permalinks, pasted code, no private data), what goes in it, and treating the reply as data to verify. Skill: `second-opinion-brief`. | Current — 2026-11-29 |
| [plan-item-stable-identity.md](plan-item-stable-identity.md) | **Stable keys for account-saved custom items:** a frozen identity name per item (keys keep today's algorithm), new items minted around taken keys, a per-owner lock for simultaneous creates; no backfill or aliases. Builds on `fix/item-stable-identity` after #98. | Plan v2.0.0 — lean design, owner said yes |
| Adding or changing styles (colours, weights, buttons, phone layout) | [style-guide.md](../design/style-guide.md) |
| Writing a doc | [documentation-discipline.md](documentation-discipline.md) · [verification-discipline.md](verification-discipline.md) |

## Index
### Plan & status
| Document | Topic |
|----------|-------|
| [plan-inventory-kits.md](plan-inventory-kits.md) | **Inventory, kits and containers.** Why packs can't be managed and same-key items overwrite today (#138, #229, #340), the agreed model (item totals per container, kits as shorthands with held/target counts, computed leftovers), the actions, four phases, and what's still the owner's call. | Plan — agreed in conversation, not built |
| [plan-pdf-page-sizes.md](plan-pdf-page-sizes.md) | **A4 and A5 for everything we draw.** The two defects (page size never passed in; primitives are inches-only with two y conventions), the order forced by the missing AcroForm baseline, and the measured answer on shimming the character-sheet templates into A4. | High — measured |
| [homebrew-guard.md](homebrew-guard.md) | **The homebrew guard.** One shape table checks every write, read and load of homebrew; what cannot be read is set aside for repair, never dropped; the junk audit that proves it, the order of work and what remains. (`feature/guarded-homebrew`) | Design and progress |
| [plan-browser-toolbox.md](plan-browser-toolbox.md) | **A browser-test toolbox:** one place map of the app that suites call by name, a census that fails fast when a screen changes, recipes and seeded fixtures, one helper library instead of three. | Plan 1.2 (two second opinions folded in) — branch `test/browser-toolbox`, not started |
| [plan-agent-harness.md](plan-agent-harness.md) | **One shared agent core, thin harness layers.** Claude Code and Cline from one rules file, one set of checks, skills and KB; the Cline guard (per-command approval), the claim checker, the benchmark, and moving the generic layer to dotfiles. Rows in build order, each with its owner decisions. | Plan v4.21.0 — rows 1-3 done, staged baseline stopped, real-work evaluation next |
| [plan-agent-harness-archive.md](plan-agent-harness-archive.md) | The harness plan before 2026-12-11: version history, done rows' records, every row spec. Frozen. |
| [plan-homebrew-generator.md](plan-homebrew-generator.md) | **A seeded homebrew generator driven by the shape table:** varied, collision and override modes for test and dev libraries, standalone types first, a dev builder button later. | Plan — not started |
| [plan-next.md](plan-next.md) | **The working list.** What to build next, ordered, with what each item unblocks and roughly how big. One hard dependency; the rest can move. | Working list |
| [roadmap.md](roadmap.md) | **START HERE — what this branch is.** The single branch plan: both phases (content/pool+grant, largely built; mechanization/class-feature/spell-slot expansion), a BUILT/DECIDED/OPEN ledger anchored to commits, flagged conflicts, the full doc map, and the critical path. |

### Content-extensibility track (the pool/grant initiative)
| Document | Topic | Source quality |
|----------|-------|---------------|
| [handoff-grant-rows.md](handoff-grant-rows.md) | **Taking over `feature/grant-rows`? Start here.** Where the branch is, what is proven, and the eight steps in order with an acceptance test each — shim registry, the `:ref` decision, the other silos, effect kinds, E3, the one-liner, spells. Plus the rules that bit and the don'ts. | High — written at handoff |
| [pool-grant-map.md](pool-grant-map.md) | **Start here for anything pool/grant.** The whole web on one page: the three layers, a REAL-vs-AIR ledger with dates and provenance, the dependency graph between the open pieces, why spells are closer to a pool than they look, and the three claims this area got wrong by designing before grepping. | High — code-verified ledger |
| [content-extensibility-direction.md](content-extensibility-direction.md) | **Canonical detail + direction for the content track** (v2 spine): the pool+grant model, the one principle (an abstraction must be thicker than what it hides), the variant forward-compat seam, and the next levers/pins. | Mixed — verified + DESIGN flagged |
| [content-extensibility-decisions.md](content-extensibility-decisions.md) | The numbered decision log (**D1–D34**) — how each decision was reached, incl. the prototype-then-converge governance (D23), the grant conflict (D29/D30), and the vocabulary/AC duplication findings (D31). | Decision record |
| [content-extensibility-framework.md](content-extensibility-framework.md) | How-to reference for the registry-driven content system (mental model + schema + add-a-type + invariants). | High — code + design |
| [content-extensibility-compatibility.md](content-extensibility-compatibility.md) | Inventory of the persisted data formats (saved characters, `.orcbrew`) the refactor must not break — the backward-compat invariants. | High — format inventory |
| [content-extensibility-e2e.md](content-extensibility-e2e.md) | Live end-to-end verification checklist (what the JVM gate can't cover; for a browser/figwheel run). | Checklist |
| [registry-before-after.md](registry-before-after.md) | Representative before/after of adding a content type (Pact Boon) — scattered wiring vs the registry-driven path. | High — code |
| [content-extensibility.md](content-extensibility.md) · [content-extensibility-plan.md](content-extensibility-plan.md) | ⚠️ **HISTORY (superseded)** by the direction doc — read as "what was tried," not the live plan. | Historical |

### Verified topic / reference
| Document | Topic | Source quality |
|----------|-------|---------------|
| [content-to-character-pipeline.md](content-to-character-pipeline.md) | **Start here for "where do I change this?"** The five stages from authored content to a read value, what each file in the chain actually is (options.cljc is 164 fns of machinery; e5/template.cljc is 1588 lines and 9 fns of *data*), and a where-to-make-a-change table. | High — measured |
| [decision-vocabulary.md](decision-vocabulary.md) | **Map of the homebrew wiring**: which decision keys each silo emits and which assembly fn compiles them. Includes the verified A/B grant-vocabulary comparison (shared primitive, B is level-gated, cljc/cljs layer split). | Medium-High — call-graph verified; key claims now test-backed |
| [share-bundle-dependency-extraction.md](share-bundle-dependency-extraction.md) | How to compute the complete set of homebrew a single character depends on, so it can travel inside a shareable file. | High — code |
| [name-to-kw-audit.md](name-to-kw-audit.md) | Why `common/name-to-kw` exists, every dependency it feeds, and the keep/harden/replace decision for the repo owner. | High — audit |
| [homebrew-content-merge.md](homebrew-content-merge.md) | The `feat-options` trap: why "X isn't homebrew-extensible" conclusions are usually wrong (merge happens at the concat point, not the static `*-options` def). | High — code |
| [homebrew-reference-web.md](homebrew-reference-web.md) | **Read before rename, move, delete, disable, import conflict resolution or share bundling.** Every link between homebrew items (thirteen kinds, by key or by name; every one probed under a rename by `reference_web_test`), the links into homebrew from characters, custom items and encounters, the full spell-list model (three sources, the subclass correction, the spell/class cycle), and which consumer knows which links. Delete checks none; rename knows two, and `reference_web_test` pins the other eleven. | High — traced, every row re-read in code |
| [handoff-integration-branches.md](handoff-integration-branches.md) | For the agent merging the three branches waiting on `integration`: what each is, the order to merge them, the gates as measured, what a reviewer has to consciously accept, what no test covers, and the traps that cost this session time. | Current — 2026-09-14 |
| [source-tagged-keys.md](source-tagged-keys.md) | **Decided, not built:** every minted key carries its source's abbreviation (`:stone-elf-tc`, `dflt` for the default source), so duplicates mostly stop happening and overriding an SRD item becomes the explicit act of deleting the tag. The mechanism (`common/disambiguated`) ships already and runs only on collisions. | Decided 2026-09-13 |
| [srd-2024-roadmap.md](srd-2024-roadmap.md) | **Start here for SRD 2024 / 5.5e.** The six-rung ladder (research, design, plan, framework, MVP, alpha) with where each stands; every decision already made and who made it; open decisions; and what blocks what — chiefly that the option-source gate silently drops any source-tagged content, so nothing from e55 can ship until it is fixed. Also holds the **long-term pure-SPA goal** and the decision it drives: SRD content is served as static data files, never through an endpoint. | Current — 2026-10-06 |
| [proposal-indexeddb-storage.md](proposal-indexeddb-storage.md) | **Parked idea:** move the homebrew library (and SRD data) from one localStorage string to per-source IndexedDB records loaded on demand. The case is capacity (~5.18 M chars vs ~916 MB) and the pure-SPA goal — not the reported builder freeze. Known costs, risks a trial must cover, and how to trial it. Owner recalls past non-starters not yet recorded; recover them first. | Idea — 2026-10-06 |
| [open5e-upstream-notes.md](open5e-upstream-notes.md) | Problems found in open5e's API and data, with evidence and a fix for each, kept so they can be PR'd upstream. Headline: `/v2/magicitems/` silently ignores `document__key` (honoured on `/v2/spells/`), returning 2322 records from every publisher where the SRD-2024 file holds 760. Also three spells missing upcast data, and 2014 upcasting structured for 47 spells against 92 in the PDF. | Verified 2026-10-06 |
| [srd-pdf-as-source-of-record.md](srd-pdf-as-source-of-record.md) | **Read before trusting any imported SRD content.** How to extract the three SRD PDFs (already in the repo's history) to page-marked text with the PDFBox the project already depends on, the two traps that make SRD 5.1 unreadable until normalised, and what checking the open5e SRD 5.2 import against them found: the hand-rewritten categories validate at ~100%, while 396 of 1959 magic items are third-party content in no SRD at all. `scan-licensed-content.sh` cannot detect this class. | High — measured against the PDFs, 2026-10-04 |
| [srd-2024-implementation-notes.md](srd-2024-implementation-notes.md) | **Running notes, append freely.** What the 2024 rules need that the app cannot express, with ideas for each: subraces became level-gated lineages (the pinned :props level-condition gap, now load-bearing); backgrounds grant an ASI and an origin feat and have no data namespace at all; fighting styles became feats; monster stat blocks changed format so the editions cannot share a parser; and how two editions of one spell tell themselves apart to a user. Counts measured from the open5e repo and cross-checked against the SRD PDFs. | Living — 2026-10-05 |
| [ux-guide.md](ux-guide.md) | **How the builder should look and talk to players** (owner-reviewed): principles with real do/avoid screenshots, wording, where notices and markers go, phone-first review, and a dated log of rulings. A floor, not a ceiling. | Current — 2026-10-13 |
| [content-naming-style.md](content-naming-style.md) | **Content names are Title Case** (owner decision): the rule, its small-word exceptions, that keys don't change, and where the app stands (56 mundane equipment names still sentence case). | Current — 2026-10-09 |
| [srd-improvements.md](srd-improvements.md) | **Making the app's SRD better than the 2014 one** (owner goal). Measured from the loaded data: what the app shows (browse pages for spells, monsters, items only; no conditions or rules at all), defects in shipped 2014 data (seven monsters whose skills or traits never display, items with no text, weapons and armor with no cost), what is prose that should be data, and the features that would unlock. Proposals, not built. | Current — 2026-10-07 |
| [srd-data-consumers.md](srd-data-consumers.md) | **Who reads the app's SRD data** (spells, monsters, weapons, armor, magic items): every consumer by kind (builder, browse, JVM, homebrew merge), the few that read at load time, which magic items carry code, and how keys are made. The fact base for the "One pipeline" plan in the roadmap. | Measured — 2026-10-11 |
| [equipment-parity.md](equipment-parity.md) | **The app's weapons and armor against the SRD, field by field** (`scripts/srd/equipment-parity.sh`): how differences are classified, the reviewed list, and what it found (the Longbow's missing ammunition flag, the Sling's range, unused Wikipedia links, 14 names). Run it before the generator replaces any hand-kept equipment. | Measured — 2026-10-15 |
| [garden-declaration-order.md](garden-declaration-order.md) | **Garden writes a style map of more than 8 keys in hash order**, so a shorthand can reset a longhand typed before it (the Firefox notice wash, the weapon panel strip). Keep ordered properties in their own map; `shorthand_order_test` guards it. | Current — 2026-11-23 |
| [weapons-table-spec.md](weapons-table-spec.md) | **The Weapons section redesign spec:** what is agreed (columns, "+4", damage type, the Net, app styles only, fits 390px), the one open choice (split button or toggle for versatile), what was rejected, and the one way mockups are made. Read before touching the weapons table. | Current — 2026-10-15 |
| [weapons-extra-damage-handoff.md](weapons-extra-damage-handoff.md) | **Design handoff: weapons with more than one kind of damage.** The five cases from SRD 5.1 (always on, switched on, against some targets, on a 20, changes the base), what is already decided, the 98px strip squeeze, and what to deliver. | History — superseded by v5, 2026-10-17 |
| [weapons-extra-damage-design.md](weapons-extra-damage-design.md) | **The design agent's answer to the extra-damage handoff, and its review:** fixed-size tile with chips, Every hit line, the + menu, crit arming, the `when` data model; review points (visible fallback for the menu, 9px chip text, Vicious crit doubling). | History — superseded by v5, 2026-10-17 |
| [handoff-weapons-table.md](handoff-weapons-table.md) | **Start here to build the Weapons table redesign** (`feature/weapons-table`): where the v5 design package lives and which file wins, decisions it does not carry (Weapon Mastery built inactive, account settings sync), build order, a map of today's weapons code, Weapon Mastery and extra-damage rules checked against the SRD, the verified palette, and how the owner reviews. | Current — 2026-10-17 |
| [handoff-rest-controls.md](handoff-rest-controls.md) | **Start here to build the Rest controls:** where the layout agent's package lives, the design in one paragraph, what the code already has or lacks, and the open questions. | Current — 2026-10-23 |
| [plan-spell-uses-by-source.md](plan-spell-uses-by-source.md) | **How a granted spell is cast:** 2014 vs 2024 modes (slots, free uses per rest, both, at will, charges) and their overlap; what the app stores; one `:casting` field and one rule for the Spells tab and the PDF; build order. | Plan — 2026-11-11 |
| [plan-charges-and-casting.md](plan-charges-and-casting.md) | **One plan for charges, rests and casting from items:** what exists (the slot cast picker, spell data, damage parts), a cast as one thing with a different payment, the data, the build order, open questions. | Plan — 2026-10-23 |
| [srd-2024-coverage.md](srd-2024-coverage.md) | **What has and has not been analysed for SRD 2024**, per content type, with each one's status and what it still needs. Spells and magic items are done; species and backgrounds are mapped but blocked on grant vocabulary; monsters, classes, equipment, weapons, armor and the whole rules/reference tier are untouched. Also lists the known gaps in what IS done — notably that the spell delta keys on fields only, so 109 is a floor. | Living — 2026-10-05 |
| [branch-context-history.md](branch-context-history.md) | This branch's previous `BRANCH.md` (June 2026), kept verbatim: the founding purpose, the superseded phase checklist, the import-validation triage, and the coordination notes. Its still-live items were lifted into the root `BRANCH.md`. | History — 2026-06 |
| [homebrew-save-rework.md](homebrew-save-rework.md) | The account of reworking the homebrew save path: why identity must be established where an item is READ rather than re-derived at save time, the four review rounds and what each found, and the two process failures (a grep reported as conclusive that was wrong; a fix deferred twice as expensive that was not). Mechanism lives in `key-collision-behavior.md`. | Current — 2026-09-20 |
| [homebrew-keys-design.md](homebrew-keys-design.md) | **Proposed design for the authoritative homebrew-keys fix**: one list of every kind of link, one `rekey` that repoints links scoped to the side of a clash they came with, one commit gate every library write passes (address normalisation, invariant checks, two-tab safety), the compatibility promises, the tests that fail when someone goes around it, and the owner's open decisions. | Proposed — 2026-09-27 |
| [homebrew-key-map.md](homebrew-key-map.md) | **Phase 1 map of the homebrew key model** across `integration`, `feature/grant-rows` and PR #34: where keys are minted, every way one changes, the fourteen kinds of link that point at one, every writer and storage path, ten invariants with where each breaks, and a ranked gap list. Input to the authoritative keys fix. | Map — 2026-09-27, pinned commits |
| [key-collision-behavior.md](key-collision-behavior.md) | What happens when content keys collide, **per layer**: classes/races/spells → homebrew OVERRIDES built-in (predictable, plugin-wins); subraces/pools/lists → coexist; import → conflict modal. The "duplicate keys" map. Includes the two later-traced corrections (plugin-vs-plugin winner is **hash-order/nondeterministic**; spell-list membership **unions** across duplicates). | High — traced + test-backed (`key_collision_test`) |
| [typed-keys.md](typed-keys.md) | **A key means nothing without its type.** Where a pick's type is known (`library/pick-homes`), the guards against reading one type's key as another's, and what that means for grant pools |
| [character-heals.md](character-heals.md) | **How a character's picks follow renamed content**: what runs at load, where heals run, what they refuse, and a tracing table with console probes |
| [content-tiers-and-key-resolution.md](content-tiers-and-key-resolution.md) | **Design direction**: the "≤1 *enabled* item per key" invariant + disable-based duplicate resolution; three content provenance tiers (owned/example/variant) in one store; versioned self-updating example content with copy-on-edit graduation; library-management UX (show/search/count disabled, hide empty categories); move-between-sources; and the suggested branch decomposition. | Mixed — verified refs + DESIGN flagged |
| [spell-granting-across-silos.md](spell-granting-across-silos.md) | Why feats/races/classes grant spells differently when they bottom out at the same primitives (`spells-known`, `spell-selection`); the per-silo wrappers, the gaps, the route-one-key fix. | High — chain traced; some paths flagged NOT-TESTED |
| [spell-slot-progression.md](spell-slot-progression.md) | How spell *slots* are computed: the overloaded `:level-factor` (table + multiclass + prepared count; why Artificer can't be expressed), warlock pact vs normal multiclassing, and the bucket-of-tables design. Test-backed (`spell_slot_characterization_test`). | High — traced + tested |
| [declarative-grant-vocabulary.md](declarative-grant-vocabulary.md) | DESIGN: a builder-UI vocabulary (`<grant spell>` / `<select spell>` + filters) compiling to existing primitives; the Magic-Initiate special case; open scope flags. | Mixed — verified + DESIGN |
| [class-features-and-mechanization.md](class-features-and-mechanization.md) | How class features are structured (inline, class-coupled, captured code), the rolling layer + mechanization ceiling, the registry/`compile-feature` direction (data spec → real fighter/rogue output, overridable fields). | Mixed — VERIFIED/USER-REPORTED/SPECULATION flagged |
| [class-feature-catalogue.md](class-feature-catalogue.md) | Per-class inventory of all 12 base classes (C1): distinct auto-features, sizing, and the odd cases the registry must handle (multi-source counts, resource pools, build-context interpolation, multi-part features, attribute interdependence). | High — all 12 read |
| [building-a-class-from-builders.md](building-a-class-from-builders.md) | What a homebrew class can be assembled from today: the `homebrew-class` spec, what `subclass-option`/`spellcasting-template` accept, the invocation/boon pool pattern, the `ua_artificer` witness, and the real gaps. | High — code |
| [armor-class-computation.md](armor-class-computation.md) | How AC is computed (max-of-alternatives + sum-of-bonuses), the channels, custom-AC friction. Test-backed (`ac_characterization_test`: armored dex-cap, unarmored tie-break, natural-AC duplication; the `:max-dex-mod`-ignored + cljs-nil-add findings). | High — traced + tested |
| [runtime-toggles-and-conditional-modifiers.md](runtime-toggles-and-conditional-modifiers.md) | How a player toggle (equipped armor/magic items) changes computed sheet stats — the `equipped?`-flag + deferred-modifier mechanism; basis for "while active" features. | High — code |
| [ability-increase-spreads.md](ability-increase-spreads.md) | `:ability-increases` as `[amount pool]` pairs, the `:save` rider, multi-silo containment, the feat dual-format reader. Decision D33. | High — JVM + cljs + E2E |
| [dropdown-value-coercion.md](dropdown-value-coercion.md) | The `<select>`-yields-a-string footgun and the `:typed?` template. Decision D32. | High |
| [class-proficiency-flags.md](class-proficiency-flags.md) | **A class's armor, weapon and tool proficiencies: `false` means "also when multiclassing", `true` "starting class only".** The SRD evidence, which readers get it right, the export and Markdown bugs fixed in #82, and the clearer shape planned for the refactor. | High |
| [starting-equipment.md](starting-equipment.md) | Starting-equipment data shape, consumption, the class-builder UI, and the base+delta export encoding (`collapse-class`/`expand-class`). | High |
| [custom-content-lifecycle.md](custom-content-lifecycle.md) | The three custom-content mechanisms (inline custom, full builders, server-backed magic items) and the false-flagged reconciliation. | High |
| [content-tiers-and-key-resolution.md](content-tiers-and-key-resolution.md) · [key-collision-behavior.md](key-collision-behavior.md) · [library-management-and-conflicts.md](library-management-and-conflicts.md) · [keyword-trap-name-repair.md](keyword-trap-name-repair.md) · [orcbrew-format-versioning.md](orcbrew-format-versioning.md) · [demo-content-tier.md](demo-content-tier.md) | Content library, key resolution, import/export conflicts, format versioning, and the demo tier. | High |
| [built-character-representation.md](built-character-representation.md) | Two halves of the entity-spec engine: READING a built character (deferred `:entity-fn?` values, `entity-val`, why it has no flat spec) and WRITING against it (`?attr` refs are rewritten at compile time, so only a MACRO can splice one into generated code — the rule that decides what is expressible, and why the Dual Wielder feat was hand-written for years). | High — code |

### Search surfaces
| Document | Topic |
|----------|-------|
| [topic-index.md](topic-index.md) | **Generated search surface** — every document with its distinctive vocabulary and section headings. Use it to find which document owns a topic. For *whether* something has been looked at, grep the corpus: `grep -ril "<term>" docs/kb/` — measured, that answers more than any index here does. Regenerate with `docs/kb/tools/topic-index.sh`. |
| [before-you-start.md](before-you-start.md) | **Review lessons indexed by TASK, not by topic.** What to check before designing a control, adding a CSS class, changing how something is rendered, converting a builder, borrowing a value from a mock, or believing a CSS change worked. Every entry is a rule a review had to supply, with one line of evidence. |

### Builders + authored mechanics (this branch, 2026-09)
| Document | Topic | Source quality |
|----------|-------|---------------|
| [builder-form-schemas.md](builder-form-schemas.md) | **Read before touching a builder form.** The three content tiers, what is shipped vs proposed, the `:rows` node design and its D9 storage-shape question, the Track E plan (E0–E5) with acceptance tests, why triggers are sheet entries not conditions, and the corrected 16-builder census. | Mixed — measured + DESIGN flagged |
| [builder-disposition-audit.md](builder-disposition-audit.md) | **Read before converting any of the six unconverted builders.** Every widget in race, subrace, class, subclass, background and monster: what it writes, what reads it, and what it becomes (GRANT row / EFFECT row / typed field / shared / bespoke). 35 widget instances become one node. Monster is a stat block and grants nothing; the four pools still to register; two open design points. | High — measured from the assembly paths |
| [feat-builder-audit.md](feat-builder-audit.md) | **Read before converting or extending the feat builder.** Widget → `:props` key → compiler arm for all 14 widgets. The grant/select verb split (both halves built, wired to opposite silos), the six AC/weapon props the compiler accepts and the builder cannot author, one dead control, the unlisted third grant vocabulary in the Custom Feat path, and why feat is last rather than next. Records the five storage shapes one language question is persisted in, and `grant-selection` — the generic pool-agnostic, owner-agnostic hook that collapses them, now wired to a second silo (`race-option`) with `:languages` registered. | High — builder diffed against compiler |
| [builder-conversion-gallery.md](builder-conversion-gallery.md) | **Pictures.** Each converted builder form side by side with the bespoke one it replaced — real app, captured by script — plus the measurements (controls, ambiguous labels, page height) and the code for each pair. Includes the numbers that do *not* flatter the change. | High — measured |
| [fighting-style-authoring.md](fighting-style-authoring.md) | The fighting-style **decisions**: feat-grant wired; the class-path divvying rule (`:classes`, absent = all); the `:ref` footgun; Phase B (builder) — now built. | High — decision record |
| [fighting-style-vocabulary-gap.md](fighting-style-vocabulary-gap.md) | What a style builder must express, measured against 14 published styles: 3 authorable, engine hooks for 8, the wielding-predicate need, what only engine work can reach. Includes the round-trip and usability E2E results. | High — measured |
| [armor-class-refactor.md](armor-class-refactor.md) | **The current AC model** + the refactor ledger: universal authored shape, channel trim 18→10, engine namespace, parity sweep at 0, the bucketing rejection (measured), the Bracers bug, corrections. `armor-class-computation.md` is its historical predecessor. | High — traced + tested |
| [requirements-registry.md](requirements-registry.md) | **Reference for `requirements.cljc`** — the facts an effect can gate on (`:dual-wielding?`, `:armored?`), the entry shape, the three gates, the three-state semantics, how to add one, and why entries hold predicates over a context rather than condition forms (a macro captures forms at compile time, so a runtime registry of them is unbuildable). Design record at the tail. | DESIGN — evidence verified |
| [authoring-vocabulary.md](authoring-vocabulary.md) | **Read before adding a tag, condition, or one of the little lookup tables.** What `::melee?` means, why `tag->flag` cannot be derived (three of thirteen are spelled differently), the shared three-state / unknown-tags-ignored semantics and the forward-compatibility they buy, and the real test for whether a table earns its place — "how many places must agree", not "how many entries". | High — code-verified |
| [edition-drift.md](edition-drift.md) | 2014 vs 2024 two-weapon fighting, and which LAYER each difference hits — content values, which vocabulary applies, where a fact is stored, how content is categorised. All four absorbed by the current shapes. Includes two data traps: Light Crossbow is not Light, and the Dual Wielder implementation dropped "melee". | Measured from 5etools data |
| [weapon-data-model.md](weapon-data-model.md) | Every field on a weapon, derived from the loaded data: absent-vs-false flags, three fields missing their `?`, maps that look like flags, and the invariants the attack vocabulary leans on. | High — data-derived |
| [weapon-damage-model.md](weapon-damage-model.md) | How a magic weapon states extra damage, effects, toggles, crit ranges, charges and resets (dawn); the field set, why it is flat, and its traps. | High — agreed with owner 2026-10-17 |
| [weapon-mastery-plan.md](weapon-mastery-plan.md) | **Read before mastery or any attack effect.** Weapon Mastery as data, not code: what exists (file:line), the eight masteries in the vocabulary, the four new pieces, owner decisions, the six-step plan. | Plan — awaiting owner decisions, 2026-10-19 |
| [save-dc-sources.md](save-dc-sources.md) | `?save-dc` vs `?spell-save-dc`: which features take item spell DC bonuses, the rule, and the UA features not yet checked. | Current — 2026-10-19 |
| [rule-preview-cards.md](rule-preview-cards.md) | The app-wide card for rules, conditions and spells named in text: how it opens and closes today, and the agreed changes (a `?` helper, pop-up not expansion, a rule opening inside the card, scrolling). | Current — 2026-10-20 |
| [decision-already-held-resolution.md](decision-already-held-resolution.md) | **DESIGN.** Where the "you already have this" rule lives. Four distinct resolutions in published content (same-kind replace, narrower pool, saving throw, expertise) across eight books, so the resolution is a property of the granting feature, not the pool. Declares `:if-held` on the grant, retires `background-skills-cfg`, with before/after and measured counts. | DESIGN — rules evidence verified |
| [decision-gate-hidden-picks.md](decision-gate-hidden-picks.md) | **DESIGN.** Fix for the hidden-pick defect: gate at build time and tell the player. Records that the gate is a two-pass fixed point rather than a filter, that the homebrew mug cannot un-hide a gated selection, and that the paper trail wants a new cardinality/many attribute rather than appending to `notes` (noHistory) or a roleplay field. | DESIGN — evidence verified |
| [plan-hidden-pick-fix-and-grant-fields.md](plan-hidden-pick-fix-and-grant-fields.md) | **The plan, and the separation.** Why the hidden-pick fix ships from `integration` as a neutral patch (the code is byte-identical there), and why completing the grant compiler is separate work. Answers whether the proposed grant fields are ornaments: four of them restore what the wrapper drops, `:if-held` is the only real addition. | Plan — code-verified |
| [hidden-selection-picks.md](hidden-selection-picks.md) | **LIVE defect class.** A selection's `prereq-fn` hides it from the builder but `entity/build` never consults it, so a pick saved in a now-hidden selection keeps applying with no control on screen. Nine exposed sites; multiclassing is the likely real-world case. Swapping a race is *not* affected — measured. | High — built characters |
| [already-held-grants.md](already-held-grants.md) | **Read before changing how a grant lands.** What happens when a grant duplicates something the character already has: four paths, three behaviours, only `background-skills-cfg` correct. Measured per pool. Also records that a race's `:props` are written by six builder widgets and read by nothing. | High — built characters |
| [homebrew-override.md](homebrew-override.md) | The mug icon: a per-selection switch that waives *selection* rules and never touches computed values — the design consequence for restrictions. | High — code |
| [rules-override-layer.md](rules-override-layer.md) | PROPOSAL, cross-branch: DM-issued grants/permissions as a ledger above the silos; naming candidates; should ride `:props`. | DESIGN |
| [frontend-redesign-parallel-work.md](frontend-redesign-parallel-work.md) | **Read before styling anything.** `port/redesign-on-refactor` is a theme-token design system (themes as data, per-theme `:accent` wired to `--accent`, a 610-line searchable option picker). The builder CSS now consumes `var(--accent)`; the light/dark surface tokens are an open follow-up. | High — read from the branch |
| [fonts.md](fonts.md) | Open Sans self-hosted; CSP tightened; regeneration recipe. | High |

### Process & infrastructure
| Document | Topic |
|----------|-------|
| [ci-signal-plan.md](ci-signal-plan.md) | Making CI worth listening to (owner, 2026-11-24): a red check means something needs fixing; the billing-lock day, the portrait-guard fixes, guards in pre-push, and the list of intentional holds and what lifts each. |
| [verification-discipline.md](verification-discipline.md) | Lessons on assumptions/thoroughness + the **standing rule**: don't call it verified without walking it up and down and backing it with a falsifiable test (or the full chain); and how a characterization test doubles as the old-vs-new comparison instrument. |
| [data-safety-layers.md](data-safety-layers.md) | **Standing design rule** for robustness against bad data: the four layers (prevent / harden / heal / surface), the rule that picks between them by lifecycle, the `save ⊆ load` + diagnosable-rejection invariants, worked examples, and anti-patterns (silent-drop, speculative-heal). From the cross-branch toggle-nil review. |
| [branch-md-2026-10-23.md](branch-md-2026-10-23.md) | Word-for-word snapshot of `BRANCH.md` before its 2026-10-23 trim: the full Summer Patch merge list, the #669 merge plan, the picks-strand analysis, the custom-item-classification table. `BRANCH.md` is live; this is the record. |
| [branch-md-2026-12-02.md](branch-md-2026-12-02.md) | Word-for-word record of what the 2026-12-02 `BRANCH.md` rewrite moved out (merged PRs, the picture-link hotfix, finished items, active-sequence detail), with the coverage list mapping every old item to where it is now. |
| [someday-roadmap.md](someday-roadmap.md) | **Owner-raised work with no branch yet**, in full: spell table, shared-character copies, roll result sheet, srd-pipeline, alternative rules, DM grants (name candidates), cheaper suites, cleanup pass, JSON alias, Twitch check, bundle trim, homebrew generator, Orcacle homebrew search, copying built-in items. `BRANCH.md` keeps one line each. |
| [branch-inventory.md](branch-inventory.md) | **Every branch and whether it can go.** Trunks, active work, unique unlanded work, decisions pending, branches living in other trunks, untriaged ones; and a log of deleted branches with their tips and how to restore them. |
| [claude-files-in-branch-history.md](claude-files-in-branch-history.md) | **Agent files that reached code-branch history.** The rule (only `agents/` tracks `.claude/` and `CLAUDE.md`), what leaked, `perf/entity-build` rewritten 2026-10-23, the 7 branches still to decide, and how to rewrite one. |
| [writing-browser-tests.md](writing-browser-tests.md) | **Read before writing a browser test.** Ten rules from real failures: load by event, wait for the change not the click, never throw, phone contexts, one unsaved update at a time, standing in for missing data, own port, affordable fail-state proofs, screenshots, real dice. |
| [icon-workbench.md](icon-workbench.md) | **A tool page where the owner composes icons himself:** base icon plus corner badge, a row preview in both themes at true size, the app's whole icon sheet, an EDN result to paste back. Built for kit icons; the template and how to reuse it. | Current — 2026-11-15 |
| [mockup-review-pages.md](mockup-review-pages.md) | **How to show the owner a design:** shots of the real app with the new parts drawn in, on one phone-friendly Artifact page. The script, template, embed tool and traps. | Current — 2026-10-20 |
| [harness-research-2026-12.md](harness-research-2026-12.md) | **Is the harness plan still current?** December 2026 reading of Anthropic's Claude Code prompt cut, Freehand and an instruction-file audit, checked row by row against the plan. |
| [harness-plan-review-2026-12-10.md](harness-plan-review-2026-12-10.md) | **Does the harness plan use every tool well?** Verdict, nine concrete changes with why, how and who, their order, and the facts behind them. |
| [model-supply-2026-12.md](model-supply-2026-12.md) | **Which cheap models can the harness afford?** Why the free-model rehearsal stopped (an unpublished daily cap and 15M input tokens), a December 2026 field scan of providers and harnesses with dated prices and limits, and the pick inside $5-10 a month. |
| [worktree-tools.md](worktree-tools.md) | **What a worktree needs to run its checks**, and which of it `agent-setup.sh` provisions: the inventory, and the shared, pinned Playwright install linked into every worktree. |
| [e2e-runner.md](e2e-runner.md) | **How a browser run proves it tested something.** Production bundle by default; `Needs: dev bundle` and `Kind: probe` headers; every silent failure seen (no browser, stale or wrong-kind bundle, app never mounted, zero checks, leftover PDFs, post-merge changelog guard) and how the runner now stops on it; `run-all.sh` and its result line. |
| [start-build.md](start-build.md) | **Why a server start builds the client, and why a local server used to show old code.** The server serves the compiled bundle and stylesheet on disk; only Figwheel/Garden build them, `?v=` stamping never triggers a build. How the banner decides, and its limits. |
| [page-load-budget.md](page-load-budget.md) | **What each page loads, and what it costs.** The 2026-10-15 audit of every page (all data requests justified except the combat tracker's, explained), Google Fonts on every page, the slow-phone measurements (icons at most 0.7 s of an 8.5 s first visit; the bundle dominates), and repeat visits re-downloading ~55 files because static files carry no caching headers. |
| [cljs-headless-harness.md](cljs-headless-harness.md) | How to run the cljs test suite headless in a container (compile `fig:test` → serve `target/test` → Playwright Chromium) — the gate for cljs-only code; plus the full-app click-through E2E (`test/e2e/`). |
| [dropdown-value-coercion.md](dropdown-value-coercion.md) | The `<select>`-always-yields-a-string footgun — bit this branch twice (breath weapon, then floating ASI) because the first fix lived only in a code comment — and the `:typed?` template that round-trips the value's type. Decision **D32**. | High — git-verified provenance + E2E-backed |
| [ability-increase-spreads.md](ability-increase-spreads.md) | `:ability-increases` as terse `[amount pool]` pairs — fixed/floating/Tasha's "+2/+1"/arbitrary custom spreads, the "different abilities" rule, the opt-in `:save` rider, the standalone `:save-proficiencies` tool, multi-silo containment, and the feat dual-format reader. Compile + assign-from-bag widget + authoring. Decisions **D33** (terse export data). | High — JVM + cljs + E2E-backed |
| [agent-hooks.md](agent-hooks.md) | **Where git hooks live and the one way to arm them**: every hook in `.githooks/` on agents/develop, installed by `agent-setup.sh` into `.git/agent-hooks/` for all worktrees; `--check` compares byte for byte. Why four competing setters existed and kept undoing each other. |
| [agent-harnesses.md](agent-harnesses.md) | **What Claude Code, Cline and Copilot each load**: rules files, skill folders, hooks and their JSON, what reaches a code branch through the generated `CLAUDE.md` (and what Cline and Copilot miss), and the evidence on writing instructions that get followed. Checked 2026-11-22. |
| [inbox/README.md](inbox/README.md) | Notes from Cline tasks waiting for review |
| [benchmark/README.md](benchmark/README.md) | **The free-model benchmark** (harness plan row 4): eight real tasks with briefs, planted bugs and a scorer, how to run one under Cline, what each run records, and the scorer's self-test. |
- [`release-deploy-traps.md`](release-deploy-traps.md): what failed in release, Docker and DMV work, and why
- [`plan-homebrew-markdown-export.md`](plan-homebrew-markdown-export.md): exporting a homebrew source as printable 5e-style Markdown; subclasses first
- [`../archive/README.md`](../archive/README.md): mockups, plans and reports moved off `integration`
| [multi-system-expansion.md](multi-system-expansion.md) | **Other game systems (Nimble, Daggerheart).** Licences: Nimble names free web tools, the DPCGL does not. What is already system-agnostic (the entity engine; a disabled `::se/game` tag on saves) and what is wired to 5e (shell, routes, localStorage keys, plugin spec, PDF). Heart of Daggers competitor notes, the try-before-sign-up principle, and a proposed shared-base plan. | Research + PROPOSAL — 2026-10-19 |
| [personal-data-scan.md](personal-data-scan.md) | **What blocks personal data before GitHub**: the pre-push hook and CI scan (IPs, emails, keys, hashes, commit authors), its allow list, and what was already public |
| [dmv-premerge.md](dmv-premerge.md) | **Bringing `integration` to the DMV fork**: moved to the private DMV repo (`docs/ops/`); this page says where |
| [expertise-chats.md](expertise-chats.md) | **Keeping a long chat's expertise cheaply**: owner-wide rules in AGENTS.md, area expertise files loaded by branch or folder, the hook's ~10 KB output limit, auditing a transcript with `scripts/trim_transcript.py`, and the hooks that keep it working. |
| [expertise-areas.md](expertise-areas.md) | **What a session loads at start, by area**: one short section per area (harness, release and DMV, PDF export, inventory, homebrew, local runs), matched by branch or folder and printed by `.claude/hooks/expertise.sh`; owner corrections and live traps, then pointers. |
| [copilot-agents.md](copilot-agents.md) | **Running Claude through VS Code Copilot**: what carries over (git identity, signing, hooks) and what does not (setup hook, memory), the one-time VS Code settings, running `agent-setup.sh` in each new worktree, and the start prompt for any agent. |
| [style-and-branding-audit-prompt.md](style-and-branding-audit-prompt.md) | **Start prompt for the style and branding audit**: an audit-only agent that inventories near-duplicate styles, hardcoded values, dead classes and branding leaks with compiled-CSS evidence, then plans the cleanup in small steps. |
| [documentation-discipline.md](documentation-discipline.md) | When a change earns a doc; update in place vs record reversals; current-truth-first structure; the audit history; the git-push reminder hook. |
| [backfill-ledger.md](backfill-ledger.md) | Living list for converging bespoke paths onto the pool/grant standard (D29) + deprecating code (D34): migration recipe, the ledger table, and the watch-list. | Process doc |
| [test-suite-state.md](test-suite-state.md) | Verified record of what the test suites run and gate, the pre-existing cljs failures (classified), and open decisions. |
| [character-validation.md](character-validation.md) | Preserves the intent of *validating a character* + a falsifiable replacement charter (own-branch). |

## Agent and operations KB

### Documents


| Document | Purpose |
|----------|---------|
| [portrait-and-image-picture.md](portrait-and-image-picture.md) | Which of a character's two pictures shows (`::character/picture-shown`), the one rule every reader uses, and what was rejected |
| [character-image-routes.md](character-image-routes.md) | How a character portrait reaches the sheet: CORS vs hotlink blocking measured against real hosts, two withdrawn conclusions, what the browser cannot be made to do, and how to reach the real internet from a browser test here |
| [documentation-discipline.md](documentation-discipline.md) | What earns a KB doc; verify don't remember; update in place; record reversals; index it or it is invisible; arm the hooks |
| [claude-branch-triage.md](claude-branch-triage.md) | Which of the 37 `claude/*` auto-branches hold work that exists nowhere else: content-based verdicts (4 already squash-merged despite the ancestor check, 5 duplicated elsewhere, 16 unique, 12 disposable), the method that beats reachability, and the live Robe of the Archmagi AC bug it turned up |
| [unsaved-knowledge-on-prunable-branches.md](unsaved-knowledge-on-prunable-branches.md) | What dies with the branches slated for deletion: nine docs to lift first, a Datomic crash analysis deleted by the commit meant to relocate it, and why `check-docs.sh`'s superset check cannot see KB drift — it compares against `develop`, which carries no `docs/kb/` at all |
| [docker-infrastructure.md](docker-infrastructure.md) | Docker Compose and Swarm setup, and why the transactor advertises `host=datomic` rather than `0.0.0.0` |
| [name-to-kw-audit.md](name-to-kw-audit.md) | Stage-1 audit of `common/name-to-kw`: what depends on it, the snares it creates, and keep vs. harden vs. replace. Decision doc, changes no code |
| [share-bundle-dependency-extraction.md](share-bundle-dependency-extraction.md) | The data-model map behind "embed the content in the shared link" — how to compute every piece of homebrew one character depends on. Citations are develop-era; re-check before relying on a line number |
| [rescued/README.md](rescued/README.md) | Docs copied verbatim off dead or prunable branches because they existed nowhere else — archival snapshots, NOT accepted KB; the manifest says which to promote, which to lift in part, and which are awaiting a read |
| [empty-keyword-corruption.md](empty-keyword-corruption.md) | "A single colon is not a valid keyword": how an empty name took a whole saved character down, why the throw was uncatchable at the call site, and the three places the shipped defence lives |
| [icon-font-failure.md](icon-font-failure.md) | When an icon font fails the control does not degrade, it disappears: zero-width, unclickable, absent from the accessibility tree. Which detection methods actually work (`fonts.check()` and the glyph-width trick do not), why a 200 with an empty body is indistinguishable from a stylesheet the browser refused, and the five dead Font Awesome 4 names still in source |
| [locale-safety.md](locale-safety.md) | Every `/assets/*` request returned 200 with an empty body on non-English machines: an unlocalised date formatter threw on the English `Last-Modified` header and the ETag interceptor's `catch` discarded the response. The same error class in `config.clj`, why `str/lower-case` cannot be trusted on config tokens, and why three green reproductions proved only that the code works in English |
| [support-session-ledger.md](support-session-ledger.md) | Where the September support work lives: the unmerged Windows branch, two scripts in no branch, what is proven and what is only reasoned about, and the beliefs that were disproved along the way. A record, not a plan |
| [character-rescue.md](character-rescue.md) | Data View: reading and repairing a character's stored record (Remove, Undo, Save), the server's save version check (409 on a stale or unversioned copy), and why a save stores removed values (#295) |
| [character-rescue-console.md](character-rescue-console.md) | Field tooling for a character the deployed build cannot read: how to tell whether the shipped defence is even in the served bundle, the `Uncaught mk` triage tell, how the console rescue repairs data through the app’s own save path, and how to adapt it for the next corruption |
| [e2e-logged-in-sessions.md](e2e-logged-in-sessions.md) | The seeded verified user (`kaylee`/`serenity99`), the one command that boots a server holding it, which of the four test layers to use, and why seeding a session in localStorage cannot work |
| [handoff-669-final-pass.md](handoff-669-final-pass.md) | For the agent doing the last pass before dev-server integration: what is already verified and should not be re-run, what is still uncovered, the traps that each cost a cycle, working commands, and pass criteria |
| [plan-669-merge-verification.md](plan-669-merge-verification.md) | How to take the #669 branch safely: the five units it actually contains ranked by blast radius, the pre-flight results, two behaviour changes that are not the fix, a stage-gated test matrix, and what to do when each stage fails |
| [merging-across-a-refactor.md](merging-across-a-refactor.md) | Why a branch cut before a refactor breaks in two places git cannot show you: a clean merge that is already broken (`get-auth-token`), and a conflict whose obvious resolution restores a fixed bug (`reg-api-sub` vs the extracted custom-items fetch). What #669 cost the unmerged item branch, and the checks to run before the next one |
| [filtered-list-staleness.md](filtered-list-staleness.md) | Fixed on integration (`3bd77862`), still LIVE on develop: My Items / My Spells show a filter result cached by the event layer, so the list goes stale when content changes (Orcpub#669). Why the subscription looks correct in review |
| [builder-and-sheet-copies.md](builder-and-sheet-copies.md) | Fixed on #64, live elsewhere: the builder and the sheet hold separate copies of a character, and a sheet autosave, Level Up or a failed save lost unsaved builder edits. What was proven, the fix, why not a three-way merge, and what is still open |
| [settings-registry-and-boot-report.md](settings-registry-and-boot-report.md) | Where the server's settings are listed (`config.clj settings`), every row key, how the start-up report is built and why it prints last, the "NEW IN <release>" block, how to add a setting, and **the four hand-kept lists (`.env.example`, compose, `swarm.sh`, `./run`) that decide whether a setting can reach the server at all** |
| [plan-lookup-indexes.md](plan-lookup-indexes.md) | **Plan, ready to start:** indexes on the looked-up fields, a lowercase `email-key` field (every writer incl. `docker/scripts/manage-user.clj`, backfill on start, exact-match lookups), and `GET /user` once per session; tests and order of work |
| [client-ip-behind-proxies.md](client-ip-behind-proxies.md) | **Open, affects live:** every per-address limit (login spray, sign-up, reset) keys on `:remote-addr`, the proxy, so all players count as one visitor; five mistyped passwords in a minute lock everyone out. Evidence and the decision a fix needs |
| [lookup-indexes.md](lookup-indexes.md) | **Measured:** lookups by value read every record because the 2017 schema indexes nothing; at 100k users the email lookup costs 151 ms and allocates 120 MB per call, the character list 128 ms; indexed, all under 1 ms. The tool, the numbers, and the fix options |
| [branding-setup.md](branding-setup.md) | The branding file: every value with its env name, default, check and users; the two ways a deployment brands itself (edit the file, as DMV does, or env vars); the browser bridge; the checklist for adding a value |
| [plan-email-and-alerts.md](plan-email-and-alerts.md) | PLANNED: player emails through a database outbox with retries; admin alerts through a capped, de-duplicated disk spool that never depends on the database; an optional Discord webhook; Docker, Compose and Swarm advice (volumes, log rotation, shared storage); the tests the build must have |
| [plan-character-drafts.md](plan-character-drafts.md) | PLANNED: one draft per character id (browser-made ids for unsaved ones), fixing #704 for characters. The eight agreed restore rules, each with the browser check that must prove it, how the draft works today, the design and the build order |
| [multi-tab-character-contamination.md](multi-tab-character-contamination.md) | LIVE: the character draft is cached under one localStorage key with no id, so two builder tabs overwrite each other and edits land on the wrong character. Notes carry :db/noHistory, so the loss is unrecoverable |
| [datomic-crash-analysis.md](datomic-crash-analysis.md) | Transactor crash forensics: the crash mechanism, GC's role, why writeConcurrency=4 hurts with H2 storage, recovery time and fix options |
| [code-comment-style.md](code-comment-style.md) | House comment style: tech-manual not journal; docstrings for the what, inline why only for constraints; no jargon/markers/KB-links; relating scattered code |
| [garden-calc-plus.md](garden-calc-plus.md) | The CSS build strips the spaces around `+` in `calc()`, which silently invalidates the rule: how to write it instead (`- -`, `max()`), and the three rules still broken on integration |
| [garden-inline-styles-harvest.md](garden-inline-styles-harvest.md) | Why `refactor/garden-inline-styles` is harvested rather than merged into integration: the measured conflicts (648 commits of drift, a 256-line and a 72-line hunk), the 72% of the conversion judgement that still transfers, the one header fix integration still lacks, and the two fixes deliberately left because integration already solves them better |
| [pedestal-csp-history.md](pedestal-csp-history.md) | Full CSP research: Pedestal 0.5.1→0.7.0 timeline, why nonces not static hashes, corrections to UPGRADE_PLAN.md |
| [figwheel-jetty12.md](figwheel-jetty12.md) | Why Pedestal is pinned to 0.7.0 (figwheel-main on Jetty 11), the unreleased SSE/Jetty 12 work upstream, and the options for the two Jetty alerts |
| [auth-library-assessment.md](auth-library-assessment.md) | Is buddy safe (no advisories, sound use, slow releases), what it alone brings into the jar (Bouncy Castle, cheshire, scrypt, clout), the nimbus and Password4j replacement and its cost, and the argon2 memory trap |
| [dev-tooling-decisions.md](dev-tooling-decisions.md) | user.clj consolidation plan, dev-setup.sh decision, config.clj SSOT rationale, port/CI corrections |
| [DATOMIC_JAVA21_TEST_RESULTS.md](DATOMIC_JAVA21_TEST_RESULTS.md) | Full Datomic Free + Java 21 test matrix proving incompatibility |
| [UPGRADE_PLAN.md](UPGRADE_PLAN.md) | Original upgrade roadmap (has known inaccuracies — see pedestal-csp-history.md for corrections) |
| [SESSION-SUMMARY.md](SESSION-SUMMARY.md) | Service management scripts session history |
| [DEPENDENCY_VALIDATION.md](DEPENDENCY_VALIDATION.md) | Jackson/Guava dependency validation report |
| [UPGRADE_DEPENDENCIES.md](UPGRADE_DEPENDENCIES.md) | Dependency upgrade rationale and compatibility notes |
| [re-frame-subscribe-refactor.md](re-frame-subscribe-refactor.md) | Subscribe-outside-reactive-context: all 12 fixes, subscription chain analysis, track! risks |
| [testing-infrastructure.md](testing-infrastructure.md) | Test runners, re-frame testing truths, .cljc gotchas, namespace architecture, test patterns |
| [error-handling-import-validation.md](error-handling-import-validation.md) | Feature branch history: orcbrew validation, handle-api-response HOF, views decomposition, review findings, Clojure gotchas |
| [homebrew-fixes-persist.md](homebrew-fixes-persist.md) | Every repair to homebrew or a character must reach localStorage once: where the writes happen, the damaged shapes that get mended, the probe that proves it and how to extend it, and what is still open |
| [homebrew-safety-net.md](homebrew-safety-net.md) | Why bad homebrew stalled startup, why startup now only reads storage, the per-entry guard and the deep check with measured costs, set-aside and notice, and the gotchas found (boundary retry, lazy options, sweep isolation) |
| [subscribe-diagnosis-techniques.md](subscribe-diagnosis-techniques.md) | How to diagnose subscribe-outside-reactive warnings: preload patching, monkey-patching, stack trace reading |
| [subscribe-refactor-phase2.md](subscribe-refactor-phase2.md) | Phase 2 subscribe fixes: options.cljc, pdf_spec.cljc, equipment_subs, views.cljs |
| [srd-vs-plugin-content.md](srd-vs-plugin-content.md) | What's hardcoded SRD vs from plugins: classes, races, subclasses, backgrounds, feats |
| [entity-options-architecture.md](entity-options-architecture.md) | Entity structure, single/multi-select, autosave template cache, content reconciliation |
| [modifier-vs-trait-slots.md](modifier-vs-trait-slots.md) | Why a plain trait map is inert in `:modifiers` but works in `:traits`; the three Evasions; opt5e/evasion inertness (verified live) |
| [fail-soft-rendering.md](fail-soft-rendering.md) | Never-black-screen architecture: layered error boundaries (root/tab/item), fault isolation by re-execution (item + selection level), verified findings, temp-revert fixtures to restore |
| [folder-hardening.md](folder-hardening.md) | Folder CRUD hardening: error handling, empty name prevention |
| [input-field-debounce.md](input-field-debounce.md) | Input field debounce pattern for character builder |
| [http-fx-patterns.md](http-fx-patterns.md) | :http effect handler: dispatch vectors, eager JS call bug, auth headers |
| [character-naming.md](character-naming.md) | Auto-naming: descriptive labels, random name gen, display fallbacks |
| [env-and-auth.md](env-and-auth.md) | Environment variables, SIGNATURE auth, .env sourcing chain, dev defaults |
| [auth-state-in-app-db.md](auth-state-in-app-db.md) | Where login state lives in app-db: the token path and `get-auth-token`, why `:user-data` is nested twice, why `db :user` holds only the follow list, and how a loader's 401 logs out (and why an `:http` 401 cannot yet) |
| [blank-env-values.md](blank-env-values.md) | **`(or (env :k) default)` is wrong** — environ returns `""` for an exported-empty var and `""` is truthy, so the default never applies. The five sites it bit (incl. JWTs signed against `""`, `fetch('')` on every Docker page load), why `orcpub.env` needed a clj-kondo rule and not just a helper, the one place `""` is kept on purpose, how to diff a config change against the real Docker env, and the registration half-account when SMTP is unset — including why seven years of production never surfaced it. |
| [hiccup-page-escaping.md](hiccup-page-escaping.md) | **`hiccup.page/html5` does not escape**: it renders through `hiccup.core/html`, which sets `:escape-strings? false`, so user text in a page template is live markup. Render with `hiccup2.core/html` and wrap only the page's own scripts and styles in `raw`. The index.clj switch, how it was checked, and the one template still on `html5`. |
| [views-builders-split.md](views-builders-split.md) | builders.cljs decomposition: 10 domain files, dependency rules, gotchas (class→classes, spell-selector stays shared) |
| [growable-option-menus.md](growable-option-menus.md) | Multi-select menu redesign: shared option-menu component, global layout toggle (grid/pills/A–Z), the two render-path families + inventory, map-prop/value-choice factories, menu-id rule, headless verify harness |
| [monolith-decomposition-plan.md](monolith-decomposition-plan.md) | Full decomposition roadmap: tiers, precedence, branching strategy, 31 files assessed |
| [namespace-architecture.md](namespace-architecture.md) | **START HERE** — full namespace map, dependency flows, entry points, layer boundaries. Read before scanning the repo. |
| [srd-2024-integration.md](srd-2024-integration.md) | 2024 SRD integration analysis: mix-and-match constraint, overlapping keys, possible approaches, investigation needed |
| [spa-routing-architecture.md](spa-routing-architecture.md) | SPA routing: 3-place registration (route_map, index-page-paths, core.cljs pages), user-for-email nil gotcha |
| [email-preferences-implementation.md](email-preferences-implementation.md) | Email preferences: JWT unsubscribe, send-updates? flow, fork/ reorg, social-links-footer, re-read after transact |
| [remote-dev.md](remote-dev.md) | Remote development: Figwheel WebSocket URL in Codespaces/tunnels, --fw-opts discovery, port visibility, auto-detection |
| [fork-customization.md](fork-customization.md) | Fork override files: 6-file pattern, branding/integrations/user_tier, merge strategy, cherry-pick between branches |
| [dmv-production-changes.md](dmv-production-changes.md) | DMV production analysis: moved to the private DMV repo (`docs/ops/`) |
| [pdf-generation-architecture.md](pdf-generation-architecture.md) | PDF export end-to-end: template selection, spell card lifecycle, silent catch pattern, PDFBox 3.x migration, testing methodology |
| [ac-tests-and-modifier-order.md](ac-tests-and-modifier-order.md) | AC tests must order modifiers as entity/apply-options does: in list order a ring after lizardfolk looked lost, which the app never does. Also the tortle bonus bug fixed in codeGlaze/orcpub #55 |
| [spellbook-print.md](spellbook-print.md) | The spellbook pages (#169) and card order (#520): layouts, keep rules and why, lining figures drawn from glyph outlines, the game-icons emblems and their credits, the packed-sheet and "reAct." fixes |
| [pdf-namespace-family.md](pdf-namespace-family.md) | Where `pdf.clj`'s 3,212 lines actually divide, and what a split would cost. Six shared surfaces, not the two assumed: the card frame has **one** consumer (`print-items`), not two — spell cards draw only `draw-grid` — and the two largest groups (AcroForm machinery 1,343 lines, image egress 526) are in no plan. The real duplication is a coordinate-space mismatch: `pdf.clj` works in inches with `11` inline on 48 lines, `spellbook.clj` in points with `page-h`, which is why it reused the 9 measurement/abbreviation vars and re-implemented every drawing primitive. Its ten-file proposal is **withdrawn** (section 9): the owner rejected it and the measurement does not support it — the shared surface is ~450-500 lines, so one file, not four, and a 30-line namespace is below the size the repo wants. Sections 7-8 record what shipped: the docstrings, the geometry baselines, `spell_print.cljc` and the shared shape paths. Also measures why A4/A5 is a code question for the pages we draw and an artwork question for the character sheet. | Measured against `integration` `b8035afe`; revised 2026-10-15 |
| [decision-cr-representation.md](decision-cr-representation.md) | **Challenge rating is one number.** Why the app had three representations (book-notation strings, `Ratio` literals, integers) and two formatters, what each was for, and the decision to normalise on a double with one formatter pair and a spec. Ratio literals in `.cljc` are two different values — `Ratio` on the JVM, a double in CLJS, and `1/8` is not a valid ClojureScript constant at all. | Decided and executed, 2026-09 |
| [plan-cr-normalization.md](plan-cr-normalization.md) | The six gated steps that executed the CR decision, each with its measured acceptance: 77 monster rows, the `challenge-ratings` keys, Wild Shape's `{1 "1/4"}` table, `cr->label`/`label->cr`, the spec, and the characterization test that had to be made type-sensitive before it could fail. | Done, 2026-09 |
| [lifting-mechanics-from-prose.md](lifting-mechanics-from-prose.md) | **Mechanics stored as sentences, with file:line for each.** Six instances — Animate Objects' five-tier statblock table, Wild Shape's limitation text, and others — and the rule drawn from CR: lift the mechanic, keep the prose, derive the prose from the mechanic. The fact base for the "find it and use it" roadmap item. | Measured, 2026-10 |
| [reframe-subscription-patterns.md](reframe-subscription-patterns.md) | reg-sub-raw HTTP pattern, loading counter (int not bool), auth guard placement, subscribe context rules, debugging |
| [docker-setup-flow.md](docker-setup-flow.md) | run mode flow: block order, flag combos, helpers, generate_env(), error recovery, test infrastructure |
| [docker-swarm-compat.md](docker-swarm-compat.md) | Compose Spec → Swarm v3 incompatibilities: depends_on, null fields, ports, jq pipeline |
| [docker-security-decisions.md](docker-security-decisions.md) | Docker security decisions: non-root, sed escaping, chmod 600, .dockerignore, DATOMIC_URL validation |
| [orcbrew-level-modifiers.md](orcbrew-level-modifiers.md) | The value vocabulary a homebrew item can use: the twelve `:level-modifiers` types and their `:value` domains, `:props` consumed on classes with no editor, the namespaced-ability-key rule, why none of the three validation layers checks shape, and `:saving-throw-advantage` computing into a dead end |
| [homebrew-class-spellcasting.md](homebrew-class-spellcasting.md) | Homebrew class spellcasting: slot schedules, known-spells, prepared casters, integration risks |
| [spell-selection-source-fix.md](spell-selection-source-fix.md) | Cantrip/spell-selection source-poisoning fix (`fix-cantrips-selection-bug` branch): feature changes, the select-keys toggle gap, reconciler plugin-scope, BOM non-issue, e2e-verified remediation |
| [lein-uberjar-hang.md](lein-uberjar-hang.md) | lein compile hang: Datomic Peer non-daemon threads, timeout workaround, build profile fix |
| [docker-testing-guide.md](docker-testing-guide.md) | Docker testing: 46-test suite, manual smoke tests, every gotcha (H2 lock-in, env -u, ports, transit, piped input, jq nulls) |
| [class-builder-extraction-plan.md](class-builder-extraction-plan.md) | Plan for the first incremental view decomposition: extract the class builder from the views.cljs monolith (reuses views-builders-split rules; the anti-views-extraction cadence) |
| [starting-equipment-override-ledger.md](starting-equipment-override-ledger.md) | Design: template + ledger override for starting equipment — stable-key addressing (not names), add/replace(=remove) ops, SRD-key freeze, derived-diff, edge cases |

### From `feat/option-picker`

- **[equipment-option-picker.md](equipment-option-picker.md)** -- the Equipment tab's 1037
  `<option>` elements, five controls measured against each other, and why the winner is a
  filtering combobox on the native Popover API (1541 DOM nodes vs 2558 native). Records three
  withdrawn claims: that datalists cannot be styled, a 12-row cap that made the list
  searchable but not browsable, and prefetch-then-expand as a fix for the mount cost.
- **[fast-browser-probes.md](fast-browser-probes.md)** -- why a measurement loop takes 40
  minutes and how to make it 4. The `.lein-env` race that boots the e2e server against the
  wrong database, and why `character_image_capture` runs 393s.

### Findings moved from `integration`

These were written on feature branches and folded into `integration`'s `docs/kb/`
before that tree was retired. Each records what was measured, what turned out to be
wrong, and why.

#### Performance

- **[perf-homebrew-builder-loop.md](perf-homebrew-builder-loop.md)** -- the builder freeze
  with large homebrew libraries. Root cause: `cljs.core/memoize` cache lookups that
  deep-compare every class in the library (1125 ms -> 100 ms). Also covers the storage
  layer, heap behaviour under class browsing, and several withdrawn conclusions.
- **[perf-entity-build.md](perf-entity-build.md)** -- `entity/build` cost, and the
  `kahn-sort` rewrite (23.0 -> 3.0 ms JVM, 25.2 -> 4.9 ms browser) with the CLJS
  set-ordering trap that made a JVM-green rewrite diverge in the browser.
- **[plan-chunked-library-storage.md](plan-chunked-library-storage.md)** -- *parked.*
  Per-source localStorage keys. Measured ceiling 5,177,344 chars; why copy-then-delete
  migration is dead; why this does not fix the reported freeze.

#### Plans

- **[extras-definitions.md](extras-definitions.md)** -- *not built.* What each kind of Extra
  needs to function. One creature record with capabilities toggled rather than a type per kind,
  because pets get promoted to sidekicks and a type system would force delete-and-recreate.
  Copy-on-adopt rather than live reference. Settles where per-creature state can live.
- **[plan-npc-statblock-customizer.md](plan-npc-statblock-customizer.md)** -- *not built.*
  A DM tool: change an NPC's ability scores and have AC, HP, attacks, save DCs and skills
  recompute. The monster builder exists but derives nothing -- `monsters.cljc` has one
  function. The hard part is that CR drives proficiency bonus and the edits move CR.
- **[duplicate-key-durability-roadmap.md](duplicate-key-durability-roadmap.md)** -- *not built.*
  Why duplicate keys keep coming back and the plan to stop them. Extends
  `RECONCILIATION-LOG.md` phase 3 and `name-to-kw-audit.md` section 6.
- **[share-links.md](share-links.md)** -- *built.* Short share links: one copy of a character's
  homebrew on the server behind a revocable token, how uploads are checked, the measured size caps,
  expiry and the owner's note, Stop sharing, and the encrypted design kept in history.
- **[heartbeat.md](heartbeat.md)** -- *built.* When the server was running: an hourly beat kept in the
  database, the outages between beats, and the scheduled jobs that run after it (share link pruning
  first).
- **[share-custom-items-plan.md](share-custom-items-plan.md)** -- *built, then superseded by loading items with the character (`7f375829`).* Making a
  character's custom magic items, weapons and armor apply on a shared sheet opened by a
  different session. Extends the homebrew-embed share feature.
- **[plan-companions-and-wild-shape.md](plan-companions-and-wild-shape.md)** -- *not built.*
  Fall-update research into pets, summons and Wild Shape. Opens with the domain map --
  seven kinds of peripheral creature (bonded, conjured, raised, bound, people, property,
  transformation) and what the app has for each. The druid flow -- prepare a short
  list of forms, pick one, view merged stats, print them as cards -- lands almost entirely on
  machinery the app already has (prepared spells, `filter-monsters`, two existing PDF card
  families). Blocked on one type fix: monsters store CR as a number, the character stores it
  as a string. Covers what gets printed per kind (card vs sheet, decided by whether the
  creature persists), what gets a digital view, and how homebrew declares a companion or a
  summon (the specs are open `spec/keys`, so the key is additive). Wild Shape is SRD and ships in base content; Beast Master and Circle of the Moon
  are `#_` discarded as non-SRD, so companions must be plugin-driven. Two slice sequences,
  Wild Shape and companions, the second depending on the first. Carries a revision log.

### Operations

- **[dependency-alerts.md](dependency-alerts.md)** -- where the Dependabot alerts come from (develop's lein tree), the 2026-11-18 triage of 3 critical and 33 high, and the never-filter rule
- **[docker-image-releases.md](docker-image-releases.md)** -- how a tag on upstream publishes the Docker Hub images; nothing published since 2025-09, the last runs failed early (login)
- **[datomic-backups.md](datomic-backups.md)** -- the backup commands' traps: verify-backup exits 0
  when it throws, the transactor chowns the backup folder, no list-databases; what was tested.
- **[tracked-issues.md](tracked-issues.md)** -- open issues with their evidence: the Datomic
  transactor crashes, localStorage corruption, content-library work left, server-side image fetch,
  PDF follow-ups, user-agent layout, the long combobox list.
- **[upstream-issues.md](upstream-issues.md)** -- which changes get an issue on Orcpub/orcpub
  (what reached upstream `develop` or the dev site), how to group them, how to check where a bug
  reached, and how to file.
- **[error-email-improvements.md](error-email-improvements.md)** -- analysis of real error
  emails and the Datomic crash investigation that shaped the admin alerts.
- **[language-selection-fix.md](language-selection-fix.md)** -- the Ranger favored-enemy
  language fix (#296): why unknown language keys became nil options, and how they resolve now.
- **[docker-infrastructure.md](docker-infrastructure.md)** -- the Docker/transactor setup and
  the decisions behind it.
- **[secrets-in-boot-output.md](secrets-in-boot-output.md)** -- the database password was in
  every boot log, in four places rather than one, because `ex-info` data is log output too.
  Covers redacting at the boundary, the near-miss that would have broken every connection,
  and two boot-banner designs that reported a rejected setting as though it had taken effect.

### Accounts & auth

- **[auth-abuse-limits.md](auth-abuse-limits.md)** -- which account form has which abuse limit, live and on
  integration; the 2026-11-03 reset-spam incident; Turnstile research and decisions.
- **[account-flows.md](account-flows.md)** -- signing up, verifying, signing in, recovering.
  Why these flows had NO coverage and no route to any (the keys exist only inside an email,
  and registration fails outright when none can be sent), the stale-artifact asymmetry that
  makes a fresh server hide old client code, the password rules with the breach threshold
  decision and its rejected alternative, four defects a green build did not catch, the
  "components shared, composition not" shape that made every fix land once per page, and the
  security decisions with what was rejected. Includes six corrections to claims made during
  the work.
- **[auth-state-in-app-db.md](auth-state-in-app-db.md)** -- where login state lives, and
  reading the token with `get-auth-token`.
- **[artist-credit-change-emails.md](artist-credit-change-emails.md)** -- an artist's credit edits
  are emailed at once, then batched for ten minutes that never extend; state in the database, one
  send per batch across containers by compare-and-set, a 60-an-hour cap. The rejected
  one-change-a-minute limit.
- **[artist-links-and-referrer.md](artist-links-and-referrer.md)** -- the owner's `rel="noopener"`
  only (noreferrer/nofollow/ugc reversed), Referrer-Policy strict-origin-when-cross-origin
  site-wide with no-referrer kept on password reset, https from every source, punycode domains.
- **[my-account-light-theme-white-text.md](my-account-light-theme-white-text.md)** -- open bug:
  My Account is white on light grey in the light theme, from a hard-coded `.white`; plus the
  checkbox edge measured at 2.44:1.

### Practice

- **[memoize-antipattern-scan.md](memoize-antipattern-scan.md)** -- every `memoize` site
  scanned and traced. Four are dead code; `memoized-spell-option` is measurably 10x slower
  than no cache. Planned, not executed.
- **[verification-discipline.md](verification-discipline.md)** -- how this repo has been
  wrong, and the probe defects that produced confident wrong answers. Read before writing a
  performance probe.
- **[reagent-architecture-tenets.md](reagent-architecture-tenets.md)** -- subscriptions,
  lifetime, and what to use instead of another cache.
- **[documentation-tenets.md](documentation-tenets.md)** -- record reversals; never silently
  overwrite superseded reasoning.

#### Domain

- [pdf-form-techniques.md](pdf-form-techniques.md) -- what works against the real PDF
  templates, and what does not.

#### Browser probes

All under `test/browser/`, run against `lein e2e-server` (see `test/browser/README.md`).

- **[browser-probe-registration.md](browser-probe-registration.md)** -- adding a file to
  `PROBES` launches it but does not protect it. Without a `probe-baseline.json` entry the
  stopped-asserting guard is absent, not weakened; and the runner counts `^PASS`/`^FAIL`
  lines, so a probe printing `ok` reports one check however many it ran. Measured: three
  probes reporting `1 checks` for 32, 24 and 10.
- **[pdf-generated-vs-uploaded-images.md](pdf-generated-vs-uploaded-images.md)** -- why
  `pdf/decode-image-bytes` refuses over 128k and a composed portrait (247k, 1.9x the
  ceiling) must be fitted instead. Includes the delay-is-truthy bug that made a failed
  portrait suppress the pasted image-url.

| Probe | Answers |
| --- | --- |
| `tab_switch_freeze_e2e.js` | the freeze: longest task per Race<->Class switch, heap, counters, stacks |
| `class_body_cost_e2e.js` | class-body cost at open and per switch, retained heap |
| `builds_per_interaction_e2e.js` | `entity/build` calls per click |
| `freeze_cpu_profile_e2e.js` | CPU profile ranked by inclusive time |
| `storage_shape_e2e.js` | what is actually in localStorage after a real import |
| `localstorage_ceiling_e2e.js` | the real quota, and whether it counts chars or bytes |
| `library_chunk_granularity_e2e.js` | how finely a library can be split |
| `character_image_capture_e2e.js` | both routes a portrait can take into a PDF, and the shape of the field's notices |
| `portrait_compositor_e2e.js` | the paper-doll compositor drawer: pick, randomize, colour, save, round-trip, light theme |
| `portrait_tab_e2e.js` | the compositor as a builder tab, and the tab bar at phone width under a mobile UA |
| `portrait_pdf_export_e2e.js` | that a composed portrait reaches the PDF, asserted differentially against an export with the payload stripped |
| `scripts/test/run-cljs-tests.js` | runs the ClojureScript suite headlessly (repo's canonical runner, not under test/browser) |

### Human-Facing Docs (Copies)

The `docs/migration/` and `docs/MIGRATION-INDEX.md`, `docs/JAVA-COMPATIBILITY.md`, `docs/ENVIRONMENT.md` are copies of the human-facing docs from `breaking/2026-stack-modernization`. They're included here so integration branches don't need to cherry-pick from the feature branch.

### Known Corrections

The UPGRADE_PLAN.md contains inaccuracies discovered during the breaking branch assembly:

1. **CSP**: Presented as optional — actually required by Pedestal 0.7
2. **Figwheel port**: Claimed 9500 — always been 3449
3. **CI Java**: Was Java 8 on upgrade branch — bug, not intentional (fixed to 21)
4. **Pedestal pin**: 0.7.0 constraint is Jetty 11 vs 12 (figwheel-main compatibility), not a Java version issue

## Contribution rules

Each document should be sourced from direct inspection of code, logs, or authoritative
references — not speculation.

- Only add findings you can cite directly (log lines, code lines, benchmark results, official docs).
- If you are reasoning from circumstantial evidence, mark the paragraph **⚠️ UNVALIDATED SPECULATION — [brief rationale]**.
- Include the date the analysis was done and the artifact(s) it was based on.
- Do not remove speculation flags — when something is later verified, replace the flag with **✅ VERIFIED — [how]** and update the text.
- [weapons-table-follow-ups.md](weapons-table-follow-ups.md) — what PR #74 left for later: mastery data and panel, attacks with another ability, SRD spell text, small gaps
