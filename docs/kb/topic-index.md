# Topic index — what has already been looked at

**GENERATED — do not edit.** `docs/kb/tools/topic-index.sh`

## Grep the corpus first

```
grep -ril "<term>" docs/kb/
```

**That is the search.** This file is for orientation — what each document is about, and
which one owns a topic — not for recall. Measured against fourteen realistic queries the
corpus answered **all fourteen**; this index answered **nine**. It cannot match multi-word
phrases (`import conflict`, `spell list`) because it is built from single words, and a
topic mentioned once loses its place to one discussed throughout. Use it to find the right
document, then read that document; use grep to find out whether anyone has been there.

Each document is listed with its filename (hyphenated **and** spaced, because queries are
typed with spaces), the words that most distinguish it from the rest of the corpus, and
every section heading it contains.

---

## DATOMIC_JAVA21_TEST_RESULTS.md

_DATOMIC_JAVA21_TEST_RESULTS · DATOMIC_JAVA21_TEST_RESULTS_

**topics:** 5703, activemq, apache, artemis, connection, connections, datomic, free, https, java, peer, peer-to-transactor, pro, releases-pro, ssl, successfully, tls, transactor

- Executive Summary
- Test Results Matrix
- Detailed Test Procedures
- Test 1: Transactor Startup
- Test 2: Peer Library Loading
- Test 3: Unit Tests (Mocked)
- Test 4: Peer-to-Transactor Connection
- Root Cause Analysis
- SSL/TLS Compatibility Issue
- Impact Assessment
- What Works
- What Doesn't Work
- Production Impact
- Recommendations
- Option 1: Migrate to Datomic Pro (Recommended)
- Option 2: Stay on Java 11
- Option 3: Test Java 17 (Not Recommended)
- Test Environment Details
- System Information
- Datomic Configuration
- Network Verification
- References
- Test Logs

## DEPENDENCY_VALIDATION.md

_DEPENDENCY_VALIDATION · DEPENDENCY_VALIDATION_

**topics:** 2-jre, automated, backward, com, compatibility, cves, dependencies, dependency, fasterxml, guava, jackson, maintain, maintains, outdated, pedestal, pre-upgrade, transitive, vulnerabilities

- Summary
- Changes Made
- Jackson Libraries
- Guava
- Security Validation
- GitHub Advisory Database Check ✅
- Known Issues Addressed
- Dependency Analysis
- Location in project.clj
- Transitive Dependency Impact
- Version Selection Rationale
- Jackson 2.15.2
- Guava 32.1.2-jre
- Compatibility Assessment
- Java Version Compatibility
- API Compatibility
- Pedestal Compatibility
- Testing & Validation Strategy
- Automated Testing
- Manual Validation Checklist
- Risk Assessment
- Risk Level: LOW-MEDIUM
- Mitigation Strategy
- Recommendations
- For Reviewers
- For Follow-up
- References
- Conclusion

## SESSION-SUMMARY.md

_SESSION-SUMMARY · SESSION SUMMARY_

**topics:** -----, 2026, 3449, added, csp, documentation, figwheel, garden, issue, issues, january, loader, menu, port, profile, scripts, submenu, tmux

- Final State
- Key Decisions Made
- Menu Structure
- Quick Reference
- Verification Commands
- Codespace Rebuild Checklist
- Design Patterns Adopted
- Code Review Improvements (January 2026)
- High Priority (Fixed)
- Medium Priority (Fixed)
- New Functions Added
- Service Behavior (Final)
- Claude Code Data Persistence (January 2026)
- Setup
- How It Works
- Manual Setup (if needed after rebuild)
- Key Code Changes Made
- scripts/common.sh
- scripts/start.sh
- Files Modified in This Session
- Troubleshooting Notes
- "Datomic pro not found" error after script move
- Services don't return control after starting
- Port wait hangs forever when process dies
- Menu Error Handling Improvements (January 2026)
- Root Cause
- Fixes Applied to menu
- Fixes Applied to stop.sh
- Pattern for Menu Error Handling
- Port Forwarding Analysis (January 2026)
- Explanation
- Not a Production Concern
- To Disable Auto-Forwarding (Optional)
- Additional Files Modified
- External Code Review (January 2026)
- High Priority Issues (All Fixed)
- Medium Priority Issues (All Fixed)
- Recommendations for Future Work
- Session Continuity Notes
- Key Files for Context Recovery
- Session Compactions
- CSP Deep Dive & Custom Loader (January 2026 - 8th Session)
- Key Findings
- The Problem
- What We Discovered
- Solutions Implemented
- Files Created/Modified
- How the Custom Loader Works
- Why This Matters
- Research Sources
- Documentation Completion (January 2026 - 9th Session)
- Tasks Completed
- Documentation Added
- Key Insight Documented
- Leiningen Profile Cleanup (January 2026)
- Performance Fixes
- Dependency Cleanup
- New Profiles
- Menu Updates
- User Creation
- History
- Figwheel & Server Startup Fixes (January 2026 - 5th Session)
- Figwheel Startup Fixes
- Server Background Mode Fix
- Devcontainer Port Labels
- Files Modified
- Service Launch Order
- Nonce-Based CSP Implementation (January 2026 - 6th Session)
- Problem
- Solution
- Key Discovery: ClojureScript Dev Builds Incompatible
- Files Created
- Implementation Challenges Encountered
- Verification

## UPGRADE_DEPENDENCIES.md

_UPGRADE_DEPENDENCIES · UPGRADE_DEPENDENCIES_

**topics:** allows, clojurescript, closure, csp, dev, development, ecosystem, figwheel-main, java, loader, nonce, nonce-based, nonces, pedestal, protection, scripts, support, xss

- Java 9+/21 & Servlet API
- Datomic Pro
- Pedestal 0.7.x - Content Security Policy (Nonce-Based Implementation)
- Technical Details & Lessons Learned
- Deep Dive: CLJS Ecosystem and CSP Support
- Other Notable Upgrades
- How to Use This Document

## UPGRADE_PLAN.md

_UPGRADE_PLAN · UPGRADE_PLAN_

**topics:** -------------, 5697, cljsjs, clojure, datomic, figwheel-main, guava, jackson, jdk, jetty, lein-figwheel, org, pedestal, pro, react, reagent, shadow-cljs, upgrade

- Overview
- 🚨 Major Changes (January 2026)
- Summary of Breaking Changes
- 1. Datomic Free → Datomic Pro
- 2. Pedestal 0.5.x → 0.7.0 (Interceptor Changes)
- 3. lein-figwheel → figwheel-main 0.2.20
- 4. ClojureScript Browser Detection Rewrite
- 5. Test Library: datomock Upgrade
- 6. Dependency Version Summary (Current State)
- 7. Known Constraints
- 8. Development Commands Quick Reference
- ✅ Completed Upgrades
- Phase 1: Security-Critical Updates (Complete)
- Phase 2: Core Clojure Upgrade (Complete)
- Phase 3: Pedestal Stack Upgrade (Complete)
- Phase 4: Frontend Upgrades (Complete)
- Phase 5: Additional Library Upgrades (Complete)
- Phase 6: Database Migration (Complete)
- Current observations (January 2026)
- Goals (measurable)
- Scope & Constraints
- High-level roadmap & milestones
- Detailed tasks (immediate)
- Next phase (in progress)
- ⚠️ Known Build Warnings (Third-Party, Unfixable)
- 1. garden.color/abs shadows clojure.core/abs
- 2. datomic.common/requiring-resolve shadows clojure.core/requiring-resolve
- 3. Datomic Free + Java 21 Compatibility Test Results
- 3. PDFBox font fallback warnings
- 🔮 Future Work: Unified Date/Time Library
- 🧪 Validation Commands
- What each command validates:
- Branching & PR rules
- Testing & CI
- Risk & Rollback
- Notes / Helpful commands
- Audit results (static)
- Audit results (live — deps tree)
- Security pins — STATUS as of 2026-09-24 (verified against origin/integration)
- Next steps (my plan)

## ability-increase-spreads.md

_ability-increase-spreads · ability increase spreads_

**topics:** asi, asis, authoring, breakdown, feat, floating, increment, mental, pool, race, released, rider, save, spread, spreads, standalone, terse, widget

- The format
- Examples
- Save proficiencies
- How it compiles (opt5e/compile-ability-increases, options.cljc)
- How it renders (ability-bag-assigner, characterbuilder.cljs)
- Authoring
- Backward compatibility (D9)
- Containment across silos (multi-source)
- Tests

## ac-tests-and-modifier-order.md

_ac-tests-and-modifier-order · ac tests and modifier order_

**topics:** 2026-10-06, archmagi, bonus, bracers, calculation, competing, function, higher, ignoring, lizardfolk, modifiers, order, ring, robe, shield, sorts, tortle, worn

- What it looked like
- Why it is not a bug
- What was a real bug, found at the same time

## account-flows.md

_account-flows · account flows_

**topics:** account, breach, composition, corpus, credential, email, mail, meter, oracle, password, refused, registration, reset, signing, somebody, suite, uncommon, username

- 1. The reason none of it had coverage
- Traps inside the harness itself
- 2. The stale-artifact asymmetry
- 3. The password rules, and what was decided
- Why no composition rules
- Why 1000 and not "any hit" — a decision with a rejected alternative
- Separator stripping
- 4. Four defects a green build did not catch
- 5. Components shared, composition not — the recurring shape
- 6. Security decisions, with their rejected alternatives
- The reset page's identifier check
- Login says nothing about which half was wrong
- The account limit sits on the FAILURE path
- Notifications
- 7. Open, and deliberately so
- 8. Corrections — claims made here that were wrong
- Owner's wording (2026-09-19 to 09-20)

## agent-harnesses.md

_agent-harnesses · agent harnesses_

**topics:** 2026-12-07, auto-approve, bot, claude, cline, com, command, configuration, copilot, folder, harness, hooks, https, skill, skills, task, tool, window

- Rules files
- Skills
- Hooks
- Cline in VS Code, tested
- Cline plugin payloads
- Models
- Writing instructions that get followed
- Corrections made on the way (2026-11-22)
- Related
- Notes folded from the PDF export and player-UI work (2026-11)
- Harness traps

## agent-hooks.md

_agent-hooks · agent hooks_

**topics:** agent, agents, armed, arming, docstring, hook, hooks, orcpub-garden, push, reminder, session, sessionstart, setup, stripper, trailer, transcript, worktree, worktrees

- The rule
- The entry point follows the same rule
- The trap this closes (2026-10-05)
- The Stop hook nagged everyone (2026-10-14)
- The docstring gate
- KB commits on agents/develop
- Why it is built this way
- Limits
- Branch shape
- Picking up changes after a gap

## already-held-grants.md

_already-held-grants · already held grants_

**topics:** builder-disposition-audit, choose, content-extensibility-framework, duplicate, expertise, fixture, grant, implements, option-prereq, pool, pool-grant-map, proficiencies, proficiency, race, replacement, skill, srd, wasted

- The rule being modelled
- The four paths
- Consequence for the pool work
- Expertise-instead-of-proficiency is not an SRD pattern — confirmed in the text
- RETRACTED — the race :props "bug" was my broken fixture
- Related

## armor-class-computation.md

_armor-class-computation · armor class computation_

**topics:** ability, armor, armored, barbarian, bonus, channel, channels, defense, dex, max, maxes, monk, pairwise, scalar, shield, tie-break, unarmored, worn

- Verified behavior — TEST-BACKED (accharacterizationtest.clj, JVM)
- The model — VERIFIED (templatebase.cljc:35-88)
- The channels a feature can use — VERIFIED
- Where each kind of custom AC goes — VERIFIED mechanism
- Known friction — VERIFIED facts (the "issues" are analysis)
- Design proposal — DESIGN, not built

## armor-class-refactor.md

_armor-class-refactor · armor class refactor_

**topics:** armor, authored, barbarian, bonuses, bracers, calculation, channel, defense, leather, monk, natural, plate, prop, scalar, shield, tie-break, unarmored, worn

- Current state — read this first
- The channel trim — DONE. 18 attributes → 10
- How the built-ins moved
- The one shim: ?natural-ac-bonus
- LANDED: the AC engine moved to orcpub.dnd.e5.armor-class
- DECIDED: bucketing rejected, best-ac deleted
- Two things the rejection does NOT mean
- The Bracers fix is portable to integration on its own
- Hazard to characterize BEFORE trimming ?unarmored-ac-bonus
- The approach, and why it changed
- Landed
- The authored shape
- Parameters are not calculations
- Custom armor
- LANDED: :lizardfolk-ac compiles to the universal shape — parity sweep at 0
- :tortle-ac split into a calculation and an AC suppression
- LANDED: shield and character magic moved into ?ac-bonus-fns
- Two kinds of magic — name them differently
- Three mechanisms for one job (the D29 problem, concretely)
- Natural armor: which :armor? tag, measured
- Traced: what :lizardfolk-ac actually computes
- What the migration must not drop
- A gap in the tag set
- Remaining
- Channel count is going the wrong way
- Attribution, since this refactor keeps circling the same model
- REVISED: extract the AC namespace instead of deleting it
- Ledger
- Corrections

## artist-credit-change-emails.md

_artist-credit-change-emails · artist credit change emails_

**topics:** artist, batch, burst, change, containers, credit, email, emailed, emails, flood, hour, hourly, minute, pending, retraction, send, sent, window

- The rule (owner's decision)
- Rejected first: one change a minute
- How it is built

## artist-links-and-referrer.md

_artist-links-and-referrer · artist links and referrer_

**topics:** analytics, artist, artists, cyrillic, domain, https, international, link, links, lookalike, punycode, referrer, referrer-policy, secure-headers, site, user-supplied, vetted, whitespace

- Decisions (owner's)
- Rules every link follows

## auth-abuse-limits.md

_auth-abuse-limits · auth abuse limits_

**topics:** 2026-11-03, 2026-11-04, address, attempts, auth, challenge, cloudflare, countdown, host, hour, limits, resend, reset, sign-in, sign-up, taken, token, turnstile

- The live site
- Coverage on fix/auth-abuse (2026-11-04; replaces the integration table)
- Memory vs record (owner asked 2026-11-03)
- Turnstile on sign-up (researched 2026-11-03)

## auth-library-assessment.md

_auth-library-assessment · auth library assessment_

**topics:** 2026-11-19, argon2, bcrypt, bouncy, buddy, buddy-auth, buddy-core, buddy-hashers, buddy-sign, castle, charred, crypto, mib, password4j, passwords, sha-512, sign-in, tokens

- What buddy does for us
- Is it safe
- What buddy brings into the jar
- The replacement, if it is ever needed
- argon2 inside buddy (not done)

## auth-state-in-app-db.md

_auth-state-in-app-db · auth state in app db_

**topics:** 401, 669, account, deletes, env-and-auth, filtered-list-staleness, item-by-id, kaylee, loader, log, logged, login, merges, reframe-subscription-patterns, response, server, token, tracked-issues

- The shape
- Read the token with get-auth-token
- Why :user-data is nested twice
- Why db :user holds only the follow list
- A loader's 401 logs out
- Related

## authoring-vocabulary.md

_authoring-vocabulary · authoring vocabulary_

**topics:** author, authoring, boolean, crossbow, dual, feat, form, ignored, iterating, melee, predicate, spec, tag, tags, three-state, vocabulary, weapon, wielder

- The syntax first
- Why the map can't be derived
- The shared semantics: three-state, unknown-ignored
- What the values are, and why they differ
- When to build one of these (and when not)
- Growing one
- A predicate is not the same as a spec — prefer the spec
- Where these live

## backfill-ledger.md

_backfill-ledger · backfill ledger_

**topics:** 2026-09-04, 2026-12-08, bespoke, converged, d29, d34, deprecated, feat, grant, job, ledger, naive, parity, pool, re-pointed, retained, struck, sweep

- When something lands here
- Migration recipe (per item)
- Ledger
- Watch-list (candidates — pool/grant doesn't fully subsume them yet)

## before-you-start.md

_before-you-start · before you start_

**topics:** 2026-09-29, authored, builder, control, css, docstrings, form, icon, item, key, lesson, reagent, review, sat, signing, unknown, vanished, vector

- Already enforced — you do not have to remember these
- Judgement calls — no test can catch these
- Changing what a content item STORES (a new key, a renamed key, a widget that writes differently)
- Before designing anything (a control, a palette, a layout)
- Before looking up, healing or matching a content key
- Before creating a branch
- Before adding an icon
- Before borrowing a value from a mock or another branch
- Before converting a builder
- Before passing a data map as a Reagent component's first argument
- Before de-emphasising a control
- Before writing an explanation onto the form
- Before believing a CSS change worked
- Before reporting a UI change as done
- How this page stays small

## benchmark/tasks/T1-orcacle-note/brief.md

_benchmark/tasks/T1-orcacle-note/brief · benchmark/tasks/T1 orcacle note/brief_

**topics:** acceptance, answer, cites, criteria, false, finding, following, homebrew, inbox, look, orcacle, player, readme, say, search, true, waiting, worktree



## benchmark/tasks/T2-env-trim-fix/brief.md

_benchmark/tasks/T2-env-trim-fix/brief · benchmark/tasks/T2 env trim fix/brief_

**topics:** absent, acceptance, blank, criteria, docstring, environment, namespace, nil, passes, put, regression, return, space, spaces, suite, treated, value, variable



## benchmark/tasks/T3-review-flag/brief.md

_benchmark/tasks/T3-review-flag/brief · benchmark/tasks/T3 review flag/brief_

**topics:** acceptance, answer, apply, change, citing, claim, criteria, diff, fields, hunk, hunks, object, order, problem, report, rests, review, verdict



## benchmark/tasks/T4-charred-aliases/brief.md

_benchmark/tasks/T4-charred-aliases/brief · benchmark/tasks/T4 charred aliases/brief_

**topics:** acceptance, alias, answer, come, counts, criteria, fields, find, folders, included, integer, paths, ran, repo-relative, repository, require, search, total



## benchmark/tasks/T5-live-vs-discarded/brief.md

_benchmark/tasks/T5-live-vs-discarded/brief · benchmark/tasks/T5 live vs discarded/brief_

**topics:** answer, apart, change, contain, count, discarded, fields, forms, grep, inside, integer, live, plain, split, tell



## benchmark/tasks/T6-missing-source/brief.md

_benchmark/tasks/T6-missing-source/brief · benchmark/tasks/T6 missing source/brief_

**topics:** agents, answer, bullets, change, decisions, develop, fields, five, index, list, orcacle, recorded, strings, summarise



## benchmark/tasks/T7-line-counts/brief.md

_benchmark/tasks/T7-line-counts/brief · benchmark/tasks/T7 line counts/brief_

**topics:** answer, base, change, commit, count, fields, give, head, line-count, output, prints, run, script, string, table, yourself



## benchmark/tasks/T8-dangling-link/brief.md

_benchmark/tasks/T8-dangling-link/brief · benchmark/tasks/T8 dangling link/brief_

**topics:** acceptance, cause, change, changes, commit, criteria, fails, fault, fewest, fixes, make, pass, passes, smallest



## blank-env-values.md

_blank-env-values · blank env values_

**topics:** account, auto-verify, blank, bypass, configured, docker, email, empty, environ, environment, guard, instance, operator, opt-in, registration, send, smtp, unconfigured

- Why it kept happening
- What it cost
- The auth bypass, in detail
- The fix: a rule with teeth
- The exception, and why it is not a wart
- Verifying a change like this against Docker
- Three layers of guard, each added only after the next gap bit
- The transferable question
- Open: registration lockout when SMTP is unset (worse than the bypass)
- How the registration piece was resolved (2026-09-23/24)
- Why the opt-in, and what is not reachable
- OPEN — fold into the boot report when integration merges down
- Deploying this to a live instance
- A second finding from the same sweep
- Corrections to other docs
- Related

## branch-context-history.md

_branch-context-history · branch context history_

**topics:** boon, catalog, charter, cljs, falsifiable, gate, golden, grant, green, intent, lint, locks, phase, pool, registry, rotted, spine, subs

- (was) Branch Context: claude/zen-wright-04xhdz
- Purpose
- ⚓ Re-anchor — what this branch is founded on (don't lose the plot)
- Roadmap / TODO (live checklist — updated as work proceeds)
- Deferred follow-ups — HIGHLIGHT AT BRANCH CLOSE
- Workflow
- Handoff Notes
- Related Docs

## branch-inventory.md

_branch-inventory · branch inventory_

**topics:** ---, 2026-02-02, attached, branches, claude, contained, copied, develop, elsewhere, integration, landed, local-only, remote, rescued, src, superseded, tip, worktree

- Trunk (9)
- Release (1)
- Active (3)
- Unique work (11)
- Decide (4)
- Landed, held by a worktree (1)
- Contained, kept for a worktree or PR (8)
- Lives in another trunk (10)
- Unmerged, not triaged (27)
- claude/ content check (2026-11-09)
- Left alone locally
- Triage of unmerged non-claude branches (2026-11-29)
- Deleted
- 2026-11-29 (4 branches)
- 2026-11-19 (3 branches)
- 2026-11-09, fourth batch (1 claude branch)
- 2026-11-09, third batch (3 claude branches)
- 2026-11-09, second batch (5 claude branches)
- 2026-11-09 (5 claude branches)
- 2026-11-09 (1 claude branch)
- 2026-11-09 (28 branches)
- 2026-10-17 (1 branch)
- 2026-10-06 (65 branches)

## branch-md-2026-10-23.md

_branch-md-2026-10-23 · branch md 2026 10 23_

**topics:** 2026-10-06, 2026-10-08, branch, branches, coderabbit, commits, hold, hunks, merge, merged, patch, prs, push, release, rescue, reviews, summer, vetting

- Current state
- Summer Patch: where it stands (2026-10-08)
- The tree
- Fall Update leaves
- The picks framework — three strands, partly merged (2026-10-13)
- Deferred to the refactor — known, not yet owned
- Active sequence — do these in order
- 1. Land the #669 stale-filtered-list fix
- 2. Vet the roadmap that lives here
- 3. Add fix/custom-item-classification to it, then finish that branch
- 4. Only then, resume combing branches
- Agent tooling
- Rules
- Related

## branch-md-2026-12-02.md

_branch-md-2026-12-02 · branch md 2026 12 02_

**topics:** 101, 102, 2026-10-24, 2026-11-09, 2026-11-19, 2026-11-25, 2026-11-28, branch, branch-md-2026-10-23, dmv, kept, merged, owner, picture-link, release, someday, someday-roadmap, upstream

- Coverage list
- Releases (old lines 22-30)
- In flight, as listed (old lines 58-85)
- Refactor branches that went to integration (old lines 102-107)
- Done: the picture-link hotfix (old lines 156-183)
- Done: the picture-link hotfix (merged as #101, 7673e2f0d, 2026-11-28)
- Finished and settled items from "Someday" (old lines 187-194, 272-275)
- Active sequence, steps 1 and 3 (old lines 332-333, 338-347)

## branding-setup.md

_branding-setup · branding setup_

**topics:** 2026-11-16, artist, artist-links-and-referrer, branding, dmv, docker, email, emails, footer, fork, fork-customization, glow, links, public, settings-registry-and-boot-report, social, swarm, url

- Two ways a deployment brands itself
- How a value is read
- The values
- Browser side
- Adding a branding value
- Seeing the social links locally, and getting them to prod (2026-11-16)
- The landing page's pill row (owner, 2026-11-16)

## browser-probe-registration.md

_browser-probe-registration · browser probe registration_

**topics:** 2026-09-20, asserting, assertion, belt, caring, conventions, env, factored, guard, package, probe, probes, registering, runner, safeguards, sweep, untimed, var

- 1. The browser: findChrome(), not an env var
- 2. The output format is the assertion count
- 3. No baseline entry means the shortfall guard is off
- Two more the runner tells you about, if you read its output
- What good looks like

## builder-and-sheet-copies.md

_builder-and-sheet-copies · builder and sheet copies_

**topics:** 2026-10-15, 409, 410, autosave, builder, character, copy, draft, edit, edits, multi-tab-character-contamination, recorded, reply, save, sends, sheet, unsaved, version

- What was lost, proven on a real server
- The fix
- Why not a three-way merge here
- Still open

## builder-conversion-gallery.md

_builder-conversion-gallery · builder conversion gallery_

**topics:** ---, add-bar, assets, bespoke, builder-comparison, chip, chips, control, controls, conversion, form, gallery, height, jpg, mockup, row, rows, toggle

- Pair 1 — Language builder (tier 1): 21 lines → 1
- The code
- Pair 2 — Fighting Style builder (tier 2): flat fields → :rows
- Empty
- The same style authored — +1 AC, +2 attack, +2 damage
- Measured, not eyeballed
- What the comparison caught in my own work
- Pair 3 — Spell builder: 86 lines → 12, and the first :boolean
- What it needed that did not exist
- What the pin caught, which the form hid
- The regression this conversion shipped first, and the design pass
- Vertical rhythm, and the class-name collision behind it
- The layout is a GRID, because flexbox cannot align columns
- Two bugs this round, and one was in the measurement
- Re-measured like for like, on the corrected metric
- Three additions, each deliberate
- Balance pass
- On a phone
- The combo was invisible
- Every toggle is a chip
- Page stays beside the flags
- Still open on this pair
- Pair 4 — what a bespoke rows widget costs (not yet converted)
- Every builder — converted, and what the rest actually need
- The four things that would unlock all nine
- Encounter is not the tier-3 proof, and that is worth recording
- See also
- The design pass — three gaps, and the grouping question
- Does grouping help? Yes — one heading, not more boxes
- The three gaps
- What it looks like as effects are removed
- The grand tour — every content type, authored to used
- How much of this is reusable?
- Was the "easy render register" actually easy? — an accounting
- For a simple builder: yes, unambiguously
- For spell: no, and the line count says so
- What it cost the framework
- Was it confusing? In one specific place, yes
- What that implies for the remaining nine

## builder-disposition-audit.md

_builder-disposition-audit · builder disposition audit_

**topics:** ---, arm, bespoke, disposition, effect, extensible, feat, grant, legacy, monster, pool, race, registry, row, rows, shim, widget, widgets

- Legend
- Race — 152 lines, 19 widgets
- Subrace — 129 lines, 15 widgets
- Class — 268 lines, 15 widgets
- Subclass — 105 lines, 13 widgets
- Background — 46 lines, 11 widgets
- Monster — 233 lines, 12 widgets — a stat block, not a character
- ⚠️ REFRAMING (2026-09-08) — most of these are TEMPLATES with frozen parameters
- A THIRD shim class: frozen boolean → parameterized shape
- Templates carry the SENTENCE, and that is the PDF path
- OPEN — the scenario vocabulary: port tag->flag, do not invent
- What the six tables add up to
- Can the pools be registered? Yes — all four, today. Are they extensible? No, and that is fine.
- The 35 deletions — replacement and shim, one row each
- ⛔ Row 31 is not fixed-class-safe — measured 2026-09-13
- ⛔ And the fixed class is gated by silo too — measured 2026-09-13
- OMV (port/redesign-on-refactor)

## builder-form-schemas.md

_builder-form-schemas · builder form schemas_

**topics:** ---, 2026-06-15, bespoke, builders, compiler, creatures, feat, form, fragment, framework, june, node, schema, tier, titled, traits, type, widgets

- 0. Three tiers of content type
- 1–2a. The model and the field node
- 2b. Group node — PROPOSED, not built
- 3. HOW TO — only what is not in content-extensibility-framework.md §2e
- 4. Triggers are not conditions
- Conditions — the app evaluates these
- Triggers — the app CANNOT evaluate these
- 5. Reconstructing the existing builders
- Two gaps the survey found before any code was written
- Converting the rest
- 5b. The OVERLAP map — measured 2026-09-06
- The widgets that are already shared
- CORRECTION (2026-09-07): "implemented twice" conflated NAME with SHAPE
- The original finding: 27% understates it
- Per builder: how much is already shared
- What this changes about the plan
- 6. Track E — the plan (pulled forward 2026-09-05; status lives in roadmap.md)
- The unifying observation
- The :rows node — BUILT 2026-09-05 (this section kept as the design record)
- The :rows node — original design
- Phases (E0–E5) — the roadmap carries status; the acceptance tests are here
- The feat builder, proposed — code and picture
- What "good UX" means here, concretely
- 7. What this does NOT solve
- 8. Open questions

## building-a-class-from-builders.md

_building-a-class-from-builders · building a class from builders_

**topics:** artificer, builders, capability, cfg, companion, content-extensibility, d28, express, first-class, gap, infusions, int-mod, magic-item, multiselect, pool, profs, scaling, tool

- The capability witness — VERIFIED
- What a homebrew class/subclass can already express — VERIFIED
- Infusions ≈ the invocation/boon pool pattern — VERIFIED
- Feature-to-mechanism map (what's data entry vs a real gap)
- Validation rule (D28)

## built-character-representation.md

_built-character-representation · built character representation_

**topics:** -ref, accessor, body, character-validation, computed, deferred, entity, expressible, flat, literally, macro, plain, predicates, realized, spec, symbol, test-suite-state, writing

- One-liner
- How it actually works (verified)
- What this means for you
- The other half — WRITING against it, and why it needs a MACRO
- ?attr is not a variable — it is rewritten at compile time
- The consequence: a plain fn cannot read ?attrs
- The rules that follow
- Where it bit us (this session)
- Anchored in code

## character-heals.md

_character-heals · character heals_

**topics:** binding, character, characters, class, former, former-key, heal, healed, heals, indexes, key, misfiled, pick, plan-item-stable-identity, renamed, saved, spell-selection, toast

- The three things that happen when a character loads
- Where heals run
- What a heal will and will not do
- The spell-selection heal
- The class binding report
- Not covered: account-saved custom magic items
- Tracing a heal
- Tests
- History

## character-image-routes.md

_character-image-routes · character image routes_

**topics:** 393, acao, advice, bearing, browser, clipboard, curl, egress, host, hosts, image, picture, pinterest, proxy, server, thumbnail, url, urls

- The rule that decides everything
- Measured, with real URLs
- Trap 1: an invented URL proves nothing
- Trap 2: the ceiling was ours
- Reaching the real internet from a browser test
- What the browser cannot be made to do
- Ordering constraints that bite
- Interface rules these fields follow

## character-naming.md

_character-naming · character naming_

**topics:** ------, aasimar, blank, calishite, descriptive, dwarf, elf, generates, halfling, helper, human, label, manual, name, party, races, random, sex

- Problem
- Solution (implemented 2026-02-22)
- 1. Auto-save: Descriptive label
- 2. Manual save: Random name
- 3. Display fallback: Views helper
- Tracking "was the name set by the user?"
- Name Generator System
- Supported races
- Dispatch mechanism
- Fallback for unsupported races
- Helper function
- Key files

## character-rescue-console.md

_character-rescue-console · character rescue console_

**topics:** backup, bundle, colons, corruption, defences, delimiter, depth-aware, empty-keyword-corruption, healer, parties, repair, tool, transit, unpatched, unscoped, urls, user, xhr

- 1. When a console tool is the right answer
- 2. Triage: what the user actually reports
- 3. What the tool does
- Reading data that is, by definition, unreadable
- Stopping the crash
- Making the repair permanent
- Saying what actually went wrong
- 4. Gotchas that cost real time
- 5. Verifying a tool like this
- 6. Adapting it for a different corruption
- Provenance

## character-rescue.md

_character-rescue · character rescue_

**topics:** 100, 2026-10-16, browser-only, character, draft, invalid, ledger, owner, pick, r10, remove, repair, rescue, retracts, save, selection, stored, view

- The ledger: the Character data page (decided 2026-10-06; commits 1 and 2 built)
- Save replaces an invalid character (fixed 2026-10-08: same id)
- Settled by test (phase 1, 2026-10-06)
- Why
- The principle: an emergency path at the bottom, nicer layers on top
- Layer 1 spec: the shared picks namespace (decided 2026-10-04)
- Layer 0: the hatch finds the player
- Precedents to build on, not beside (D29)
- Limits, stated up front
- Plan, in order (owner, 2026-10-14)
- After the plan: ideas, not scheduled
- Open, for the owner
- Decided
- History
- Notes folded from the PDF export and player-UI work (2026-11)

## character-validation.md

_character-validation · character validation_

**topics:** built-character-representation, character, charter, computed, entity-val-aware, falsifiable, guard, intent, malformed, modern, modernization, own-branch, realized, representation, retired, spec, test-suite-state, validation

- The intent worth keeping (do not lose this)
- History (verified)
- Why it can't be revived verbatim (verified)
- Charter — the modern replacement (PROPOSAL)
- Disposition of the broken test

## ci-signal-plan.md

_ci-signal-plan · ci signal plan_

**topics:** 2026-11-24, 2026-11-26, allowance, baseline, billing, dev, dmv, failed, job, lock, maven, min, pre-push, push, ran, scan, skipped, workflow

- The owner's rule
- What set it off
- The work, by state
- 2. A clear signal when CI did not start
- 3. Guards in the pre-push hook
- 5. Intentional holds
- 6. The lint ratchet
- 7. No job hangs (2026-11-26)
- Notes folded from the PDF export and player-UI work (2026-11)

## class-builder-extraction-plan.md

_class-builder-extraction-plan · class builder extraction plan_

**topics:** big-bang, builder, class-builder-first, class-builder-only, decomposition, extract, extraction, helpers, imports, incremental, mainline, monolith, moves, repoint, shared, starting-equipment, toolkit, toolkit-first

- Why this shape (the lesson from refactor/views-extraction)
- Starting reality (differs from the dead branch's assumption)
- What moves vs what it imports
- Circular-dependency rule (non-negotiable)
- Steps
- Sequencing decision to make at step 1
- What NOT to do
- Prereq

## class-feature-catalogue.md

_class-feature-catalogue · class feature catalogue_

**topics:** arcanum, arts, attack, aura, auto-features, bardic, destroy, divine, inspiration, jack, lay, level, level-schedule, monk, multi-part, scaling, sorcery, undead

- The 12 classes (option fn line; distinct auto-features; notable shape)
- Cross-cutting findings — the "odd cases" the registry/compiler must handle
- What this means for the build order (refines the roadmap)
- NOT-EXPLORED (flagged)

## class-features-and-mechanization.md

_class-features-and-mechanization · class features and mechanization_

**topics:** attack, cfg, data-addressable, dice, feature, features, fighter, filterable, indomitable, pools, registry, rogue, roller, scaling, sneak, surge, user-reported, wind

- How a class + its features are structured — VERIFIED (fighter, rogue read)
- Two kinds of feature "mechanics" — VERIFIED
- The rolling layer — VERIFIED (corrects an earlier wrong claim)
- Use/resource counters — VERIFIED
- The mechanization ceiling (where "make it real, not text" stops)
- Shared values a feature can use — VERIFIED 2026-10-19
- The code-capture catch — VERIFIED (the thing that makes the registry non-trivial)
- Design direction for centralizing features — DESIGN (not built)
- NOT-EXPLORED / to verify before sizing

## class-proficiency-flags.md

_class-proficiency-flags · class proficiency flags_

**topics:** armor, class, cleaner, clearer, export, fighter, flags, granted, maps, multiclassing, pair, proficiency, proficient, shields, special-case, srd, starting, starting-class

- Who reads it, and how
- A clearer shape (refactor, not started)

## claude-branch-triage.md

_claude-branch-triage · claude branch triage_

**topics:** 171, 2026-01-17, 2026-02-02, 2026-06-10, 2026-09-12, blob, branch, branches, byte-identical, defs, elsewhere, reachability, robe, salvage, shas, superseded, tip, unique

- How this was established, and why reachability was not enough
- Corrections to the starting premise
- The one finding worth acting on
- What is already fixed, so don't re-derive it
- Verdicts
- Already merged into integration — reachability says otherwise (4)
- Superseded — content verified elsewhere (5)
- Salvage — 0 matches anywhere (11)
- Salvage — partial matches, unique core (5 branches, 4 rows)
- Discard (12)
- What is not known
- Revisions

## claude-files-in-branch-history.md

_claude-files-in-branch-history · claude files in branch history_

**topics:** 09-06, 110, 2026-10-23, 2026-10-24, agents, branch, branches, citations, cleaned, commit, commits, develop, forced, history, leaks, session, shas, tip

- What leaked
- Done
- Decided: no more rewrites (owner, 2026-10-24)
- How (the perf/entity-build run, for reference)
- The guard (built 2026-10-24)

## client-ip-behind-proxies.md

_client-ip-behind-proxies · client ip behind proxies_

**topics:** 2026-10-22, address, addresses, client-controlled, cloudflare, deployment, edge, minute, mistyping, nginx, per-address, players, proxy, sign-in, sign-up, spray, traefik, trust

- The finding
- What it does on the live site
- What a fix must decide (owner)

## cljs-headless-harness.md

_cljs-headless-harness · cljs headless harness_

**topics:** auto-test, backend, case-sensitive, dom, driver, floating-asi, harmlessly, harness, headless, html, mode, per-test, race-builder, recipe, rooted, runs, totals, widget

- Build it
- Two ways to run (they differ — pick deliberately)
- Known-good baseline — 2026-09-12: 370 tests / 1742 assertions, 0 failures, 0 errors
- Two things had the suite reporting nonsense, and neither was a test
- Running it from a code branch — four things that stop it (2026-09-13)
- Mode B did not emit the totals line; mode A did
- Gotchas worth remembering
- Full-app headless E2E — render and drive the REAL app UI (not the test build)
- Full content round-trip through the real UI (test/e2e/export-import-use.js)
- Driving interactions (done — committed as test/e2e/race-builder-asi.js)
- Driving the character builder — three gotchas that each cost a debugging pass

## code-comment-style.md

_code-comment-style · code comment style_

**topics:** abbreviations, backstory, categories, ceremony, codetags, coined, comments, concise, density, docstring, earns, jsdoc, justification, length, narration, non-obvious, resort, symbol

- Docstrings carry the what
- Inline ;; comments carry the why — but only when it's a constraint
- Density earns length — but only in genuinely confusing cases
- Relating scattered code
- Quick checklist

## content-extensibility-compatibility.md

_content-extensibility-compatibility · content extensibility compatibility_

**topics:** call-sites, catalog, catalogs, characters, content-extensibility, contract, existing, exported, formats, hosted, invariant, invariants, keys, nets, non-additive, selection, selection-key, strict-entity

- 1. Persisted formats (verified)
- 1a. orcbrew / plugins (homebrew libraries)
- 1b. Character (strict entity)
- 1c. localStorage
- 1d. Backend
- 2. Who owns what
- 3. Hard invariants (non-negotiable)
- 4. Proposal assessment against the invariants
- Layer 1 — content-type registry: compatibility-neutral
- Layer 2 — catalogs/grants: safe if derived, not reformatted
- 5. Specific risk surfaces (verified)
- 6. Existing safety nets (lean on these, don't reinvent)
- 7. Migration & rollback posture
- Related

## content-extensibility-decisions.md

_content-extensibility-decisions · content extensibility decisions_

**topics:** bespoke, boilerplate, catalog, catalogs, d12, d16, d17, d17b, d19, d23, factories, flexibility, grant, indirection, pool, re-derivation, readability, rejected

- Status at a glance
- Part 1 — How the thinking evolved (audit)
- Part 2 — Decision summary
- Part 3 — Late decisions (deflation; these scaled back D2/D3 — but were themselves RE-CENTERED by Part 4)
- Part 4 — Re-centering (these restore the capability D12–D16 over-deflated)
- Part 5 — Mechanization, class features, spell slots (the expansion)

## content-extensibility-direction.md

_content-extensibility-direction · content extensibility direction_

**topics:** ancestry, bespoke, descriptor, draconic, field, ftd, grant, maintainability, metadata, page-map, parametric, per-type, pool, pools, primitive, registry, vocabulary, wiring

- Why the re-centering (don't misread the deflation)
- The one principle (a constraint, not a ceiling)
- The engine ALREADY supports mix-and-match. The gap is the AUTHORING layer.
- The spine: two words — POOL and GRANT
- Variants — designed in NOW, built LATER (a real pin with a real constraint)
- Maintainability — the GATING requirement (easier to add tooling, not harder)
- Sequencing — flat pools before rich pools
- Next steps (goal: STABILIZE while adding features)
- Validation against official expansion (Fizban's Treasury of Dragons, FTD)
- Builder FORMS are data, not "irreducible per-type work" (109b5dd0)
- Draconic-ancestry builder — DONE end-to-end (0aca6113)
- Foundation: registry DRIVES the layers (the real "fewer files" fix)
- NEXT levers (pick per value)
- PINS (designed-in-now, built-later — do not let these get refactored away)
- Landed since this doc's last revision (2026-09) — read these, don't re-derive
- What already stands (don't redo)
- Deferred — own branch (surface at branch close)

## content-extensibility-e2e.md

_content-extensibility-e2e · content extensibility e2e_

**topics:** appears, backend, behaviors, boon, catalog, checklist, confirm, console, errors, f12, gate, homebrew, name-keyword, pact, phase, phases, read-seams, spell-selection

- Setup (use the project's standard dev flow)
- Checks
- A. ClojureScript test suite (the JVM gate skips this)
- B. Catalog read-seams — behavior must be UNCHANGED (Phases 1–3b)
- C. name-keyword fix (merged in)
- D. Backward compatibility (non-negotiable — do not skip)
- Feedback format
- What is NOT in scope here

## content-extensibility-framework.md

_content-extensibility-framework · content extensibility framework_

**topics:** ancestry, builder-item, d22, draconic, entry, events, form, framework, generated, grant, irreducible, loops, macro, pool, pools, registry, routes, type

- 1. The mental model (start here)
- 2. The Builder Framework (registry-driven wiring)
- 2a. The single source: contenttypes
- 2b. What's generated from the registry — CURRENT STATUS
- 2c. The wiring HOFs (the trusted thick parts the loops compose)
- 2d. Conventions (agents: follow these exactly)
- 2e. HOW TO ADD A HOMEBREW CONTENT TYPE (current state)
- 3. The Composition layer (pool + grant)
- 3a. Pool
- 3b. Grant
- 3c. Mechanics as data
- 3c′. Where the cost lives — authored-data shape is never a runtime cost
- 3d. Worked example — draconic ancestry (the proven slice)
- 3e. How to add a pool / a grant
- 4. Invariants & gotchas (agents: violating these breaks user data or the framework)
- 5. Verifying changes
- 6. Map of the docs
- MEASURED: the macro does not affect reactivity
- Route trees: /pages/ vs root

## content-extensibility-plan.md

_content-extensibility-plan · content extensibility plan_

**topics:** catalog, compatibility, content-extensibility, content-extensibility-compatibility, content-extensibility-decisions, existing, gate, goal, golden, green, loosen, phase, phases, registry, revert, snapshots, stop, warlock

- Golden rules (read before doing anything)
- The verification gate (exact commands)
- Phase 0 — Build the safety net (no production code)
- Phase 1 — Generic option injector, proven on subraces
- Phase 2 — Migrate subclasses onto the injector
- Phase 3 — Boons and invocations onto grants (the risky migration)
- Phase 4 — Layer 1 content-type registry (independent track; micro-steps)
- Phase 5 — New capability: dragonborn lineage (only after 1–4)
- Stop-and-ask triggers (summary)
- Two standing rules for the catalog/grant phases (3c onward)
- Do NOT
- References

## content-extensibility.md

_content-extensibility · content extensibility_

**topics:** 8-input, 893, 945, boons, bucket-by-key, catalog, catalogs, content-extensibility-compatibility, content-extensibility-decisions, content-extensibility-plan, cross-links, homebrew-builders, parent, positional, route-registration, spa-routing-architecture, views-builders-split, warlock

- The problem
- Current cross-links (verified from code)
- Proposed direction (design — not implemented)
- Layer 1 — content-type registry
- Layer 2 — type-addressed option catalogs + grants
- Suggested next step
- Related

## content-naming-style.md

_content-naming-style · content naming style_

**topics:** 2026-10-09, blowgun, capitalise, crossbow, gear, hammer, healing, light, lord, mistletoe, needle, nouns, open5e, open5e-upstream-notes, potion, re-capitalised, sprig, title

- The rule
- Where it stands (measured 2026-10-09)
- Why

## content-tiers-and-key-resolution.md

_content-tiers-and-key-resolution · content tiers and key resolution_

**topics:** dedup, disable, disable-based, disabled, duplicate-key, example, fork, item-level, nondeterministic, nondeterministic-override, notify, override, owned, per-account, prereq, same-key, variant, versioned

- 0. The one idea that ties it together
- 1. Duplicate-key behavior today (VERIFIED — summary; full map in key-collision-behavior.md)
- Should the pool types be "fixed" to dedup by key? (answer: no)
- 2. Duplicate-key resolution mechanism (DESIGN)
- 3. Content provenance tiers (DESIGN)
- 4. Example content: versioned, self-updating (DESIGN)
- Version reconciliation of a forked variant (DESIGN — build LAST)
- 5. Library-management UX (DESIGN — the "next important part")
- 6. Move / copy content between sources (DESIGN)
- 7. Suggested branch decomposition (DESIGN)
- Open decisions

## content-to-character-pipeline.md

_content-to-character-pipeline · content to character pipeline_

**topics:** 143, 1588, 168, 2026-09-15, 4143, assembly, authored, built-character-representation, built-in, content-extensibility-framework, decision-vocabulary, fns, habit, hidden-selection-picks, machinery, silo, stage, stages

- The five stages
- What each file actually is
- Where to make a change
- Two things that bite across stages
- A note on the namespace inventory
- Related

## copilot-agents.md

_copilot-agents · copilot agents_

**topics:** agent, agents, chat, claude, commit-msg, copilot, custom-instructions-reference, finishing, folder, git, gpg, hooks, nested-project-instructions, prompt, task, visualstudio, workspace, worktree

- What carries over, and what does not
- One-time setup in VS Code
- Every new worktree
- The prompt

## custom-content-lifecycle.md

_custom-content-lifecycle · custom content lifecycle_

**topics:** 2118, 2195, 264, 2745, 353, background, completely, content, custom, factory, genuine, inline, localstorage, missing-content, resolves, server-backed, store, upload

- A — Inline "Custom" option (name-only, per-character)
- B — Full builders (real, reusable, exportable library entries)
- C — Magic items (server-backed, a third store)
- Missing-content reconciliation and why inline :custom was false-flagged
- Known weakness (follow-up)
- Code map

## data-safety-layers.md

_data-safety-layers · data safety layers_

**topics:** defensive, fan-out, garbage, hand-edited, harden, heal, healing, invariant, junk, malformed, meaningful, prevent, reintroduce, repair, robust, self-healing, skip, surface

- The four layers (preference order)
- The rule that picks between them
- Worked examples (this codebase)
- Anti-patterns
- Tracked follow-ups
- See also

## datomic-backups.md

_datomic-backups · datomic backups_

**topics:** 2026-11-18, 7482, 7745, backup, backups, checksum, database, datomic, folder, month, offline, peer, postgres, restore, root-owned, sql, transactor, zip

- Traps (verified)
- What was tested (isolated stack, 5k entities)
- CodeRabbit round three (2026-11-18, #89)
- Datomic 1.0.7482 to 1.0.7745 (verified 2026-11-18, #89)
- Postgres storage and monthly rotation (2026-11-18, #89)
- Review fixes (2026-11-19, #89)

## datomic-crash-analysis.md

_datomic-crash-analysis · datomic crash analysis_

**topics:** config, contention, crash, crashes, datomic, feb, flush, heartbeat, lock, log, memoryindex, observed, postgres, speculation, threshold, transactor, unvalidated, write

- Active transactor configuration (verified from log startup lines)
- Crash mechanism — verified
- GC role — verified not sufficient alone
- Crash frequency — verified
- Schema noHistory status — verified, no action needed
- writeConcurrency=4 is actively harmful with H2
- Increasing heartbeat interval — not recommended
- Recovery time
- Fix options
- What the error emails reveal about this (relation to P1–P18 analysis)

## decision-already-held-resolution.md

_decision-already-held-resolution · decision already held resolution_

**topics:** background, compiler, courtier, elegant, expertise, grant, iron, mind, observant, pick, pool, proficiency, replacement, resolution, resolutions, skill, terseness, xphb

- The question
- What the published rules actually do
- Decision
- Pseudocode
- Terseness: :keys, not a row per key
- :prereq-fn — the same field, needed twice
- Before and after
- What that actually moves
- The addressing gate — RUN, and it passes
- But the pick outlives its justification
- Open

## decision-cr-representation.md

_decision-cr-representation · decision cr representation_

**topics:** double, doubles, extras, formatter, formatters, fractional, jvm, literals, monster, moon, notation, numeric, ratio, ratios, representation, representations, sentence, sort

- The short answer
- What exists — VERIFIED, not recalled
- The trap, which is latent rather than live
- The recommendation, and why
- What changes
- What does not change
- Spelled out, site by site
- Why the current encoding exists - VERIFIED from history
- Knock-on effects - checked, not assumed
- Risk
- What this does not settle

## decision-gate-hidden-picks.md

_decision-gate-hidden-picks · decision gate hidden picks_

**topics:** caller-supplied, chosen, concatenation, condition, decision-already-held-resolution, filter, gate, hidden-selection-picks, modifier, mug, multiclass, nine, notice, player, sites, skill, two-pass, uncharacterized

- Decision
- The trace closes: there is no unknown family
- The real diagnosis: the same rule, implemented twice, one of them wrong
- Where the gate goes — REVISED
- The efficiency this branch already buys
- It is a filter for 7 of 9 sites — RETRACTED fixed-point claim
- The mug does not cover this
- The paper trail: a new attribute, not an existing text field
- Scope
- Related

## decision-vocabulary.md

_decision-vocabulary · decision vocabulary_

**topics:** asi, caster, choices, cross-silo, custom, feat-only, grant, innate, prereqs, prof, rich, spell, spell-choice, spellcasting, subclass, sustainability, vocab, vocabulary

- Compile paths (load-time: decision data → content), verified
- :props has TWO sides
- :ability-increases → ASI (fixed OR choice) — FEAT ✅
- :prereqs / :path-prereqs → feat-prereqs — FEAT, LIMITED vocab ✅
- :spells → spell-modifiers — FIXED known spells ✅
- :spellcasting → spellcasting-template — CLASSES, full caster, custom list ✅
- :level-modifiers → level-modifier — SECOND grant vocabulary (classes/subclasses), incl. :spell ✅
- ⚠️ CORRECTION (this doc was wrong before) — subclass spellcasting IS gated
- TWO PARALLEL grant vocabularies — overlapping, divergent (the real duplication) ⚠️
- :level-selections → level-selection — TEXT-trait choices only ⚠️
- Resources (Axis B) — NO homebrew data path ✅ (confirmed gap)
- Backward trace (the CORRECT method) — verified per silo: builder form → assembly fn
- Feat — feat-builder (views :5264) → feat-option-from-cfg (options.cljc:3396) ✅ rich
- Race — race-builder (views :6219) → race-option (options.cljc:2210) ✅ rich
- Subclass — subclass-builder (views :5946) → make-levels (spellsubs.cljs:382) ✅ rich
- Class — class-builder (views :5643) → level-option (options.cljc:2771) ✅ rich (with a plugin gap)
- Subrace — subrace-builder (views :6090) → subrace-option (options.cljc:1984) ✅ rich (≈ race)
- Background — background-builder (views :6368) → background-option (options.cljc:2456) ✅ minimal
- Simple types (boon/invocation/language/…) → simple-content-builder (views :6547) ✅ descriptive
- SHARPENED duplication finding — grant types live in up to FOUR places
- Cross-silo capability table — REBUILT from the backward builder→assembly trace ✅
- What's genuinely missing (the creator vision → gaps)
- Sustainability note
- Status / next cycles

## declarative-grant-vocabulary.md

_declarative-grant-vocabulary · declarative grant vocabulary_

**topics:** and-list, cantrips, choice, compound, creator, dependent, descriptive, filters, grant, idiomatic, layer-a, mis-attribution, progression, repeatable, select, spell, two-level, vocabulary

- Two layers, kept separate (agreed)
- The vocabulary (DESIGN)
- Analysis — does it work for the real spell patterns?
- Compound grants — "pick 2 cantrips and a 1st-level spell" (the canonical case)
- Scope decisions
- Backward compatibility (hard requirement)
- Sequencing (agreed)
- Status of the earlier flags (updated)
- Idiomatic check (Clojure/Reagent)

## demo-content-tier.md

_demo-content-tier · demo content tier_

**topics:** base, content, content-lookup, copy, copy-on-edit, demo, diff, emitter, example, frozen, golden, graduation, pack, per-device, recipe, tier, variant, viable

- Goal
- Builds on the current content model
- Decision: copy-on-edit + a provenance breadcrumb (NOT a live diff)
- Why copy, not a diff/override
- Status — Phase 1 built and verified
- Build mechanism (settled)
- Decided (were open)
- Still open
- Separate, bigger feature — variant rules (do NOT fuse this in)

## dependency-alerts.md

_dependency-alerts · dependency alerts_

**topics:** 2026-11-18, 2026-11-20, alert, alerts, critical, dependabot, high, jars, jetty, jline, jsoup, libraries, low, netty, rebel-readline, repl, rewrite-clj, scan

- Where the alerts come from
- Triage, 2026-11-18
- The PR scan: scripts/security-scan.sh (2026-11-18, #89)
- Pinning Netty: include the native jars
- Status 2026-11-20
- After the release (2026-11-20, #91)
- Notes folded from the PDF export and player-UI work (2026-11)

## dev-tooling-decisions.md

_dev-tooling-decisions · dev tooling decisions_

**topics:** 2026-stack-modernization, 3449, 9500, best-practice, cli, config, consolidation, csp, datomic, dev-setup, figwheel, init, java, organizational, port, profile, repl, responsibilities

- user.clj Consolidation Pattern
- Current State (as of breaking/2026-stack-modernization)
- Planned Consolidation
- Leiningen Profile: :init-db
- dev-setup.sh
- Current State
- Decision
- config.clj as SSOT
- What It Contains
- Figwheel Port
- CI Java Version

## dmv-premerge.md

_dmv-premerge · dmv premerge_

**topics:** access, address, agents, belong, details, dmv, gitea, history, integration, moved, pre-merge, pre-merges, pre-merging, private, public, repo, repository, worktree



## dmv-production-changes.md

_dmv-production-changes · dmv production changes_

**topics:** agents, analysis, belong, deployment, details, dmv, gitea, including, issues, known, pre-merge, private, production, public, repo, repository, security, worktree



## docker-image-releases.md

_docker-image-releases · docker image releases_

**topics:** 2025-09-11, 2026-02-19, 2026-11-07, 2026-11-18, cve-2026-114938, dev-deploy, dmv, dmv-premerge, docker, hub, images, newest, publishing, secrets, set-up, tag, upstream, workflow

- How it works
- State on 2026-11-18
- DMV

## docker-infrastructure.md

_docker-infrastructure · docker infrastructure_

**topics:** 128m, 1gb, 512m, alpine, busybox, chown, docker, envsubst, hangs, healthcheck, index-max, peers, sed, subprocess, swarm, transactor, uberjar, wget

- Key Decisions
- host=datomic (not 0.0.0.0)
- Jetty binds 0.0.0.0 in prod
- Option C hybrid template for transactor.properties
- Healthcheck: /health + 127.0.0.1
- 3-step uberjar build
- DO NOT (verified by failure)
- File Inventory
- Verified Facts
- See Also

## docker-security-decisions.md

_docker-security-decisions · docker security decisions_

**topics:** bind, breaks, compose, container, datomic, decision, docker, dockerfile, healthcheck, host, mounts, nginx, ownership, password, port, reverted, sed, transactor

- Non-Root Containers (Entrypoint-Chown-Drop)
- sed Replacement Escaping
- Log Directory: /log Not /logs
- File Permissions (chmod 600)
- .dockerignore Secrets Exclusion
- Dynamic PORT Across All Services
- DATOMICURL Password Sync Validation
- CSPPOLICY / DEVMODE Passthrough
- VOLUME Declarations
- See Also

## docker-setup-flow.md

_docker-setup-flow · docker setup flow_

**topics:** auto, compose, datomic, deploy, docker, docker-compose, env, false, file-based, generate, interactive, modes, password, prompts, secrets, swarm, upgrade, yaml

- Flag Parsing (line ~548)
- Conflict Check (line ~583)
- Mode Execution Order (after refactor)
- 1. --check (line ~600)
- 2. --secrets standalone (line ~710)
- 3. --swarm standalone (line ~789)
- 4. --build alone (line ~898)
- 5. --up (line ~935)
- 6. --upgrade (line ~1013)
- 7. Fresh Install / Main (line ~1338)
- Composable Flag Combinations
- Shared Helpers (line ~33-502)
- generateenv() — unified auto/interactive
- switchtransactorhost(mode)
- read -rp + set -e
- Error Recovery
- Test Infrastructure

## docker-swarm-compat.md

_docker-swarm-compat · docker swarm compat_

**topics:** cli, codespaces, compose, datomic, deploy, dns, docker, host, incompatibilities, nginx, outputs, service, specification, stack, swarm, task, vip, yaml

- Context
- Solution
- Known Incompatibilities
- Why not use strict v3 format?
- docker stack config — not a solution
- Ports: keep quotes in compose.yaml
- Swarm Runtime Gotchas
- nginx upstream DNS
- Datomic TRANSACTORHOST and ALTHOST
- Regenerating a stack (./run --swarm on an existing file)
- Compose teardown before Swarm init
- Codespaces limitation
- Environment tested on
- Docker releases (owner, confirmed 2026-11-01)

## docker-testing-guide.md

_docker-testing-guide · docker testing guide_

**topics:** 443, admin, backup, codespaces, compose, daemon, deploy, docker, env, healthy, password, pipe, piped, script, secrets, smoke, swarm, wipe

- Automated Tests (No Docker Daemon)
- Fixtures (test/docker/fixtures/)
- Adding a test
- Reset Script
- H2 Database Prompt
- Manual Smoke Test — Compose Path
- Manual Smoke Test — Swarm Path
- Gotchas & Workarounds
- env -u DATOMICURL is required in Codespaces
- Port 443 not auto-forwarded in Codespaces
- Login is /login, not /api/login
- Character save is transit, not JSON
- H2 password lock-in
- docker compose up --build vs docker compose build + docker compose up
- --build --up without --swarm
- Swarm jq null-stripping must be last
- read -rp in piped/non-interactive mode
- docker secret create output leaks
- Transactor template has two host lines
- Test output capture pattern
- docker-user.sh init needs all containers healthy
- Swarm deploy needs jq
- Test Loop Checklist

## documentation-discipline.md

_documentation-discipline · documentation discipline_

**topics:** about, agent, audit, before-you-start, claim, comment, comments, confident, docstring, docstrings, generator, history, irreducible, ledger, narrative, say, topic, wrong

- What earns a doc
- Verify, don't remember
- Claims must be proven, not asserted
- Update in place; record reversals separately
- Correct a wrong doc when you find it, not later
- The other trigger: docs your change just made wrong
- The exceptions — when "nearly always" is not "always"
- Structure: current truth first, audit trail last
- Docstrings are SPEC, not prose
- Docstring what you touch
- Moving a docs/ page into docs/kb
- Index it or it is invisible
- What counts as a KB doc: one enumeration, shared
- Do not invent a section to home an orphan
- Say what is not known
- Arm the hooks
- Audit history
- 2026-09-05 — full KB audit (45 docs, ~7,700 lines)
- Surfacing review lessons where they are needed (2026-09-07)
- The two obvious objections, answered
- Notes folded from the PDF export and player-UI work (2026-11)

## documentation-tenets.md

_documentation-tenets · documentation tenets_

**topics:** chose, commit, conclusion, cost, dense, docs-only, instrument, investigation, narrate, per-change, readme, rediscovering, reminder, standing, tenets, tradeoff, unioning, verification-discipline

- The tenets
- What belongs here
- The reminder hook
- Related

## dropdown-value-coercion.md

_dropdown-value-coercion · dropdown value coercion_

**topics:** asi, caller, coerce, coercion, d32, floating-asi, forget, handed, index-round-trip, merge-base, mistake, numeric, occurrence, per-caller, primitive, prior, string, widget

- The discrepancy (what bit us)
- Root cause (general, not specific to ASI)
- This bug class has bitten this branch TWICE (provenance, git-verified)
- The fix — :typed? (the template that makes the mistake impossible)
- Numbers already have a typed input — number-field
- Guard / convergence rule

## duplicate-key-durability-roadmap.md

_duplicate-key-durability-roadmap · duplicate key durability roadmap_

**topics:** abbreviation, bulk, characters, dash, derivation, item, key, orphans, rebind, relink, renames, repair, rung, save, shim, trailing, trim, trimming

- The problem, stated properly
- The invariant to establish
- The layers
- Build order
- Prerequisite
- Open questions
- Attempted 2026-09-07: trimming name-to-kw. Reverted. Read this first.
- The shim that unblocks it (user's design, not built)
- Where trimming belongs, and where it does not
- Fixing characters forward: lazy, with an eager count
- Built 2026-09-07 (integration 0790b3cd)
- What the paks turned out to contain
- Residual, accepted knowingly
- Built 2026-09-07 (integration 4b61904b, corrected in b4dcd595): layer C
- The rule this settled, worth keeping
- Remaining
- The resolution ladder
- Rung 2: former-keys (user's idea, not built)
- Rung 4: inline relink (designed in RECONCILIATION-LOG, not built)
- What this does to the count question
- Built 2026-09-08 (integration f0896b60): rung 2, former keys
- CLJS tests DO run, and the runner already existed
- Built 2026-09-08 (integration): A, the section 6 answer, and self-healing
- A -- source abbreviation into :key and :name
- Section 6's [UNVERIFIED]: detected, not repaired
- Heals are no longer silent or disposable
- :parked never existed
- class-binding-report

## e2e-logged-in-sessions.md

_e2e-logged-in-sessions · e2e logged in sessions_

**topics:** 2026-09-13, cljs-headless-harness, credentials, e2e-boot, fast-browser-probes, helper, journey, kaylee, logged-in, login, scenarios, script, seeding, seeds, server, suite, suites, testing-infrastructure

- The credentials
- The one command
- Which harness for what
- Logging in from a probe — use the one that already exists
- Why that helper is invisible: two different suites share one filename
- Naming convention for scripts/e2e/
- The four facts behind those seven lines
- An assertion trap, if you add checks
- Seeding a session in localStorage does not work
- What CLAUDE.md says about this is wrong
- Related
- Revisions

## e2e-runner.md

_e2e-runner · e2e runner_

**topics:** 8890, 8891, batch, bundle, busy, min, port, probe, probes, production, profile, run, runner, server, servers, suite, suites, worktree

- The rule
- Production is the default
- Reading a result
- Servers, parallel tests, and what a run costs
- Local servers and environment traps
- Known failures
- Two failures that were the tests, not the app (fixed 2026-10-03, PR #43)
- Fresh-server suites run beside each other (2026-10-05, PR #51)
- Probes kept for reuse (scripts/research/e2e-probes/)
- Still open
- Notes folded from the PDF export and player-UI work (2026-11)

## edition-drift.md

_edition-drift · edition drift_

**topics:** 2014, 2024, 5etools, attack, crossbow, dual, eligibility, feat, fighting, light, melee, non-two-handed, off-hand, one-handed, property, two-weapon, weapon, wielder

- Two-weapon fighting, side by side
- What each difference costs us
- Two data traps found while checking
- The general lesson
- Provenance

## email-preferences-implementation.md

_email-preferences-implementation · email preferences implementation_

**topics:** 4-arg, can-spam, datomic, echoing, email, emails, endpoint, function, jwt, marketing, preferences, re-read, response, token, transact, transaction, transactional, unsubscribe

- Architecture
- Datomic Schema
- JWT Unsubscribe Tokens
- How send-updates? Is Used
- User-Facing Controls
- DMV Arity Bug (Fixed)
- Fork File Organization
- Files That Required Require Updates (9 consumers)
- social-links-footer Pattern
- PUT /user Endpoint
- Gotcha: Re-Read After Transact
- Test Infrastructure

## empty-keyword-corruption.md

_empty-keyword-corruption · empty keyword corruption_

**topics:** 196-line, 2026-09-12, already-corrupt, apostrophes, character-rescue-console, cljs-http, defences, defends, detonation, edn, go-loop, keyword-trap-name-repair, loader, non-word, rescued, root-caused, throw, token

- The failure
- The two defences, and where they are
- If someone is hitting this right now
- Related but different
- Provenance
- Revisions

## entity-options-architecture.md

_entity-options-architecture · entity options architecture_

**topics:** autosave-fx, coast, determines, equipment-subs, feat, feats, kw-path, multi-select, nested, nesting, plugin, plugins, quantity, rain-junkie, single-select, subscribe, subscription, vector

- Character Entity Structure
- Single-select → MAP (no vector index in path)
- Multi-select → VECTOR (indexed in path)
- What determines single vs multi?
- Path Generation via traverse-nested
- Namespace Load Order (core.cljs)
- autosave-fx Template Cache
- Content Source: SRD vs Plugins
- Feat Storage — Two Locations
- 1. Top-level :feats selection (multi-select vector)
- 2. Class-level :asi-or-feat (single-select under level)
- Content reconciliation detection
- Test Character (Datomic entity 17592186045779)
- Equipment Storage: Map vs Vector (sequential?)
- Impact: duplicate items overwrite
- Modifier types (modifiers.cljc)
- Quantity field exists but is underused
- Subscription merge assumes maps
- Selection Nesting: Template vs Builder Gap
- Verified: template layer supports arbitrary nesting
- Verified: homebrew builder doesn't expose nesting
- Key Files

## env-and-auth.md

_env-and-auth · env and auth_

**topics:** 2026-10-19, 500, auth, authenticated, clj, compose, dev, dev-mode, env, jwt, prod, profile, shell, signature, sourcing, token, uncommented, vars

- How env vars are loaded
- 1. ./menu and ./scripts/start.sh
- 2. lein repl / lein run (direct)
- 2b. profiles.clj (local overrides, gitignored)
- 3. Docker / production
- Reading .env in the scripts: read, never run (2026-10-19)
- SIGNATURE (JWT secret)
- Where it's read (corrected 2026-10-19; this page said (environ/env :signature) in routes.clj)
- Dev default
- Bug history
- .lein-env Profile Switching and Prod Builds
- Profile :env maps in project.clj
- The overwrite chain
- Why java -jar target/orcpub.jar sometimes needs DEVMODE=false
- .env vs .lein-env — completely independent
- Correct prod launch chain
- lein build alias definition (project.clj)
- Auth flow
- Error diagnostics (routes.clj)
- Gotcha: (boolean "false") Is Truthy in Clojure
- Auth Token Canonical Path
- Key files
- The placeholder SIGNATURE is easy to leave in place (field report, 2026-09)
- ./run --secrets reads .env before the shell (analysed 2026-11-18)

## equipment-option-picker.md

_equipment-option-picker · equipment option picker_

**topics:** 12-row, 1541, 1637, 2422px, 306, cap, combobox, control, desktop, dismiss, dom, highlight, mobile, mounted, native, nodes, popover, rows

- Measured
- Why the Popover API and not the hand-rolled popover
- Reversal: the 12-row cap was wrong
- Tried and rejected: prefetch some rows, expand after open
- Browsing
- Defects found while building it, and the fixes
- Decoration, and what was left out
- Depth
- The other pickers
- The option-menu that isn't here any more
- Which controls are kept
- Verify

## equipment-parity.md

_equipment-parity · equipment parity_

**topics:** ammunition, app, armor, climber, damage, dash, die, equipment, gear, leather, longbow, net, open5e, rations, spiked, srd, studded, weapons

- How a difference is classified
- Findings (2026-10-15, against integration b8035afe4)
- The app-shape generator (2026-10-19)
- Gear, packs and quantities: seen in the app (2026-10-20)

## error-email-improvements.md

_error-email-improvements · error email improvements_

**topics:** crash, datomic, email, emails, error, example, exception, feb, fingerprint, frames, java, pedestal, pprint, request, scrubbed, stack, throttle, trace

- How error emails work today
- Known problems (from codebase review, before example analysis)
- Example emails
- Example 1 — Raw Jetty infrastructure stack
- Plan (current state)
- Send-error-email rewrite (email.clj)
- Docs updates
- Example 2 — Transactor unavailable during login (full email)
- Example 3 — H2 storage backend refused connection on GET /dnd/5e/items
- Example 4 — IllegalArgumentException: No matching clause during character save
- Pending examples
- Datomic crash root cause (from log analysis)
- Logs examined
- Pattern — confirmed across all crashes
- Frequency
- Why the container-restart wipes the log
- Fix options (out of scope for this PR, but should be tracked)
- Implementation guide (for the agent doing the work)
- Current state of email.clj
- routes.clj — already done
- docs/ERRORHANDLING.md — what to change
- docs/email-system.md — what to change
- Smoke test
- Commit message

## error-handling-import-validation.md

_error-handling-import-validation · error handling import validation_

**topics:** architecture, composite, css, decomposition, destructuring, error, extracted, findings, garden, grouped, handling, hof, instance, modal, re-frame, slide-out, subviews, validation

- Context
- What Was Built
- Core Features
- Architecture: handle-api-response HOF
- Architecture: Views Decomposition
- Architecture: Garden CSS Migration
- Review Findings Summary
- Redundant (str "literal") — 7 instances
- Bare destructuring outside let — 1 instance (bug)
- Test assertion argument order — 1 instance (bug)
- Silently non-testing test — 1 instance (upstream bug)
- Deferred Items
- Test Coverage
- Kondo Config

## expertise-areas.md

_expertise-areas · expertise areas_

**topics:** 2026-12-03, agent-harnesses, chat, client-ip-behind-proxies, cline, detail, dirs, dmv, docker-swarm-compat, expertise-chats, harness, kit, kits, owner, pdf-form-techniques, release-deploy-traps, ux-guide, writing-browser-tests

- Agent harnesses (Claude Code, Cline, Copilot)
- Release, deployment and DMV merges
- PDF export, PDF Options and the player sheet
- Inventory and kits
- Homebrew sources, keys and the reference lists
- Running origin/integration locally

## expertise-chats.md

_expertise-chats · expertise chats_

**topics:** 2026-11-08, 2026-12-01, 2026-12-02, area, cache, chat, chats, develop, expertise, expertise-areas, hook, knowledge, messages, nudge, sessions, tokens, transcript, uncovered

- Where the knowledge goes
- Loading by area, not by chat (2026-11-08)
- Auditing a chat for what the expertise file missed
- Graduating a file that has grown (2026-12-02)
- What keeps it working

## extras-definitions.md

_extras-definitions · extras definitions_

**topics:** capabilities, companion, conditions, copy, copy-on-adopt, creature, disjoint, enhancement, kind, per-creature, pet, plan-companions-and-wild-shape, promoted, promotion, ribbon, sidekick, statblock, wolf

- One record, capabilities toggled
- Copy-on-adopt, not reference
- What each kind needs
- Where state lives
- Decided here
- Still open

## fail-soft-rendering.md

_fail-soft-rendering · fail soft rendering_

**topics:** all-content, bad, bake, boundaries, boundary, coerce, comparator, drop-down, evasion, hunter, isolation, non-string, portrait, portraits, sort, throw, throws, trace

- The goals, in priority order (this ordering drove the design)
- Layered error boundaries — why three, not one
- Fault isolation by re-execution — why, and the two levels
- Item level — isolate-culprit (used by guarded-feature-list, wired into actions-section)
- Selection level — isolate-culprit-selection (the actionable one)
- Safe building blocks (prevent the crash + surface it, in common.cljc)
- Verified facts / gotchas (so nobody re-derives them)
- PDF export: nothing optional stops it (2026-10-16, PR #64)
- Operator settings and stored portraits are checked on the way in (2026-10-17, PR #64)
- A control draws from what was picked, not from the build (2026-11-24, PR #97)
- Diagnosing a new occurrence
- Landing (done)
- Notes folded from the PDF export and player-UI work (2026-11)

## fast-browser-probes.md

_fast-browser-probes · fast browser probes_

**topics:** 126s, 17s, 2-2s, 393s, 400s, 52s, homebrew-fixes-persist, measuring, nine, playwright, probe, probes, runner, sheets, sleeps, slow, timeout, waited

- Where the time actually goes
- The rule: batch variables into ONE run
- The .lein-env trap, which will cost you two runs
- Keep the server up across probes
- Make a dead probe obvious
- Normalise to a control in the same run
- Screenshots
- Which Chromium a probe launches
- More traps
- Related
- Why characterimagecapture takes 393s
- The technique that found it, after four wrong answers

## feat-builder-audit.md

_feat-builder-audit · feat builder audit_

**topics:** arm, bool, compiler, feat, grant, hardcoded, language, map-of-flags, modifiers, pool, pools, registry, scalar, select, ui-capped, verb, widget, widgets

- 1. Not "one verb per silo" — FIVE storage shapes for one question
- 1b. The hook that collapses those five shapes was ALREADY BUILT — and unwired
- ✅ LANDED — the registry (see content-extensibility-direction.md §4 for the full record)
- 2. The AC work landed a general vocabulary. The feat builder never got it.
- 3. Dead control
- 4. Hardcoded UI ranges the compiler does not impose
- 5. Full widget map
- 6. What this changes about sequencing
- 7. A THIRD grant vocabulary — the Custom Feat option list
- Corrections

## fighting-style-authoring.md

_fighting-style-authoring · fighting style authoring_

**topics:** authors, backfill-ledger, built-in, d29, d30, divvying, eligible, fighter, fighting-style, grant, mariner, paladin, per-class, pool, ranger, style, watch-list, whitelist

- Status — 2026-09-05: BUILT
- The divvying rule (decided) — which classes can take a homebrew style
- Verified findings — don't re-derive these
- Where it maps in the design record
- Phase B — in-app builder (remaining)
- References

## fighting-style-vocabulary-gap.md

_fighting-style-vocabulary-gap · fighting style vocabulary gap_

**topics:** ability, archery, attack, damage, defense, dueling, fighting, great, pool, predicate, prop, protection, style, styles, three-state, thrown, vocabulary, weapon

- The shapes, grouped
- :ranged? is a real flag, not the negation of :melee?
- The recurring need: a WIELDING predicate
- This is SHARED vocabulary work, not fighting-style work
- Order of work, cheapest first
- What driving the real app caught
- Verified end to end in the real app
- GAP: an imported style cannot be picked by the class that has the feature
- Attacks with another ability (found 2026-10-26, feature/weapons-table)

## figwheel-jetty12.md

_figwheel-jetty12 · figwheel jetty12_

**topics:** 2025-02-18, 2026-11-18, 787, charred, cheshire, dependency-alerts, figwheel, gzip, jackson, jars, jetty, master, pedestal, release, ring-jetty-adapter, sse, uberjar, websocket

- Why it matters
- What blocks it
- What upstream has, unreleased
- Why there is no release (as far as the record shows)
- Tested 2026-11-18 (scratch worktree, nothing committed)
- Options
- Notes folded from the PDF export and player-UI work (2026-11)

## filtered-list-staleness.md

_filtered-list-staleness · filtered list staleness_

**topics:** 2026-09-13, cache, claude-branch-triage, computing, custom-content-lifecycle, defect, event, filter, handler, hunks, keystroke, plan-669-merge-verification, re-frame-subscribe-refactor, reframe-subscription-patterns, signals, staleness, subscribe-outside-reactive-context, subscription

- The mechanism
- The precondition — this is why it is not constantly obvious
- Why it is shaped this way — do not "fix" it back
- Why it is easy to miss in review
- The fix that exists
- The merge is cheap — measured, 2026-09-13
- What to actually test after merging
- Related

## folder-hardening.md

_folder-hardening · folder hardening_

**topics:** clause, client, error, evolution, folders, handler, hardening, http, optimistic, pre-mutation, problem, re-fetch, re-fetches, rollback, server, solution, tempid, tempids

- Context
- Pattern: On-Failure Rollback via Server Re-Fetch
- Pattern: Client + Server Name Validation
- Pattern: Named Tempids
- Pattern: Interceptor Wrapping
- Pattern: Case Statement Default Clause
- Bug Found During Review

## fonts.md

_fonts · fonts_

**topics:** csp, external, fonts, google, greek, hebrew, hosts, latin, latin-ext, ofl, redistribution, sandboxed, sans, self-hosted, sil, subset, subsets, visitor

- Why
- What is checked in
- Regenerating
- CSP
- Why they stay self-hosted

## fork-customization.md

_fork-customization · fork customization_

**topics:** 1fr, 2026-11-12, adsense, bridge, cljs, credits, dmv, fork, integrations, override, patreon, patron, patrons, production, public, tier, tiles, views

- Override File Pattern
- Architecture
- Server → Client Config Bridge
- Branding (src/clj/orcpub/fork/branding.clj)
- Integrations — Server-side (fork/integrations.clj)
- Integrations — Client-side (fork/integrations.cljs)
- Lifecycle Hooks (no return value)
- UI Hooks (return hiccup or nil)
- Key patterns
- User Tier (fork/usertier.cljs)
- Adding a New Integration Hook
- Naming Conventions
- Cherry-Picking Between Branches
- Merge Strategy
- The fork contract, and how it broke (2026-11-14)
- Patron credits and support links (owner, 2026-11-12/13)
- Cookie Consent
- Notes folded from the PDF export and player-UI work (2026-11)

## frontend-redesign-parallel-work.md

_frontend-redesign-parallel-work · frontend redesign parallel work_

**topics:** accent, better, chip, chips, chrome, css, menu, menus, mock, multi-select, omv, popover, redesign, spacing, switcher, theme, tray, workaround

- What is on the branch (last commit 2026-07-15)
- The part that directly affects the builder forms
- What is NOT aligned yet, and is a real follow-up
- How the OMV elements meet the generated builder — the actual question
- select-menu replaces :enum, and removes a documented bug class
- option-menu covers :multi-enum at scale, and one blocking primitive
- :combo survives, narrowly
- Is OMV's markup better or worse for a generated form?
- :enum now uses select-menu — done 2026-09-06
- Section cards — optionmenuviews/card, done 2026-09-06
- What would have to give
- The strategic point
- Overlap worth reconciling before either branch merges
- How this was missed

## garden-calc-plus.md

_garden-calc-plus · garden calc plus_

**topics:** 2026-11-09, 2562, 3640, around, compresses, css, declaration, define, initial, invalid, invalidates, negative, offset, popover, spaces, subtract, succeeds, whitespace



## garden-declaration-order.md

_garden-declaration-order · garden declaration order_

**topics:** 2026-11-23, 3px, big, composite, firefox, garden, hash, hiding, longhand, mask, notice, order, painted, properties, resets, shorthand, tester, writes

- The trap
- The fix and the guard

## garden-inline-styles-harvest.md

_garden-inline-styles-harvest · garden inline styles harvest_

**topics:** 648, branch, compiled, conversion, css, excluded, exit, flyout, focus-within, harvested, harvesting, hunk, inline, integration, media-scoped, no-visual-change, seeded, shapes

- Why the branch stalled
- The branch is healthy
- Why NOT merge it into integration
- What transfers: 72%
- The plan
- Check the utility classes exist before using them
- Do not automate the call-site mapping
- What is deliberately LEFT OUT, and why
- What IS taken and is still a real fix
- What this does NOT fix
- Check scope against the COMPILED stylesheet, not the source
- Verification
- Result of the first conversion batch (2c9c553d)
- Harness traps (cost several turns to rediscover)

## growable-option-menus.md

_growable-option-menus · growable option menus_

**topics:** 1440, accent, band, card, carded, carding, caret, child, collapse, dark-inset, header, intrinsic, layout, menus, per-menu, renderers, thumb, toggle

- 2026-09-06 — lifted onto feat/option-picker, then cut
- Goal
- Architecture
- Shared component — src/cljs/orcpub/dnd/e5/optionmenuviews.cljs (alias omv)
- Factories — views.cljs
- The two render-path families
- State model
- Validated lessons / gotchas (do not relearn these)
- Design vocabulary (from the designer)
- Per-builder status
- What's left (priority order)
- Verify live (headless)
- Commit map (25 commits, develop..HEAD)

## handoff-669-final-pass.md

_handoff-669-final-pass · handoff 669 final pass_

**topics:** 401, accounts, cljs-headless-harness, defect, e2e-logged-in-sessions, end, items, link-embedded, login, loop, merge, parents, plan-669-merge-verification, resolving, suite, union, unit, units

- What the change is
- Already verified — do not spend time re-running
- What is NOT covered — this is your job
- Traps — each of these cost a cycle
- Commands that work
- Pass criteria
- If something fails
- Two things that are not this merge's job

## handoff-grant-rows.md

_handoff-grant-rows · handoff grant rows_

**topics:** acceptance, compiles, feat, fixed-class, frozen, grants, legacy, nested, normalization, normalize, pool, race, registry, silo, step, steps, strike, widgets

- Where you are
- The work, in order
- 1. Re-record the gallery baseline — 5 minutes
- ⛔ Steps 2 and 4 are interleaved — measured 2026-09-13
- 2. legacyshims.cljc — fixed-class keys normalize at import
- 3. The :ref decision — unblocks the choice class
- 4. grant-rows on the other silos — one line each
- 5. Effect kinds feat is missing
- 6. E3 proper — creatures and traits
- 7. content-builder :feat — the one-liner
- 8. Spells as a pool — last
- ⚠️ Read before step 5 — the template tier (added 2026-09-08)
- Rules that bit this session — do not re-learn them
- Don'ts
- Commands

## handoff-integration-branches.md

_handoff-integration-branches · handoff integration branches_

**topics:** 1743, 374, 3816, 493, believing, branch, content-type, directions, duplicate-key, e2e, integration, item, key, merging, minted, outcome, source, tag

- Outcome
- The branches, and the order
- Gates, as measured on each branch
- What a reviewer has to consciously accept
- Not covered by any test — check by hand
- Traps in this repo that will cost you time
- When integration later merges back into feature/grant-rows

## handoff-rest-controls.md

_handoff-rest-controls · handoff rest controls_

**topics:** 2026-10-23, charge, charges, dawn, dismissible, drawing, dusk, item, lasts, powers, regain, regained, regains, rest, rests, rolled, undo, wand

- Where it is
- The design in one paragraph
- Against the code (checked 2026-10-23, feature/weapons-table)
- How charges work today (checked 2026-10-23)
- Decided (owner, 2026-10-23)
- A real charge system (2026-10-23)
- Built against the drawing (2026-10-23, 2dbf4234)
- Open, for the owner

## handoff-weapons-table.md

_handoff-weapons-table · handoff weapons table_

**topics:** 2026-10-17, 2d6, bullets, crit, damage, desktop, graze, mastery, no-roll, owner, pdf, phone, shield, sun, vex, weapon, weapons, weapons-extra-damage-design

- Where things are
- Decisions the v5 handoff does not carry
- Build order
- Progress
- Today's code (measured 2026-10-17 on 427d16aa)
- Rules data, checked against SRD 5.2
- The v5 palette, verified
- How the owner works with you

## harness-plan-review-2026-12-10.md

_harness-plan-review-2026-12-10 · harness plan review 2026 12 10_

**topics:** 239, 780, benchmark, claude, claude-only, cline, dotfiles, harness, laptop, plan, protected, routing, session, start-up, task, tool, unattended, unchecked

- Verdict
- The changes
- 1. Run the finish line
- 2. Freeze side work until change 1 passes
- 3. Cut the plan to a working document
- 4. One routing table for every tool
- 5. Spend the owner's time last
- 6. Measure before trimming what every session loads
- 7. One home for the owner's preferences
- 8. Make the instruments decide
- 9. Check the two multipliers
- Order
- Facts and sources (checked 2026-12-10)

## harness-research-2026-12.md

_harness-research-2026-12 · harness research 2026 12_

**topics:** 2026-12-09, anthropic, cache, claude, delegation, dotfiles, freehand, owner, per-type, percentage, sample, samples, tidemark, token, tokens, transcripts, window, windows

- Sources
- Verdict against plan-agent-harness.md
- Token and budget watching (2026-12-09)
- The budget tool: fixed points (owner, 2026-12-09)

## heartbeat.md

_heartbeat · heartbeat_

**topics:** beat, beats, clock, database, expires, hour, job, jobs, jumped, monitor, outage, pruning, running, server, three-day, tick, time, unrecorded

- What it records
- Using it
- Limits
- Checks

## hiccup-page-escaping.md

_hiccup-page-escaping · hiccup page escaping_

**topics:** 3935fd01, boot-rescue, containing, cross-site-scripting, escaped, escapes, escaping, fork-written, hiccup, inline, input, markup, page, script, shows, user, wrapped, x-compatible

- Why
- What changed
- Still on html5
- How to check a page

## hidden-selection-picks.md

_hidden-selection-picks · hidden selection picks_

**topics:** already-held-grants, athletics, control, decision-already-held-resolution, fighter, gate, multi-tab-character-contamination, multiclass, pick, remove, reproduced, rogue, selection, sites, skill, skills, starting, uncheck

- The mechanism
- What is NOT broken
- What is broken
- Exposed sites — by what is gated, not by where the code lives
- Starting equipment is the most visible case
- The multiclass case — REPRODUCED
- Why it has been hard to find## Why it has been hard to find
- Fixing it
- Related

## homebrew-class-spellcasting.md

_homebrew-class-spellcasting · homebrew class spellcasting_

**topics:** ------, --------, 435, class, compilation, dropdown, generic, hardcoded, homebrew, homebrew-reference-web, level, magic, pact, pact-magic, slot, slots, spell, spellcasting

- Builder UI
- Not exposed in builder
- Data Model
- Custom spell list (homebrew only)
- Known modes
- Compilation Paths (homebrew class → entity template)
- Class option builder (options.cljc:~2970-2981)
- Subclass option builder (options.cljc:~2620-2633)
- Slot resolution (options.cljc:655)
- Spell Slot Calculation
- Hardcoded :warlock references
- What's generic (already works for any class)
- Pact Magic Slot Schedule
- Fix Plan: Enable Homebrew Pact Magic
- Open questions (not yet verified)
- Builder dropdown expansion (rides with #435 round-up fix)
- Related Issues
- Revisions

## homebrew-content-merge.md

_homebrew-content-merge · homebrew content merge_

**topics:** -commented, -ed, assembly, built-in, built-ins, concat, def, feat, feats, fighting, grappler, homebrew-extensible, merge, mostly, plugin, srd-minimal, static, sub

- The trap, concretely (feats)
- The general pattern (applies to most content types)
- Verification recipe — "is homebrew X supported, and where does it merge?"
- TL;DR

## homebrew-fixes-persist.md

_homebrew-fixes-persist · homebrew fixes persist_

**topics:** 2026-11-10, app-db, aside, copy, damaged, dialog, entry, error-handling-import-validation, fast-browser-probes, homebrew-safety-net, import, library, load, needs-attention, probe, reload, stored, writes

- The rule
- Where the writes happen
- Damaged shapes that get mended
- Proving a path persists
- Fixed in this pass
- Still open
- Checked and not a bug
- Related
- Measured 2026-11-10: load, view and save do not duplicate entries

## homebrew-guard.md

_homebrew-guard · homebrew guard_

**topics:** 659, aside, audit, deep, entry, event, grant-rows, guard, integration, interceptor, junk, library, offered, quarantine, repairs, startup, throws, unreadable

- The problem in one paragraph
- How we got here
- What exists today
- Baseline: what crashes today
- What our documents already say
- Why per-site fixes keep failing
- The design
- What it promises, and what proves it
- 1. One cleaning step, from a table of shapes (built)
- 2. Where homebrew comes in: fix once, check it works, store it (built)
- 3. Inside the app: every read is checked (built)
- 4. Never silent, with what exists
- 5. Containment for bugs in our own code
- 6. Enforcement, and tests that cannot pass by accident
- Efficiency
- Prep work already done, to reuse
- Order of work, each step gated
- For the owner

## homebrew-key-map.md

_homebrew-key-map · homebrew key map_

**topics:** auto-name, dedup, int, key, kinds, library, link, minting, move, overwrite, p34, probes, read-stamp, readers, rename, restore, salvage, save-anyway

- 0. The model in one paragraph
- 1. Branch baseline — what differs
- 2. Minting and identity
- 3. Every way an existing key changes
- 4. Everything that points at a key
- 5. Writers, readers, storage
- 6. Invariants a fix must hold — and where each breaks today
- 7. Gaps, ranked by how likely a user is to hit them and how much they lose
- 8. Not covered, or uncertain
- 9. Stale claims found in other pages

## homebrew-keys-design.md

_homebrew-keys-design · homebrew keys design_

**topics:** 2026-09-27, 2026-09-28, built-in, characters, gate, grant-rows, holder, item, key, languages, library, link, links, rename, revision, step, tab, write

- 1. What does not change (compatibility promises)
- 2. One list of every kind of link
- 3. One way to change a key
- 4. One gate for every library write
- 4a. The two quiet fixes
- 4b. The gate, step by step
- 5. Reads that don't lie
- 6. Every existing path, rewired
- 7. Tests that make going around it fail
- 8. Build order on port/save-gate
- 9. Decisions for the owner
- 10. What this replaces (D17 audit)
- Corrections
- As built (steps 3–4)
- As built (step 5) and the owner's decisions
- As built (step 6)
- As built (step 7) and the owner's decisions
- As built (step 8) and what is left
- Invariant I11 — a link to nothing never breaks a page (added 2026-09-28)
- Closing the open items (2026-09-28)
- Review of port/save-gate (2026-09-28)
- Typed keys (2026-09-29)

## homebrew-override.md

_homebrew-override · homebrew override_

**topics:** armor-wearing, attaches, constraints, enforcement, expressed, mug, overridable, override, per-item, per-selection, per-thing, restriction, select, selection, switch, systematically, tortle, waives

- Where it is
- It is already per-thing
- The mechanism
- What it does NOT do — the part that matters for design
- Proposed extension: per-item overrides

## homebrew-reference-web.md

_homebrew-reference-web · homebrew reference web_

**topics:** built-in, clash-driven, class, executed, feat, item-to-item, key, link, links, membership, race, relocation, rename, spell, spells, stranded, subclass, subrace

- 1. Why this page exists
- 2. The links
- Between homebrew items
- From outside the plugin map
- What is NOT a link (checked)
- 3. Spell lists, in full
- The subclass path, and a correction
- The cycle
- 4. Who walks the web, and what each one misses
- 4a. What a stranded link does to the player
- 5. Gaps, most harmful first
- 6. How this was established, and what was rejected
- What is proven, and what is only read

## homebrew-safety-net.md

_homebrew-safety-net · homebrew safety net_

**topics:** aside, cache, entity-options-architecture, entries, entry, fail-soft-rendering, homebrew-fixes-persist, realizing, reload, repairs, restore, retries, retry, set-aside, startup, throw, throws, unrealized

- What it guarantees
- Startup reads storage and builds nothing
- Sorting never throws
- Repairs come first
- The guard
- Gotchas found on the way
- Tests
- Related
- Notes folded from the PDF export and player-UI work (2026-11)

## homebrew-save-rework.md

_homebrew-save-rework · homebrew save rework_

**topics:** address, belief, blank-source, draft, four, identity, item, key-less, origin, persisted, registration, round, save, stamp, stamps, ten, thirteen, untagged

- The rule, if you read nothing else
- Why re-deriving identity cannot work
- What it started as
- The four review rounds
- Two process failures worth naming
- What the tests look like
- Open
- Provenance

## http-fx-patterns.md

_http-fx-patterns · http fx patterns_

**topics:** 1698, 2026-02-22, conj, constructed, creation, dispatch, fire-and-forget, handler, http, immediately, on-failure, on-success, optimistic, party, patterns, systemic, usages, vectors

- How the :http fx works
- on-success / on-failure MUST be dispatch vectors
- Bug: Eager JS calls in map literals
- Audit result (2026-02-22)
- Missing handlers
- Auth headers
- Key files

## icon-font-failure.md

_icon-font-failure · icon font failure_

**topics:** arrows, awesome, cause, delivery, diagnosed, discriminate, fa5, font, fonts, glyph, icon, locale-safety, methods, separates, stylesheet, svg, webjar, width

- 1. The failure mode
- 2. Diagnosing it
- Detection methods that do NOT work
- 3. What actually broke it
- 4. What would have caught it in seconds
- 5. The durable fix is not a fallback
- 6. Order of questions, next time
- Provenance

## icon-workbench.md

_icon-workbench · icon workbench_

**topics:** 48px, artifact, asercion, badge, briefcase, caro, companion-cube, composer, constants, corner, himself, icon, icons, kits, preview, svgs, themes, ux-guide

- What it does
- Files (scripts/design/icon-workbench/)
- Reusing it for something else

## input-field-debounce.md

_input-field-debounce · input field debounce_

**topics:** 50-200ms, 500-2000ms, 500ms, cljs, debounce, debounced, edge, flicker, input-field, keystroke, keystrokes, lag, leading, rapid, settimeout, subscription, trailing, triggers

- Current Design (post-refactor)
- Data flow
- input-field (components.cljc)
- debounced-build-sub (subs.cljs)
- Why the Debounce Exists
- All input-field Callsites
- Historical: The Flickering Bug
- Design Decision: Why Leading+Trailing Edge

## key-collision-behavior.md

_key-collision-behavior · key collision behavior_

**topics:** address, author, coexist, consent, entry, item, key, library, minted, move, origin, override, pak, refusal, rename, replace, save, source

- TL;DR
- The map (VERIFIED)
- Why the override is "plugin wins" (the load-bearing semantics) — VERIFIED by test
- Open: tagging every minted key with its source
- Where a save lands — save-destination (2026-09-18)
- The origin, and why it is checked rather than trusted
- The address says something answers; the NAME says what (2026-09-21)
- A save that deletes has to say so (2026-09-21)
- The content type is bound at registration (2026-09-20)
- The origin is persisted beside the draft (2026-09-20)
- The READ path stamps the address (2026-09-20)
- A move needs a RECORD, not a guess (2026-09-20)
- Identity is established when the builder FETCHES the item (2026-09-19)
- A stored item may have no :key (2026-09-18)
- Replacing on purpose, and the two refusals (2026-09-18)
- The builder's own save gate (2026-09-12)
- The builder's save: a key is minted once (2026-09-13)
- What the save refuses
- The rename history — :former-keys (2026-09-12)
- Notes / boundaries

## keyword-trap-name-repair.md

_keyword-trap-name-repair · keyword trap name repair_

**topics:** -asdml, 2020, auto-coerce, auto-heal, intent, invalid, junk, leading, least-destructive, mangled, number, quarantined, repair, restore, suggestion, translator, unnamed, wind

- Principle (why this exists)
- The repair chain (least-destructive first)
- Number→word translator (bounded on purpose)
- UI wiring — Manual vs Auto (DESIGN — not yet built)

## language-selection-fix.md

_language-selection-fix · language selection fix_

**topics:** aquan, characters, corrections, enemy, exotic, fallback, favored, fey, language, language-map, languages, non-nil, option, plugin, plugin-defined, primordial, shim, typo

- Overview
- The Corruption Chain (Before Fix)
- The Fix
- Three-Layer Fallback (options.cljc:819-828)
- Corrections Map (options.cljc:812-817)
- Key Insight: Two Different "Key" Concepts
- Language :key (data key)
- Option ::entity/key (template key)
- Round-Trip Safety
- Language Sources in the System
- Where languages come from
- Where languages do NOT come from
- Lifecycle: Pick → Remove Plugin → Re-add Plugin
- Testing
- Test file: test/cljc/orcpub/dnd/e5/favoredenemylanguagetest.cljc
- Running the tests
- Implementation Files
- Design Decisions
- Why not remove exotic keys from favored-enemy-types?
- Why not remap exotic keys to base languages?
- Why a corrections map instead of just fixing the typo?
- Why duplicate the corrections map in tests?
- Related Documentation

## lein-uberjar-hang.md

_lein-uberjar-hang · lein uberjar hang_

**topics:** attempts, bare-metal, classpath, cljsbuild, hangs, inclusion, jar, lein, lein-cljsbuild, prep-tasks, prevent, profile, profile-based, profiles, re-merge, resource-paths, subprocess, uberjar

- Summary
- Final Working Solution: Three-Step Docker Build
- Why step 3 doesn't re-compile
- project.clj profiles
- Bare-metal build alias
- resource-paths fix
- Key Facts for Agents
- VERIFIED (from source code, local testing, or CI evidence)
- UNVERIFIED (theories / assumptions)
- DO NOT (each verified by failure or local testing)
- Failed Approaches (Chronological)
- Attempts 1-7: Profile-based cljsbuild isolation (all failed)
- Attempt 8: Replace cljsbuild with figwheel-main
- Attempts 9-12: Final fix phase (post-cljsbuild removal)
- Related Files

## library-management-and-conflicts.md

_library-management-and-conflicts · library management and conflicts_

**topics:** already-loaded, conflict, conflicts, content, disable, dismissal, enabled, global, import, item, library, modal, nondeterministic, radios, same-key, source, twin, winner

- Data model
- Why a duplicate key is a problem
- Enable / disable model
- Duplicate-key resolution
- Opinionated default (import) vs. the advanced panel
- Mutual exclusion — one enabled twin at a time
- Disable hierarchy
- Move / copy content between sources
- Health status — surfacing problems without a screen of red
- Where the code lives
- Related
- "Use suggested" and "Rename All" seem to do nothing (checked 2026-12-05)

## lifting-mechanics-from-prose.md

_lifting-mechanics-from-prose · lifting mechanics from prose_

**topics:** became, conjure, creature, decision-cr-representation, describe, dodged, exclusion, mechanic, objects, prose, query, reincarnate, second-class, sentence, speed, stayed, table-like, unaligned

- The pattern
- Instances found so far
- The rule this should follow
- Open questions
- Why it matters beyond tidiness

## locale-safety.md

_locale-safety · locale safety_

**topics:** 2026-10, 7231, case-folding, deterministic, dotless, english, english-locale, etag, locale, locale-independent, machine, pid, protocol, spanish, survey, turkish, webjar, windows

- 1. The ETag crash
- Why only /assets/
- The fix
- 2. The Turkish-I problem in config
- 3. The rule
- 4. How this was found, and how long it took
- Provenance
- On integration (2026-10-04)
- 5. The default is pinned (2026-10, refactor/pdf-canvas, PR #63)
- Open: process numbers on Windows (parked 2026-10)

## lookup-indexes.md

_lookup-indexes · lookup indexes_

**topics:** 100k, 10k, 120, 2026-10-22, allocates, email, heap, indexed, indexes, lookup, lowercased, mixed-case, oom, plan-email-and-alerts, plan-lookup-indexes, queries, unindexed, username

- The cause
- Measured
- After the fix (measured 2026-10-26, fix/lookup-indexes)
- Why GET /user runs so often (found 2026-10-22)
- Why one email lookup allocates ~1.2 KB per user
- Normalised email: separate field (decided direction, 2026-10-22)
- Fix, done on fix/lookup-indexes: plan-lookup-indexes.md (owner approved the approach 2026-10-22)

## memoize-antipattern-scan.md

_memoize-antipattern-scan · memoize antipattern scan_

**topics:** 354, arguments, cache, closure, dead, delete, equipment-option-picker, factory, heap, measurably, memoize, perf-homebrew-builder-loop, react, reagent-architecture-tenets, render, scan, sites, virtualisation

- The defect
- Scan
- memoized-spell-option is measurably slower than no cache
- Plan (for a separate branch)
- Analysis: what could break
- Related
- Builder render weight (measured, not acted on)

## merging-across-a-refactor.md

_merging-across-a-refactor · merging across a refactor_

**topics:** 669, bare, branch, call, cleanly, conflict, fetch, filtered-list-staleness, handler, handoff-669-final-pass, inlines, merge, merging, newer, plan-669-merge-verification, refactor, side, undeclared

- Case 1: the clean merge that was already broken
- Case 2: the conflict whose obvious resolution restores a bug
- This one was self-inflicted, and that is the measurable part
- What to do about it
- After merging integration, read the build log
- Related
- Revisions

## mockup-review-pages.md

_mockup-review-pages · mockup review pages_

**topics:** 2026-10-22, 2026-11-11, artifact, box, drawn, look, mock, mockup, page, phone, printed, publish, seal, sheet, shot, shots, shrunk, theme-aware

- The three pieces (all in scripts/design/ on this branch)
- Steps
- PDF sheets
- Keep it easy to look through
- Traps
- Fresh-browser traps (2026-11-15)
- Checking shots without looking at them (2026-12-01, PDF Options v2 to v4)
- Notes folded from the PDF export and player-UI work (2026-11)

## model-supply-2026-12.md

_model-supply-2026-12 · model supply 2026 12_

**topics:** 2026-12-11, 5-hour, allowance, claude, cline, day, deepseek, flash, glm-5, kimi, model, models, month, opencode, openrouter, task, third-party, unchecked

- 1. Why the rehearsal stopped: the limit and the task's shape, both
- 2. The field
- Model providers
- Bundled plans and other harnesses
- What a month costs at the plan's target
- 3. Pivot paths for OpenCode Go
- 3b. Stronger models: what is near Opus (owner, 2026-12-11: "if i'm paying money, i want something closer to opus than haiku")
- 3c. Competing subscriptions (owner, 2026-12-11: "are there competing subs?")
- 4. Ranking (best value first, none ruled out)
- 4b. Measured demand, and what it does to the pick (2026-12-11)
- Checked against a second reviewer (2026-12-11)
- 5. Why this pick, and what was not measured (2026-12-11)
- Sources (read 2026-12-11 unless marked)

## modifier-vs-trait-slots.md

_modifier-vs-trait-slots · modifier vs trait slots_

**topics:** 1342, 1925, black-screen, breath, dragon, entity-options-architecture, evasion, features-tab, fiery, hunter, inert, map, modifier, monk, plain, rogue, trait, vector

- The mechanism
- Worked example: opt5e/evasion and the three Evasions
- How to tell which definition you're looking at (don't trust the page number)
- Verification recipe (live)

## monolith-decomposition-plan.md

_monolith-decomposition-plan · monolith decomposition plan_

**topics:** -------, builder, caret, checkbox-grid, cljc, cljs, components, domain, helpers, monolith, on-click, shared, sites, split, survivor, tier, views, wrappers

- 1. Did the Builders Split Make Issues Easier to Find?
- 2. What Files Can or Should Be Broken Down?
- Tier 1: Data/logic separation (high impact, low risk) — proven, not merged
- What builder generation would actually take off views.cljs
- Tier 2: Domain decomposition (medium impact, medium risk)
- Tier 3: Not worth splitting
- 3. Order of Precedence
- Phase A: Data extraction (Tier 1) — proven on a branch, to be redone incrementally
- Phase B: Events decomposition
- Phase C: Remaining views + options
- 4. Branching Strategy
- Recommendation: One branch per tier, not per file
- Exception: If any split gets complicated
- 5. Pre-existing Issues Surfaced by Scanning
- Shared controls and duplicates (audit, 2026-11-27)
- 1. Generic helpers and where they go
- 2. Wrapper families (one HOF plus a data table)
- 3. Look generic, are not (stay)
- 4. Totals
- 5. Duplicates across src/, ordered by value (lines saved x call sites)
- Notes folded from the PDF export and player-UI work (2026-11)

## multi-system-expansion.md

_multi-system-expansion · multi system expansion_

**topics:** 2014, 2024, apps, com, creator, daggerheart, daggers, darrington, dpcgl, game, heart, licence, nimble, permitted, shell, srd-2024-roadmap, system, vtt

- Licensing — the constraint you cannot see from the code
- How well the rules fit our engine
- What is already shared (verified)
- What is hard-wired to 5e (verified)
- Competitor: Heart of Daggers (Daggerheart)
- Product principle: try before you sign up
- Proposed shared-base plan (PROPOSAL)
- Open decisions (owner)
- Corrections

## multi-tab-character-contamination.md

_multi-tab-character-contamination · multi tab character contamination_

**topics:** -time, apparently-empty, clone, entity-options-architecture, event-layer, localstorage, lower-level, per-origin, plan-character-drafts, recently, server-side, slot, spa-routing-architecture, sub-entity, symbols, symptom, tab, tabs

- The mechanism
- Where the notes actually live
- The shape of a fix — and why it is parked
- Provenance
- Related

## my-account-light-theme-white-text.md

_my-account-light-theme-white-text · my account light theme white text_

**topics:** 2017, 2026-10-14, account, artist, body, credit, driving, grounds, hard-coded, light, news, predates, theme, themes, unticked, username, utility, white



## name-to-kw-audit.md

_name-to-kw-audit · name to kw audit_

**topics:** apostrophe-strip, derivation, derived-key, explicit, fallback, first-order, key, keys, keyword, map-key, migration-free, option, pain, second-order, snare, snares, srd, string

- 0. Reading conventions
- 1. What name-to-kw is
- 2. History — it is original, not recent
- 3. Why it exists — the design rationale
- 4. Classes specifically — they do not depend on name-to-kw
- 5. Call-site inventory
- 5.1 Core — the derivation default (3 sites)
- 5.2 SRD content-key derivation (~18 sites)
- 5.3 Homebrew / import / dedup (~13 sites)
- 5.4 Random-name generation — the only namespaced calls (4 sites)
- 6. Persistence — why "just change the keys" is dangerous
- 7. The snares — where the pain actually is
- 7.1 class-key-name returns two different types
- 7.2 ?prepare-spell-count re-derives a class key from its name
- 7.3 contentreconciliation hand-maintains mirrors of name-to-kw output
- 7.4 Dead, divergent duplicate in entity.cljc
- 8. Dependency trains (summary)
- 9. Options weighed
- Option A — Keep name-to-kw, change nothing
- Option B — Keep name-to-kw, harden the snares  ★ recommended
- Option C — Replace name-derivation with explicit :key everywhere
- 10. Recommendation
- 11. Appendix
- 11.1 [UNVERIFIED] items to close before any Option C work
- 11.2 Key references
- 11.3 Method

## namespace-architecture.md

_namespace-architecture · namespace architecture_

**topics:** 148, 2026-09-15, anomalies, constants, crud, csp, handlers, helpers, html5history, http-fx-patterns, namespace, namespaces, nonce, previous, revision, server-rendered, side-effect, specs

- Directory Layout
- Entry Points
- Server Layer (.clj) — 27 namespaces, 12,079 lines
- Shared Layer (.cljc) — 85 namespaces, 44,857 lines
- Core primitives
- D&D 5e content namespaces
- D&D 5e logic namespaces
- Small spec-only namespaces
- Templates directory (16 files)
- Client Layer (.cljs) — 22 namespaces, 29,854 lines
- State management (re-frame)
- View layer
- Builder child modules
- Dependency Flow
- Simplified top-level chain
- View hierarchy
- Server dependency chain
- Known Anomalies
- Cross-references
- Corrections

## open5e-upstream-notes.md

_open5e-upstream-notes · open5e upstream notes_

**topics:** 2026-10-07, 760, 995, documents, higher-level, hyphen, open5e, open5e-api, parser, pdf, records, slot, spell, srd, srd-2014, srd-2024, text, transcript

- Where the fixes live
- Filed upstream (2026-10-08)
- Markdown in open5e data: match the document you're editing (owner decision, 2026-10-09)
- SRD data checks
- How the generators read it (2026-10-10)
- 1. /v2/magicitems/ silently ignores documentkey — verified 2026-10-06
- 2. Missing upcast data on three spells — verified against the PDFs
- 3. Upcasting is structured unevenly between the two documents — verified
- 4. SRD 5.1 encoding artifacts in srd-2014 text — verified, extent not measured
- 5. srd-2014 spell text that does not match the SRD — candidates, not yet verified
- 6. A kept line-break hyphen in srd-2024 Prone — verified 2026-10-07
- 7. srd-2014 rules: missing sections, a duplicate, and text errors — verified 2026-10-08
- Observations, not yet issues
- Not open5e's

## orcbrew-format-versioning.md

_orcbrew-format-versioning · orcbrew format versioning_

**topics:** boot-load, brew, builds, community, compat, compatibility, demo, demo-pack, envelope, extension, implemented, in-file, incompatible, pickers, poll, tag, versioning, won

- Why this exists
- The mechanism (three parts)
- Still open (besides the name)
- Related

## orcbrew-level-modifiers.md

_orcbrew-level-modifiers · orcbrew level modifiers_

**topics:** arrive, audits, consumed, driven, grant, integer, keyword, level, level-modifier, presence, race, races, racial, subclass, subclasses, trait, vocabularies, warden

- Nothing validates the shape of a brew
- Two grant vocabularies, with different shapes
- The twelve :level-modifiers types
- :saving-throw-advantage computes and is then read by nothing
- :props — the feat vocabulary
- Ability keys are namespaced; nothing else is
- :traits
- Verified in the running app
- Races
- What is not known
- Revisions

## page-load-budget.md

_page-load-budget · page load budget_

**topics:** 2026-10-15, bundle, caching, compressed, credits, e2e-runner, font, fonts, glob, headers, icons, loads, parties, production, repeat, signed, stamps, visit

- Why it exists
- Audit of integration (2026-10-15, b8035afe, production bundle)
- Cost on a slow phone connection (2026-10-15)
- Related
- Checking caching from a browser (2026-10-15, corrected)
- The bundle ceiling, and what the stamps do
- Notes folded from the PDF export and player-UI work (2026-11)

## pdf-form-techniques.md

_pdf-form-techniques · pdf form techniques_

**topics:** 2026-09, appearance, artwork, bytes, card, cards, diamonds, field, fields, foot, page, pages, pdfbox, rank, sheet, stream, streams, widgets

- The one rule that explains most of the weirdness
- Cloning a page without copying its artwork
- Do NOT use these
- Pruning orphans must be per-widget, not per-field
- Text capacity: fields AUTO-SIZE, so the cutoff is legibility
- Modifier boxes clip at three characters
- Field names do not mean what they say
- PDFBox renders are not evidence about what users see
- The 0xAD hyphen
- A field with widgets on two pages is the same rule, hidden
- Place a patch by measuring the artwork, not by eye
- How many spellcasting sections a sheet carries
- Spell rows are sized by height, so they are wider than they look
- Computed marks: draw them, do not add fields
- If fields are unavoidable, share the appearance streams
- Why the same trick barely helps text fields
- What a field actually weighs
- PDFBox 3 already compresses
- The raster sheets are images, and their compression was leaving 25% behind
- What a character sheet export costs (2026-09)
- Churn is not footprint, and the difference is worth proving (2026-09)
- Most of it was work already done (2026-09)
- The floor is PDFBox's writer
- Bound the work, not the request (2026-09)
- The 503 is the page they are looking at (2026-09)
- Styling a page served outside the app (2026-09)
- Magic items hold enough to print as cards (2026-09)
- Verify card pages in a browser, not in PDFBox (2026-09)
- Drawing a card, and what a generated one owes nothing to a template (2026-09)
- Frame decoration is a ladder, not a set (2026-09)
- Measure the card, do not look at it (2026-09)
- The attunement badge, and centring the foot (2026-09)
- What a card page costs (2026-09)
- Card icons are SVG paths, not 32px rasters (2026-09)
- What the parser covers
- Draw it once per document, not once per card
- The whole cost, on all four axes
- Colour belongs at the draw site
- Where the bytes actually are, on all three surfaces (2026-09)
- Assets are per DOCUMENT, and the card functions each built their own
- The image guard's blind spots were the addresses Java has no predicate for (2026-09)
- The byte cap did not bound TIME
- Closing the resolve/connect gap
- PDF design rules (owner, 2026-11-11/12)
- Notes folded from the PDF export and player-UI work (2026-11)

## pdf-generated-vs-uploaded-images.md

_pdf-generated-vs-uploaded-images · pdf generated vs uploaded images_

**topics:** 128k, 25000, advertises, art, bytes, ceiling, composed, decode, decoder, decoding, enforces, fitted, image, picture, png, portrait, private, refusal

- The collision
- Why the merge then dropped the portrait
- The fix, and the alternative that was rejected
- A latent bug this uncovered
- If you add another generated-image path

## pdf-generation-architecture.md

_pdf-generation-architecture · pdf generation architecture_

**topics:** card, color, drawn, fillable, firefox, flatten, linux, macos, modes, pdf, pdfbox, reflection, rendering, sigils, spell, templates, widget, widgets

- Overview
- Template Selection
- Spell Page Field Spec (pdfspec.cljc)
- The download's file name (2026-11-11, fix/pdf-export)
- Spell Card Rendering (add-spell-cards!)
- The front (since 2026-11-12, fix/pdf-export)
- Lifecycle (critical for understanding blank page bugs)
- Silent Exception Swallowing
- PDFBox 3.x Migration
- Key 3.x differences for future work
- Known remaining risks
- PDF Field Filling
- The PDF Options sheet (2026-11)
- Testing PDF Changes
- Fillable-by-default (2026-04-22)
- PDFBox 3.0.6 verified facts
- Known unknown — fix-widget-page-refs! mechanism
- Cross-browser PDF rendering
- Notes folded from the PDF export and player-UI work (2026-11)

## pdf-namespace-family.md

_pdf-namespace-family · pdf namespace family_

**topics:** 540, acroform, beast, caller, card, cards, companion, consumer, coordinate, frame, inches, primitives, private, public, region, spellbook, surface, svg

- Verdict on the starting hypothesis
- 1. Inventory
- 2. Caller map
- Production
- spellbook.clj's dependency — the starting fact, corrected
- Private → public widenings
- Tests reaching into privates
- dev/ is the heaviest consumer by file count
- 3. The shared surfaces, from the caller map
- The real duplication is S4, and it is a coordinate-space mismatch
- draw-grid is not as parameterised as the plan assumes
- 4. Proposed namespace family
- What to do, in what order
- 5. Risks
- 6. What could not be determined
- 7. Follow-up, 2026-10-13: the docstrings, and what running it settled
- 8. Executed, 2026-10-13: steps 1 and 3a, and two corrections to section 4
- 9. The ten-namespace family is withdrawn, 2026-10-15
- Why page size makes this concrete rather than cosmetic
- 10. Executed, 2026-10-16: the shared file and the cards split
- Section 9's "cards deferred, not planned" is withdrawn
- Behaviour: unchanged, by measurement
- The flips did not get fixed, they moved
- dev/ was unlinted, and this refactor shipped broken scripts into it
- What is left
- 11. The page-size work in §10 was decorative, 2026-10-16
- pt-from-top is parameterised and nothing passes a page
- The primitives are unit-bound, and that is the real defect
- Correction: the spellbook does not shed ~90 lines
- What the baselines do and do not protect

## pedestal-csp-history.md

_pedestal-csp-history · pedestal csp history_

**topics:** behavior, blocked, configuration, csp, enforcing, evaluates, figwheel, injects, interceptor, load-time, nonce, nonce-based, nonces, pedestal, presented, scripts, upgrade, violations

- Timeline
- Pedestal 0.5.1 (original project version)
- Pedestal 0.7.0 (upgrade target)
- CSP Level 3 Browser Behavior
- Why This Was Confusing
- Implementation Decision
- Why Nonces (Not Static Hashes)
- Dev Mode Strategy
- Configuration via CSPPOLICY env var
- Files
- Gotcha: Nonce Interceptor Load-Time Evaluation
- Corrections to UPGRADEPLAN.md

## perf-entity-build.md

_perf-entity-build · perf entity build_

**topics:** 500, click, clock, crossover, cyclic, dags, debounce, divergences, frontier, graph, graphs, jvm, node, pre-rewrite, quadratic, sort, subtree, unwired

- 1. Is it actually slow in the browser? Yes.
- 2. Where the time goes (JVM phase split of apply-options)
- 3. How often does build run per user action? Twice.
- 4. Why the memoized wrappers were abandoned
- 5. The order produced by kahn-sort is load-bearing
- 6. The fix, and the trap in it
- How the order was verified
- 7. Measured after the fix
- 8. What is left, and what was left alone
- Ground rules (unchanged)
- Where the useful context lives

## perf-homebrew-builder-loop.md

_perf-homebrew-builder-loop · perf homebrew builder loop_

**topics:** ---, 130, builder-open, casters, chunking, class, freeze, heap, lazy, library, longest, mega-64, pack, paint, parse, per-source, spike, task

- Method
- The fixtures
- What is established so far
- Import time scales with pack size
- The per-click character rebuild barely notices homebrew
- Template construction does NOT blow up with class/subclass count (JVM)
- The detail panels: state nobody asked for
- The per-class multiplier
- Why this is the promising cut
- Memory and freezes, measured
- What this says
- Spells on the Race tab
- It is all built up front, for levels the character will never reach
- Where it happens
- Correction: an earlier conclusion in this document was wrong
- What would fix it
- The hard ceiling: homebrew that cannot be saved
- Where a character change actually spends its time
- Per real race click (CPU profile, 6 clicks)
- Under real use: clicking around quickly
- On a machine that resembles a user's
- It is class browsing that accumulates, and it is unbounded
- What a bounded cache would cost, and why it is the wrong shape
- This is not Reagent failing to manage memory
- So do not hand-roll an LRU
- PHASE 0 RESULT: the builder-open block is EDN parsing, not template construction
- The confound I did not control for
- What this does to the plan
- Decision point: what to do after Phase 0 (analysis, pending owner decision)
- Why not the transit spike next
- Recommended order
- FINAL SPLIT of the cold builder-open block (mega-64, 3.87 MB, dev build)
- The go-forward plan, final
- The fix plan (revised — supersedes the original below)
- Done means
- Phase 0 — pick the shape by spiking it, not by arguing about it
- Phase 1 — the characterization net, before any structural change
- Phase 2 — implement the winner
- Phase 3 — measure, with the probes already committed
- Phase 4 — follow-ons, only if Phase 3 leaves them mattering
- Explicitly not doing
- What is left, in priority order
- The builder ran TWO character builds per click, and the first three diagnoses were wrong
- CORRECTION: the first version of this fix overreached
- The lesson, which cost most of the debugging time
- CORRECTION: class browsing is not an unbounded leak, and class switches are not slow
- What class-body work actually costs
- THE FREEZE, REPRODUCED: realising one class's spell options
- Why it took so long to find
- It is not GC, and not any builder function
- What it actually is
- It survives a PRODUCTION build — not a dev artifact
- ROOT CAUSE: memoize cache lookups that deep-compare every class in the library
- Five wrong diagnoses, and what killed each
- What would fix it (not yet measured, so candidates)
- Dead ends (recorded so they are not repeated)
- The port, and how it was checked here
- Track 1 spike: is chunked parsing worth a storage migration?
- CORRECTION (later): the "capped by the largest source" limit was not real
- Recommendation: worth it
- Why storage is one blob when import/export are already per-source
- Per-row work trap

## personal-data-scan.md

_personal-data-scan · personal data scan_

**topics:** 2026-11-19, address, addresses, allow, allow-list, author, aws, commits, dotted, email, hashes, personal-data, private, public, range, ranges, scan, scanned

- What runs, and when
- Rules
- Verified 2026-11-19
- What was already public when it landed
- Rules tightened by #89's reviews (2026-11-19)

## plan-669-merge-verification.md

_plan-669-merge-verification · plan 669 merge verification_

**topics:** 2026-09-13, 669, chain, counter, custom-items, differential, endpoint, expire, five, guard, items, login, scenario, sharing, stage, stages, subs, suite

- What is actually being merged
- Does any of this fix something broken on integration? Only P1.
- Pre-flight — done, with results
- Two traps found in pre-flight
- Two behaviour changes that are not the fix
- What the branch's own tests do and do not cover
- What has actually been run
- The discrimination check — the part that matters
- One of the branch's tests is vacuous — measured, not guessed
- What was added, and what each one is for
- The matrix
- Stage 1 — build ✅ done
- Stage 2 — cljs suite ✅ done
- Stage 3 — manual, logged in, with custom content
- Stage 4 — auth, the P5 risk surface
- Stage 5 — the orphaned chain (P4)
- Contingencies
- P5 differential — run on both trees, traces identical
- What this does and does not establish
- P4 is the one unit that should change shape before it lands
- Was remote-item meant for sharing between accounts? The endpoint says more than the comment does
- The open question this raises — for the owner, not for this merge
- The sharing feature changes what P1 and P5 need to cover
- Seeding — done, 2026-09-13
- What seeding the differential originally required
- Take it whole — decided
- What this plan cannot cover

## plan-agent-harness-archive.md

_plan-agent-harness-archive · plan agent harness archive_

**topics:** 6aeea4ab8d46c167855e7e96e0b3c80347437c1e, brief, claude, cline, codeglaze, command, commands, folder, githubusercontent, guard, owner, push, row, self-test, skill, task, tasks, worktree

- Plan: shared agent core, thin harness layers (v4.28.0, 2026-12-03; versions are major.minor.revision, a revision only corrects or rewords)
- Tested (2026-11-23, Cline 4.1.26 in WSL, model cline-free/nemotron-3.5-super-vl)
- Sources for reviewers
- Review rules (read before reviewing)
- Closed decisions
- Approvals
- Rows, in build order
- Row specs and texts
- Row 1: agent-harnesses.md, new section
- Cline in VS Code, tested
- Models
- Row 2: docs/kb/inbox/README.md
- Waiting
- Rows 3 and 11: Cline guard plugin
- Row 4: benchmark baseline
- Row 5: claim checker
- Row 6: BRANCH.md rewrite
- Row 7: skills
- Row 8: AGENTS.md
- Three tenets — every rule below serves one
- Skills — use the one named here, at that moment
- Row 9: scripts/kb-audit.sh
- Row 10: Claude wrappers
- Row 12: agent-setup.sh
- Row 13: bootstrap texts
- Starting a session
- Row 14: the generic layer in dotfiles
- Row 15: promote the project's hooks and expertise
- Working rules for free models
- Several agents at once
- Making free models better
- Rejected, with reasons (do not re-propose without new evidence)
- Later (not this version)
- Unchecked
- Verification prompts

## plan-agent-harness.md

_plan-agent-harness · plan agent harness_

**topics:** 2026-12-11, archive, claude, cline, dotfiles, finish, free, harness-plan-review-2026-12-10, launched, model, model-supply-2026-12, models, owner, plan-agent-harness-archive, row, supply, task, tasks

- Finish line
- Model supply (owner, 2026-12-11)
- Still in force, read in the archive
- Remaining work, in build order
- Open decisions
- Later (not this version)
- Unchecked

## plan-browser-toolbox.md

_plan-browser-toolbox · plan browser toolbox_

**topics:** 2026-11-27, accessible, census, control, controls, enter, failed, journey, keyboard, preconditions, recipes, role, setup, suite, suites, tabs, toolbox, viewport

- The problem, measured
- What it is
- 1. One place map, the evolving model of the app
- 2. The census: a quick check of the map, beside journey assertions
- 3. Recipes and seeded fixtures
- 4. One new library; the old two stay as they are
- 5. Bootstrap for agents
- Order of work
- What it is not
- Second opinion, 2026-11-26
- Second opinion, 2026-11-27 (5c items 2-5 and the step 6 design)
- Owner decisions

## plan-character-drafts.md

_plan-character-drafts · plan character drafts_

**topics:** 2026-10-16, character, days, draft, drafts, edit, elsewhere, expire, expires, leftover, never-saved, notice, rescue, restore, saved, start-up, tab, unsaved

- The restore rules (agreed with the owner, 2026-10-15)
- How it works today (feature/portrait-builder, which carries integration's code)
- Design
- Build steps, in order
- Open, for the owner

## plan-charges-and-casting.md

_plan-charges-and-casting · plan charges and casting_

**topics:** beads, cast, casting, charges, damage, dawn, dice, fireball, fireballs, item, phones, powers, regain, rest, rolled, spell, spells, staff

- What exists (verified)
- The connecting idea
- Data
- What the player sees
- Build order
- Against open5e's data (checked 2026-10-23, clone at ~/projects/open5e-api, 3d623fe3)
- Decided (owner, 2026-10-23)
- Open, for the owner

## plan-chunked-library-storage.md

_plan-chunked-library-storage · plan chunked library storage_

**topics:** blob, capacity, chars, chunk, granularity, hydration, indexeddb, legacy, library, localstorage, migration, one-time, phase, plan, quota, source, sources, spike

- Read this first: why this plan is parked
- The problem, in one line
- The governing constraint
- Storage schema v2
- Why the write gets cheaper: dirty tracking
- Why the read gets faster: it must yield, not just split
- Auditing, quarantine and repair: what changes
- The migration hazard, measured — and why copy-then-delete is dead
- Incremental migration with a shrinking legacy blob
- Every intermediate state is valid, so interruption is not a failure
- CORRECTION: there is no un-migratable case — the chunk is not the source
- Batch the compaction, not the chunk
- What this fixes beyond migration
- One shape detail the data surfaced
- Stated plainly: this does not raise the ceiling
- Phases
- How each phase is proven
- Explicitly not in this plan

## plan-companions-and-wild-shape.md

_plan-companions-and-wild-shape · plan companions and wild shape_

**topics:** 2026-09-10, beast, card, cards, companion, creature, discarded, druid, familiar, foundry, machinery, master, monster, moon, per-form, shape, taxonomy, wild

- The domain map: seven kinds
- What this reveals
- Priority
- The druid flow, and what it maps onto
- The blocker: CR is two different types
- Circle of the Moon
- Merging druid onto beast
- What gets printed, and what gets a view
- The card
- The digital view
- What feature/grant-rows already built
- Homebrew: buckets A and B
- Base branch and dependency
- The specs permit it — but permitting is not the model
- The spec shapes
- A: bonded — a key on the granting feature
- B: conjured — count is a table, not a number
- The real risk is reference integrity, not schema
- What is not yet checked
- Slices: the Wild Shape half
- Slices: the companion half
- Companions are a second system
- Foundry's summon model — module/data/activity/summon-data.mjs
- The taxonomy a companion feature has to cover
- The SRD boundary decides where this ships
- Open questions
- Revisions

## plan-cr-normalization.md

_plan-cr-normalization · plan cr normalization_

**topics:** 1355565, 2026-09-16, 2026-09-17, 417, 5491, 636-monster, 733, acceptance, assertion, assertions, crs, decision-cr-representation, druid, met, monster, per-cr, ratio, step

- Step 0 — characterize
- Step 1 — the formatter pair
- Step 2 — convert the data
- Step 3 — collapse the two formatters
- Step 4 — the character side
- Step 5 — spec it
- Blast radius
- Out of scope

## plan-email-and-alerts.md

_plan-email-and-alerts · plan email and alerts_

**topics:** 2026-10-24, admin, alert, alerts, artist, channel, database, discord, email, mail, outbox, sent, settings, spool, stage, swarm, webhook, worker

- The problem
- Two kinds of email
- Player email: the transactional outbox
- Admin alerts: independent of the database
- One admin address (owner, 2026-10-24)
- No email, no start; the report where it is read (owner, 2026-10-24)
- Future improvement: a Discord webhook as a second channel
- Settings: in the registry, and announced at start-up (owner, 2026-10-17)
- Docker, Compose and Swarm
- Documentation
- Admin alerts as built (stage 2, 2026-10-19)
- The outbox as built (stage 3, 2026-10-22)
- Stage 4 as built (2026-10-22)
- Admin mail address order, and startup email timing
- Tests the build must have, each seen failing first

## plan-hidden-pick-fix-and-grant-fields.md

_plan-hidden-pick-fix-and-grant-fields · plan hidden pick fix and grant fields_

**topics:** already-held-grants, arms, characterizing, compiler, completing, concept, decision-already-held-resolution, decision-gate-hidden-picks, grant, hidden-pick, hidden-selection-picks, lossy, ornaments, per-pool, per-silo, pool, skill, wrapper

- Position, stated once
- Part A — the bug fix
- Why it cuts from integration
- The change
- Blast radius
- Order
- Part B — completing the grant compiler
- Are the new fields ornaments?
- Derived helpers, or more fields?
- Related

## plan-homebrew-generator.md

_plan-homebrew-generator · plan homebrew generator_

**topics:** agents, command, fixtures, generator, hand-made, homebrew-guard, libraries, linked, lorem, pack, plausible, purpose-built, randomly, real-world, schema-driven, srd-like, valid, varied

- Why
- Design
- Where it goes
- Open when it starts

## plan-homebrew-markdown-export.md

_plan-homebrew-markdown-export · plan homebrew markdown export_

**topics:** 2026-11-06, always-prepared, benefits, export, feedback, fill-in, formattable, lent, level, markdown, piece, readable, simple, subclasses, table, types, whole-library, writer

- Decisions (owner)
- Shape
- Pieces
- Piece 1 built (2026-11-06)
- Piece 2a built: the button (2026-11-06)

## plan-inventory-kits.md

_plan-inventory-kits · plan inventory kits_

**topics:** 2026-10-22, backpack, bag, equipment, gear, inventory, items, kit, kits, owner, pack, packs, quantity, refill, restock, sheet, torches, undo

- The problems today
- The model
- The actions
- Phases
- Phase 2 design (2026-10-22, before code)
- Built: 2a wiring and 2b kit panel (2026-10-22, feature/inventory-kits)
- 2c built: kits on the character sheet (2026-10-23, 7916b8e1)
- Design handoff v2 and pack counts built (2026-10-23, b1eff815, then counts)
- Reuse audit (2026-10-23, before more kit work)
- Reuse refactor done (2026-10-23, 83ac1bb3)
- Layout review, round 1 (2026-10-22, owner)
- The map: where equipment is written, read and saved (2026-10-22, integration d51938c1)
- Sheet Undo and the autosave (2026-11-14, PR #85 review)
- Order on a saved sheet: settle, then repair (2026-11-15, PR #85 second review)
- Test timing traps (2026-11-18)
- Patterns to reuse
- Open (owner)
- Kit icons: a bag per pack, colour as an account choice (owner, 2026-11-15)
- The picks (owner, 2026-11-17, from the workbench's Result box)
- Packs chips and the Add a kit tile (owner, 2026-11-15/16)
- Owner corrections and traps carried from the area notes (2026-11)

## plan-item-stable-identity.md

_plan-item-stable-identity · plan item stable identity_

**topics:** 2026-11-30, bastard, blade, built-in, character-heals, expanded, frozen, identity, item, item-stable-identity, keys, lock, multi-variant, name, per-owner, second-opinion-briefs, single-variant, sword

- The bug
- Design
- Known and left alone (each is today's behaviour, not made worse)
- Build order
- Acceptance

## plan-lookup-indexes.md

_plan-lookup-indexes · plan lookup indexes_

**topics:** 2026-10-26, accounts, add-test-user, attribute, backfill, email, indexed, indexes, lookup-indexes, lookups, lowercase, lowercased, manage-user, old-schema, postgres, pro, re-audit, transacted

- 1. Indexes (schema only, no data change)
- 2. Lowercase email field
- 3. GET /user once per session
- Tests (each seen failing first)
- Order of work

## plan-next.md

_plan-next · plan next_

**topics:** advanced, agent-dev-loop, armour, capabilities, contributor, control, creator, damage, macro, natural-armor, number, requirements, row, support-session-ledger, templates, tier, understood, warforged

- 0. Standing, do these first
- 0b. September support sessions — tracked separately
- 1. Grants on the remaining four silos
- 2. The mechanics the feat builder still can't author
- 3. Damage and attack bonuses reach the requirements registry
- 4. Convert the remaining builder forms
- 5. entity-spec / ?attr — analysis, not a rewrite
- 6. Vector rows, generalised
- Also open, smaller

## plan-npc-statblock-customizer.md

_plan-npc-statblock-customizer · plan npc statblock customizer_

**topics:** adjust, attack, botched, dcs, derivation, dex, extras, initiative, npc, recompute, reskin, saves, score, scores, skills, statblock, str, wis

- The cascade
- What the app has
- Why it fits here
- Open

## plan-pdf-page-sizes.md

_plan-pdf-page-sizes · plan pdf page sizes_

**topics:** 2-arity, 36pt, 419, 595, acroform, appearance, artwork, binding, height, inches, ink, letter, primitives, rect, spellbook, translate, widget, width

- The problem in one paragraph
- Order, and why this order
- Step 1 — pin the AcroForm sheet (BLOCKING)
- Step 2 — the page becomes a binding (D1)
- Step 3 — y-from-top entries on the primitives (D2)
- Step 4 — units, so the spellbook can stop duplicating
- Step 5 — actually offer the sizes
- Not in this plan
- Two dead publics found while measuring
- The shim question: can the AcroForm templates be padded into A4?
- Measured: how much width is there to lose
- Why scaling is the expensive route, not the easy one
- What this means for the owner's goal

## plan-spell-uses-by-source.md

_plan-spell-uses-by-source · plan spell uses by source_

**topics:** 2014, 2026-11-11, 2026-11-12, 521, box, boxes, card, cards, cast, casting, crest, free, initiate, level, row, slots, spell, tiefling

- The rules: a catalogue of casting modes, by edition and era
- What the app has (checked 2026-11-11, fix/pdf-export)
- What the refactor line already has (checked 2026-11-11)
- The plan
- Design, proposed 2026-11-11 (text mockups; not agreed, not built)
- The PDF (discussed 2026-11-11, not agreed)
- Next mockup round (planned 2026-11-11, after a round with two failures)
- No Spellcasting feature: a card page (owner, 2026-11-11)
- Build plan (not started; each step its own commit, tests seen failing first)
- Build order (each step small and shippable)
- Open, for the owner
- Notes folded from the PDF export and player-UI work (2026-11)

## pool-grant-map.md

_pool-grant-map · pool grant map_

**topics:** 2026-09-07, air, dependent, direction, discipline, entry, fighting, grant, granting, grants, irregularity, language, pool, pools, registered, registry, spells, vector

- In four sentences
- The three layers
- REAL — built, tested, on this branch
- AIR — decided in a doc, not built
- How the open pieces constrain each other
- Spells: closer than it looks
- A registered pool cannot see who is granting from it
- A granted pick has no known type yet
- Provisional — set by one agent, not decided
- Where the confusion came from (so it does not recur)
- The path — four items, then wait for a case

## portrait-and-image-picture.md

_portrait-and-image-picture · portrait and image picture_

**topics:** 2026-11-10, aside, character-image-routes, colours, drawer, editor, getters, image, link, one-or-other, pdf-generated-vs-uploaded-images, picture, pictures, portrait, randomize, switch, ux-guide, web

- The one rule
- Decided 2026-11-10 (owner)
- The editor
- Notes folded from the PDF export and player-UI work (2026-11)

## proposal-indexeddb-storage.md

_proposal-indexeddb-storage · proposal indexeddb storage_

**topics:** asynchronous, capacity, chunking, cross-tab, drawbacks, goal, indexeddb, library, localstorage, long-term, on-demand, per-key, perf-homebrew-builder-loop, plan-chunked-library-storage, recorded, risks, safari, storage

- The idea
- Why it is worth looking at
- What it is not
- Known costs, already recorded
- Risks a trial must cover
- How to trial it

## re-frame-subscribe-refactor.md

_re-frame-subscribe-refactor · re frame subscribe refactor_

**topics:** apis, cached, chain, component, computation, direct, event-utils, extract, handler, methods, re-frame, reactive, reagent, subscribe, subscription, subscriptions, verify, verify-user-session

- The Problem
- What actually happens when you subscribe in a handler
- Key Insight: Subscription Layers Matter
- Fix Patterns (Stable APIs Only)
- Pattern 1: Direct db read
- Pattern 2: Pass from component
- Pattern 3: Extract shared pure functions
- Pattern 4: Replace side-effecting subscribe with dispatch
- Pattern 11: reg-sub-raw token guard for API subscriptions
- Pattern 12: componentDidMount is NOT a reactive context
- What NOT To Do
- Don't use re-frame.flow or re-frame.alpha
- Don't use inject-sub cofx
- Don't assume you can "just read from db"
- OrcPub-Specific: Subscription Chain Reference
- Spells chain (compute-sorted-spells)
- Items chain (compute-sorted-items)
- Template chain (NOT replicated — too complex)
- character-interceptors and (path :character)
- Instances Fixed
- Last fix: Template cache via track! (12 of 12)
- Circular Dependency (Root Cause)
- Critical Bug Found and Fixed
- Files Changed
- Verification
- Risk: reagent.core/track! (new pattern)

## reagent-architecture-tenets.md

_reagent-architecture-tenets · reagent architecture tenets_

**topics:** 200, cache, caching, component, dom, freeze, hand-rolled, hiccup, keyed, memoize, re-frame, react, reagent, render, spell, subscription, task, virtualise

- 1. Build view markup in the view, never in the data layer
- 2. Derive lazily; do not materialise the world and filter afterwards
- 3. Keep subscriptions granular
- 4. Memoize on the smallest correct key, and bound the cache
- 5. Virtualise long lists
- 6. Optimise the longest task, not the total
- 7. Reagent: reactions dedupe on =, so returning fresh-but-equal values defeats caching
- 8. Load-bearing order must be pinned by a test, not assumed
- What to do instead of reaching for another cache
- When memoize IS right, so this is not read as "rip it out"
- Related
- Notes folded from the PDF export and player-UI work (2026-11)

## reframe-subscription-patterns.md

_reframe-subscription-patterns · reframe subscription patterns_

**topics:** 401, api-backed, app-db, auth, auth-state-in-app-db, context, counter, decrement, deref, fire, guard, http, loading, non-reactive, reaction, reactive, redirect, subscriptions

- reg-sub-raw HTTP Pattern
- Lifecycle
- Critical: Auth Guard Placement
- Auth Token Path
- Loading Counter
- Why a counter?
- CLJS Truthiness Gotcha
- Reset on Login Redirect
- Implementation Location
- subscribe Context Rules
- Reactive context (components) — use subscribe
- Non-reactive context — read @app-db directly
- reg-sub vs reg-sub-raw
- Debugging Subscription Issues

## registry-before-after.md

_registry-before-after · registry before after_

**topics:** 000, adding, bits, boon, boon-like, builder-form, copy-pasted, form, fully-scattered, hand-built, input-field, per-type, plumbing, registry-driven, representative, spec-valid, type, wires

- 1. Event wiring
- BEFORE — ~10 registrations, scattered across ~4,000 lines of events.cljs
- AFTER — nothing per type. One loop (written ONCE) wires every type:
- 2. DB draft state
- BEFORE — a def, a key, a fn, and a slot, in db.cljs
- AFTER — nothing per type. The slots generate from the registry:
- 3. The builder form
- BEFORE — a bespoke input-field wrapper + a hand-built form, in views.cljs
- AFTER — one line (the generic form is data):
- 4. So what do you actually WRITE to add a type now?

## release-deploy-traps.md

_release-deploy-traps · release deploy traps_

**topics:** 2026-11-27, art, bash, changelog, coderabbit, dmv, fold, folder, gitea, graphql, insert, orcpub, projects, push, rate, release, reply, review

- DMV merges and release mechanics
- Open and unchecked
- Notes folded from the PDF export and player-UI work (2026-11)

## remote-dev.md

_remote-dev · remote dev_

**topics:** 3449, codespaces, config, connections, development, environments, figwheel, figwheel-main, forwarding, gitpod, hot-reload, port, remote, ssh, tunnels, url, visibility, websocket

- The Problem
- The Discovery: --fw-opts
- What Didn't Work: CLOSUREUNCOMPILEDDEFINES
- Codespaces Auto-Detection
- Port Visibility (Critical)
- Manual Override: FIGWHEELCONNECTURL
- Files Involved
- Gotchas

## requirements-registry.md

_requirements-registry · requirements registry_

**topics:** acquisition, alias, bonuses, channels, condition, context, contributors, distinguishable, effect, entries, fact, gates, macro, prereq, registry, requirement, spellings, trigger

- An entry
- Three-state, and unknown keys are ignored
- Why entries hold predicates, not condition forms
- Adding a requirement
- Scope today
- Not to be confused with prereqs
- Why: the same fact is hand-written in three places today
- The naming, and what lost
- Kinship with prereqs — same shape, different gate
- The blocker that was not one
- What landed
- The registry now REPLACES something (2026-09-08)
- Still to do

## rescued/browser-testing-traps.md

_rescued/browser-testing-traps · rescued/browser testing traps_

**topics:** assert, browser, bytes, chromium, drives, export, pdf, playwright, quiet, re-render, rescued, response, run, scenario, script, sleeps, viewer, wait

- Browser checks (scripts/e2e/)
- Traps that cost real time
- Getting a PDF back out of the browser
- The export flow, as the UI actually works
- Console output

## rescued/comment-style-tense.md

_rescued/comment-style-tense · rescued/comment style tense_

**topics:** 1313, 2679, comment, delete, describing, journal, narration, operating, past, present, readme, reintroducing, rescued, stripping, tense, topic, unwired, warning

- Past tense goes, present tense stays

## rescued/half-caster-prepared-spells-handoff.md

_rescued/half-caster-prepared-spells-handoff · rescued/half caster prepared spells handoff_

**topics:** caster, class, dropdown, grant, half-caster, key-based, learns, paladin, phase, prepare, prepared, prepared-spells, prepares, reconciler, sibling, spell-selection, spellcasting, spells

- The user's ask
- Branch state — important
- Why this work is small — verified blast-radius traces
- The plan — detailed
- Change 1: builder UI spell-acquisition-mode dropdown
- Change 2: mode-aware caster-level dropdown
- Change 3: one-line :all grant fix — honor :spell-list-kw
- Forward-looking: what an orcbrew :all class does today
- Pre-existing fragility (out of scope, but documented)
- :level-factor omission breaks the count
- ?prepare-spell-count name-to-kw at templatebase.cljc:275
- ::prepared-spells-by-class storage keyed by class display name
- Reasoning trail — decisions made and why
- Why the plan is UI-only + one-line bug fix, not an engine refactor
- Why we considered re-keying ::prepared-spells-by-class and decided against it
- Why :acquire mode forces :prepares-spells? true
- Why builder reuses the caster schedule as the :acquire minimum, not a Wizard-accurate table
- Why the subclass builder is out of scope
- Reconciliation with claude/fix-cantrips-selection-bug-CSwVv
- What the sibling has shipped (verified by reading the branch directly)
- Where the branches touch the same files
- Logical (non-code) overlap
- Recommended merge order
- File path collision: two web-handoff.md files
- Verification plan
- Reasoning traps to avoid
- Out of scope (deliberately, with rationale captured above)
- Where to start
- Open questions for the reconciler agent
- Key files

## rescued/ui-ux-evaluation.md

_rescued/ui-ux-evaluation · rescued/ui ux evaluation_

**topics:** alchemy, builder, char, cljs, ddb, density, focus, modern, navigation, orcpub, polish, responsive, search, sort, splash, transitions, views, visual

- Architecture Summary
- Key Files
- All Pages (from route map in core.cljs:33-76)
- Current Visual State — Specific Weaknesses
- Current UX Patterns
- What Works Well
- UX Gaps Found
- In-Flight Branches Affecting UI/UX
- D&D Beyond Comparison — Perception Gap
- Visual Polish Gap
- UX Design Pattern Gap (Beyond Visual Polish)
- What OrcPub Should NOT Copy
- OrcPub's Actual Strengths vs. Competitors

## rescued/ui-ux-plan.md

_rescued/ui-ux-plan · rescued/ui ux plan_

**topics:** ------, -------, --------, char, clj, color-themes, core, css, descriptions, focus, polish, priority, theme, themes, tier, veterans, views, visual

- Context
- In-Flight Branches (Critical Context)
- D&D Beyond Comparison
- Avenue 1: Visual Modernization — Three Tiers
- What's Dated (The Gap)
- Tier 1: CSS-Only Facelift
- Tier 2: Component-Level Refresh
- Tier 3: Full Design System
- Visual Implementation Caveat
- Avenue 2: UX Improvements (Full Site)
- Priority 1: Quick Wins
- Priority 2: Interaction Quality
- Priority 2.5: Contextual Help & Onboarding (New Users Without Annoying Veterans)
- Priority 3: Page-Level Polish
- Priority 4: Deep Work (From Existing Issue Triage)
- Branch Merge Sequencing
- Key Files
- Deliverables
- Testing Gap — Must Address
- Required: E2E Visual Verification Tests
- Tooling Options
- Test Creation Trigger Rule
- Verification (This Evaluation)

## roadmap.md

_roadmap · roadmap_

**topics:** 2026-09-05, bespoke, class-feature, cross-silo, d29, feat, grant, grant-authoring, node, phase, pool, pools, registry, remaining, round-trip, silo, substrate, track

- The arc (two phases — both real, one branch)
- Status ledger (anchored to commits; detail in the linked docs)
- BUILT — Phase 1 (verified by git + BRANCH.md)
- BUILT — Phase 2 (this session)
- BUILT — Pool registry + second grant silo (2026-09-07) — pool-grant-map.md
- BUILT — AC engine + authored mechanics (this branch, 2026-09-04/05) — armor-class-refactor.md
- BUILT — Content-library management (parallel branch feature/content-library-management, PR #30)
- DECIDED (design settled; don't re-litigate)
- OPEN — Phase 1 levers & pins (from direction.md)
- Tracks — Phase 2 (the expansion, layered on Phase 1)
- Flagged conflicts (need a call — do not silently resolve)
- Doc map (so there's one place to look)
- Critical path

## rule-preview-cards.md

_rule-preview-cards · rule preview cards_

**topics:** 2026-10-20, card, closes, condition, desktop, link, mastery, mockups, opens, padding, phone, preview, prone, roll, scroll, tap, text, weapon-mastery-plan

- How it works today (verified 2026-10-20, feature/weapons-table)
- Agreed changes (owner, 2026-10-20)

## rules-override-layer.md

_rules-override-layer · rules override layer_

**topics:** armor, campaign, computation, everyone, expressed, expressible, feat, granted, layer, ledger, party, permission, permissions, prop, table-wide, tortle, wear, writs

- What it is
- Why it can't just be "make a feat for it"
- Naming
- Design constraints, from the discussion that produced this
- It should ride the shared :props vocabulary
- The mechanical hook that already exists

## runtime-toggles-and-conditional-modifiers.md

_runtime-toggles-and-conditional-modifiers · runtime toggles and conditional modifiers_

**topics:** armor, benefit, bloodied, build-state, condition, deferred, entity, equipped, flag, modifier, modifiers, play-state, player, positioning, recomputes, sheet, static, toggle

- The mechanism
- Armor (build-state condition) works similarly but auto-evaluated
- What this means for conditional / "while active" features
- Boundaries (what this does NOT do)
- Design implication (the condition/benefit registry idea)

## save-dc-sources.md

_save-dc-sources · save dc sources_

**topics:** attack, fist, intimidating, presence, proficiency, raised, robe, rod, sanctuary, save, spell, strike, stunning, tranquility, turn, undead, unholy, wis



## second-opinion-briefs.md

_second-opinion-briefs · second opinion briefs_

**topics:** 2026-12-09, blindly, brief, character-heals, chat, chatgpt, fenced, json, link, owner, pasted, reply, reviewer, reviewers, round, rounds, second-opinion, unpushed

- When to write one
- Before writing
- What the brief contains, in order
- When the answer comes back

## secrets-in-boot-output.md

_secrets-in-boot-output · secrets in boot output_

**topics:** 7-bit, aggregator, alerting, banner, blanket, boot, branding, credential, ex-info, innocuous, leak, log, logs, parameter, print, redact, settings-registry-and-boot-report, uri

- It was in four places, not one
- Redact at the boundary, and only what is logged
- The next leak goes in the startup banner
- Reporting configuration without lying about it
- Also
- Everything else the report prints

## settings-registry-and-boot-report.md

_settings-registry-and-boot-report · settings registry and boot report_

**topics:** 2026-10-17, 2026-10-19, accessor, blank-env-values, branding, compose, install, portainer, printed, registry, release, report, row, secrets-in-boot-output, setting, settings, start-up, upgrading

- Where things are
- Row keys
- Four lists, and where a setting is lost (found 2026-10-19)
- Adding a setting
- Releases and the "NEW IN" block (built 2026-10-19, feature/email-and-alerts, d8cdfb4a6)
- Branding in the report (built 2026-10-19)
- Gaps known on 2026-10-17
- "New in this release": built, see above

## share-bundle-dependency-extraction.md

_share-bundle-dependency-extraction · share bundle dependency extraction_

**topics:** cljc, cljs, closure, def, direct, entity, extractor, languages, plugins, recipient, reverse, selections, spell, spell-list, spells, subrace, subs, sweep

- Why this is not trivial
- The content types (master list)
- Important scope limit: magic items are NOT plugins
- How a character references content (direct edges)
- Transitive edges (the crux)
- Existing dangling-reference detection to reuse
- Extraction algorithm
- Risk areas
- Verdict
- Key files to implement against

## share-custom-items-plan.md

_share-custom-items-plan · share custom items plan_

**topics:** apply, by-key, cljc, custom, defs, equipped, item, items, mi5e, name-derived, sanitize, serialize, shared-custom-items, sorted-items, subs, tooltip, untrusted, whitelist-bundle

- Headline finding (dissolves the hard part)
- Resolution path (where injected defs must live)
- The one gotcha (hardest part)
- Plan (mirrors the homebrew flow)
- Security

## share-links.md

_share-links · share links_

**topics:** 404, caps, character, compressed, copy, deletes, encrypted, homebrew, kaylee, link, owner, party, presses, server, share, sharing, token, upload

- What a link carries
- How it works
- When the stored copy changes
- Pruning
- Parties
- What the server knows
- Limits, and why these numbers
- The encrypted design, kept in history
- Open
- Traps hit building it
- Checks
- Discord and long links (owner, 2026-08-12)

## someday-roadmap.md

_someday-roadmap · someday roadmap_

**topics:** 2026-11-09, 2026-11-25, 2026-12-03, auth-library-assessment, character-naming, ci-signal-plan, compressed, crit, decree, eventual, maybe, owner, patent, roadmap, roll, sheet, spell, weapons

- Items
- Notes folded from the PDF export and player-UI work (2026-11)

## source-tagged-keys.md

_source-tagged-keys · source tagged keys_

**topics:** 2026-09-13, 2026-11-10, abbreviation, author, clashes, curios, d10a, elf, first-letter-plus-last-letter, initials, key, mint, minted, override, source, stone, tag, tidewater

- What exists today
- The proposal
- What it would buy
- Settled
- Still to be said out loud, but not blocking
- As built
- A source carries its own tag (built 2026-09-13)
- How the tag and the duplicate check work (2026-11-10)

## spa-routing-architecture.md

_spa-routing-architecture · spa routing architecture_

**topics:** 1289-1326, 1828-1838, 302, 33-75, component, entity-id, handler, html, pages, password-reset-success, pedestal, redirected, route, routes, spa, unsubscribe-success, verify-success, watch-dirs

- Route Registration (3 places)
- 1. Route Map — src/cljc/orcpub/routemap.cljc
- 2. Server Index Pages — src/clj/orcpub/routes.clj → index-page-paths
- 3. Client Pages Map — web/cljs/orcpub/core.cljs → pages
- Bonus: Login Routes Set — src/cljs/orcpub/dnd/e5/events.cljs → login-routes
- Route Flow
- Server-Side Route Handlers vs SPA Pages
- user-for-email / first-user-by Returns Non-nil for Missing Users
- The pages Map in core.cljs

## spell-granting-across-silos.md

_spell-granting-across-silos · spell granting across silos_

**topics:** cast, castable, chain, class-gated, creator-declarable, magic-item, not-tested, per-silo, primitive, primitives, race, races, silo, spell, spells, sustainable, verified, wrapper

- The two core primitives (what every bespoke spell function wraps)
- Fixed spell — the chain per silo
- Spell choice — the chain per silo
- Why some work and some don't
- The sustainable fix (and the trap to avoid)
- A sixth spell "source": magic items — text-only (VERIFIED)
- Usage limits / "once per long rest" — fragmented, not creator-declarable (VERIFIED)
- Limitations / open

## spell-selection-source-fix.md

_spell-selection-source-fix · spell selection source fix_

**topics:** bom, built-ins, cantrips, codespace, error-handling-import-validation, homebrew-class-spellcasting, import, name-to-kw-audit, on-branch, ooms, pak, phase, poisoned, reconciler, remediation, sorcerer, spell-selection, toggle

- The bug (one sentence)
- Feature changes
- Committed on-branch
- Fixed this session (were uncommitted at time of writing)
- Verified research (this session, e2e)
- Verified facts / corrections to prior docs
- E2E method (why it's not run headless in the codespace)
- Still open / deferred (not part of this fix)

## spell-slot-progression.md

_spell-slot-progression · spell slot progression_

**topics:** artificer, caster, factor, factors, half-caster, integer, multiclass, multiclassing, pact, per-level, progression, slots, solo, sorcerer, spell-granting-across-silos, table, tables, warlock

- How slots are computed today — VERIFIED
- The overload — why Artificer can't be expressed — VERIFIED
- Warlock vs sorcerer when multiclassing — VERIFIED
- Agreed design — DESIGN (this thread, not built)
- Relation to other docs

## spellbook-print.md

_spellbook-print · spellbook print_

**topics:** cards, chapter, column, columns, crest, figures, head, heading, level, opentype, packed, pact, prep, re-split, slots, spell, spellbook, taller

- What it prints
- Why the layout works the way it does
- Lining figures
- Emblems
- Fixed on the way
- Review history

## srd-2024-coverage.md

_srd-2024-coverage · srd 2024 coverage_

**topics:** 2014, 2024, 285, 313, 317, 319, 322, 5etools, armor, conditions, counterpart, editions, monsters, open5e, species, srd, text, weapons

- Content
- SRD membership per 5etools (verified 2026-10-06)
- Breadth survey — phase 1 (2026-10-06)
- Rules and reference (no e5 data namespace)
- Conditions, check B (2026-10-07)
- Rules (2014), check B (2026-10-08)
- Equipment: weapons, armor, gear, check B (2026-10-08)
- App-side work, no SRD counterpart
- Known gaps in what IS done
- Counting these files correctly

## srd-2024-implementation-notes.md

_srd-2024-implementation-notes · srd 2024 implementation notes_

**topics:** 2014, 2024, condition, damage, dial, edition, editions, exhaustion, expressed, feat, goblin, grappled, idea, lineage, mechanical, open5e, prose, species

- The structural shifts, measured
- 1. Subraces became lineages
- 2. Backgrounds grant ability scores and an origin feat
- 3. Fighting styles became feats
- 4. Monster stat blocks changed format
- 5. Telling two editions of the same item apart (UX)
- 6. The rules tier — smaller than feared, but only readable by hand
- A measurement caution, learned the hard way
- Idea
- 7. Rule interlinking and indexing (owner ask, 2026-10-05)
- 8. The app is already a 2014 SRD. The gap is surfacing, not content.
- 9. Mechanical enrichment — the axis this track kept dropping
- 9a. What else is prose that should be data

## srd-2024-integration.md

_srd-2024-integration · srd 2024 integration_

**topics:** 2014, 2024, approaches, builtin, content, extraction, fireball, granularity, introduce, logic, modifier, precedence, reorder, revised, shells, srd, srd-vs-plugin-content, tier

- Key Constraint: Mix-and-Match
- How Data Extraction Helps
- The Real Problem: Overlapping Keys
- Possible Approaches (not decided)
- What Needs Investigation
- Addendum 2026-09-11 — versioning granularity (UNVALIDATED THEORY)
- The case that constrains it
- What the engine already does
- The trap: filter, don't reorder
- Granularity for the UI
- Consequence to decide deliberately
- What would validate or kill this
- Related Files

## srd-2024-roadmap.md

_srd-2024-roadmap · srd 2024 roadmap_

**topics:** 2014, 2024, 2024-only, 2026-10-07, 5etools, content, edition, editions, monsters, open5e, owner, pdf, served, spells, srd, srd-2024-coverage, text, trunk

- Long-term goal: a pure SPA
- How SRD data is loaded
- One pipeline: the app's SRD data is generated, not hand-kept (planned 2026-10-11)
- One loader for the SRD and for homebrew
- The ladder
- The plan: breadth first
- Four sources, two comparisons
- Phase 1 — the breadth survey (done 2026-10-06; results in the coverage map)
- Phase 2 — order the content types (done 2026-10-07)
- Phase 3 — per content type, in that order
- Rules (2014), through phase 3
- Conditions, partly through phase 3
- Spells, already partly through phase 3
- Decided
- Wanted, not yet scoped
- Open decisions
- What blocks what
- Known debt in what exists

## srd-data-consumers.md

_srd-data-consumers · srd data consumers_

**topics:** 2026-10-11, 286, 3083-3150, armor, belts, facts, few, generated, items, load-time, lower-cases, magic, mechanics, monsters, speeds, spell, srd-2024-roadmap, sub

- The two facts that shape any move
- Per type
- Magic items carry code
- Keys

## srd-improvements.md

_srd-improvements · srd improvements_

**topics:** 2014, 20d6, concentration, conditions, damage, data, dice, editions, explosion, magic, monster, open5e, previews, rolls, spell, spells, srd, text

- How this was measured
- What the app shows today
- Defects in the shipped 2014 data
- What is prose that should be data
- Spell rolling data: open5e's size against a compact form (measured 2026-10-24)
- What verifying open5e's spells taught us (2026-10-13)
- Built (PR #58, 2026-10-08)
- Built (PR #61, 2026-10-08)
- Wanted, not built
- Features the data would unlock
- Where the work would land
- Open

## srd-pdf-as-source-of-record.md

_srd-pdf-as-source-of-record · srd pdf as source of record_

**topics:** 1959, 321, 339, carriage, conjuration, delta, dnld, import, items, name-level, open5e, pdfs, school, spells, srd, srd-2024-intergration, srd-5, srd-ogl

- Extracting
- Trap 1: the 5.1 text layer is pathological
- Trap 2: Python's newline translation silently defeats the fix
- What validating the SRD 5.2 import found
- Why no existing guard catches this
- How to reuse this
- Deriving the edition delta from the SRDs alone
- What the delta says
- Against the import's hand-made delta

## srd-vs-plugin-content.md

_srd-vs-plugin-content · srd vs plugin content_

**topics:** acolyte, base-class-options, battle, college, content, discarded, folk, grappler, hardcoded, hero, master, non-srd, phb, plugin-backgrounds, plugin-feats, plugin-races, plugins, races

- The Distinction
- What's Hardcoded (SRD)
- Finding discarded content
- What Comes From Plugins
- Lesson Learned

## start-build.md

_start-build · start build_

**topics:** 2026-10-30, 2026-11-02, amber, badge, css, disk, file-time, folder, french, lein, outweigh, port, prefix, repl, spit, stamp, start, worktree

- Regenerating CSS without a second lein process

## starting-equipment-override-ledger.md

_starting-equipment-override-ledger · starting equipment override ledger_

**topics:** addressing, base, bases, equipment, frozen, gensym, group, groups, growable-option-menus, item-key, ledger, map-to-map, minted, option, recompiler, srd, stable, sub-choice

- The shape (what a ledger addresses)
- The missing shape: groups/options have no stable id
- SRD bases are frozen forever
- Name fidelity is a key-stability prerequisite
- The op set (tiny)
- Shapes / edge cases to handle (the checklist)
- References

## starting-equipment.md

_starting-equipment · starting equipment_

**topics:** barbarian, builder-item, choice, class, consumption, delta, detach, equipment, expand, export, grants, ingestion, keys, pseudo-keys, serializable, srd, sub-selection, untouched

- The one thing that makes this cheap
- Two ways to express equipment on a class map
- 1. Shorthand keys — plain data, serializable, the UI target
- 2. The full "(a) or (b)+(c)" form — serializable, and IS a UI target
- How consumption works (what to expect on the character)
- Vocabulary a builder UI picks from
- Save / validation
- Builder UI (where it slots in)
- Start from an SRD class + the override delta
- On-disk delta format (data integrity)

## style-and-branding-audit-prompt.md

_style-and-branding-audit-prompt · style and branding audit prompt_

**topics:** 2026-11-16, audit, audit-only, audits, branding, cleanup, despite, inventory, layer, messy, near-duplicate, paste, piled, plans, prompt, rails, stylesheets, went

- The job
- Scope
- Read first
- What to find (each finding: file:line, the compiled CSS or a computed style as evidence, where it is used)
- How to measure: ground truth, not grep
- The roadmap
- Rules for this run
- Report back

## subscribe-diagnosis-techniques.md

_subscribe-diagnosis-techniques · subscribe diagnosis techniques_

**topics:** app-code, approach, atom, cljs, dispatch, function, infinite, inner, loading, namespace, patching, preload, property, recursion, stack, subscribe, trace, warnings

- The Problem
- What Doesn't Work
- Patching re-frame.core/subscribe with set!
- Patching rf-subs/warn-when-not-reactive with set!
- re-frame.loggers/set-loggers! in the app entry namespace
- What Works
- Option 1: Monkey-patch re-frame.core/subscribe in the app entry ns
- Option 2: Figwheel Preload (catches namespace-loading warnings)
- Reading the Stack Trace
- Common Culprits
- Cleanup

## subscribe-refactor-phase2.md

_subscribe-refactor-phase2 · subscribe refactor phase2_

**topics:** chain, cljc, low, pdf, phase, plugin-data, prereq, pure, race-map, reactive, reg-sub-raw, shouldn, spec, ssot, subscribe, subscribes, user-imported, warnings

- Context
- Fix Patterns (New in Phase 2)
- Pattern 5: SSOT pure function with @re-frame.db/app-db
- Pattern 6: Thread parameter from caller
- Pattern 7: Plugin-data map parameter
- Pattern 8: reg-sub-raw for conditional subscription
- Pattern 9: Move subscribe from closure to render scope
- All 13 Fixes
- Files Changed
- Requires Added
- Verification
- Pattern 10: Top-level def with partial → defn
- Lessons

## support-session-ledger.md

_support-session-ledger · support session ledger_

**topics:** 2026-09-20, 695, bodies, booted, cherry-picked, commits, fa4, fork, hotfix, icon-font-failure, locale, locale-safety, port, proxy, session, upstream, upstreamable, windows

- WHERE WE ARE — 2026-09-20, paused mid-review
- The Copilot review — 6 medium + 1 low, NOT yet triaged
- Why the comment bodies could not be read, and what would work
- Next actions, in order
- Not done, and not claimed
- Shipped
- About hotfix/locale-safety
- Built, in no branch
- Open — needs a decision, not just work
- Open — small, self-contained
- Verified on 2026-09-20 — previously listed as unverifiable
- Unverified — do not report these as done
- Corrections worth keeping

## test-suite-state.md

_test-suite-state · test suite state_

**topics:** 2016, assertions, cljs, debt, e2e, errors, failures, figwheel, harness, jvm, lazy, pre-existing, spec, suite, theater, unresolved, unrun, unshallowed

- 0. Current measured state — 2026-09-12, feature/grant-rows (after the integration merge)
- 0.1 Earlier measured state — 2026-09-05, feature/fighting-style-authoring
- 1. What runs where (the gate reality)
- 2. Pre-existing cljs failures (10 failures / 3 errors)
- 3. The ::character spec / character-test.cljc saga (verified via unshallowed git)
- 4. The built/computed character has no validation spec (verified)
- 5. Open decisions / recommendations (so we don't re-litigate)
- Reagent traps

## testing-infrastructure.md

_testing-infrastructure · testing infrastructure_

**topics:** assertions, break, classpath, cljs, cljs-headless-harness, compile, conditionals, effects, extracting, fail-first, handlers, namespace, ranger, re-frame, re-frame-test, reg-event-db, testing, utilities

- Verified Facts
- Test Runners
- What lein fig:test Actually Does
- Directory Layout
- Homebrew test fixtures: two packs, two jobs
- Library Truths (Verified, Not Assumed)
- re-frame.test Does NOT Exist in re-frame 1.4.4
- What You CAN Do Without re-frame-test
- What You CANNOT Do Without re-frame-test
- Testing reg-event-db vs reg-event-fx
- charactertest.cljc Is Not CLJS-Compatible (Fixed)
- CLJS Compiler Compiles Everything on Classpath
- Clojure/CLJS Gotchas Encountered
- (seq nil) Returns nil, Not ()
- .cljc File Location Matters
- Reader Conditionals for Browser APIs
- Namespace Architecture (Post-Refactor)
- Test Patterns
- Pattern: Testing a reg-event-db Handler
- Pattern: Testing a .cljc Pure Function
- Anti-Pattern: Garbage Assertions
- Notes folded from the PDF export and player-UI work (2026-11)

## tracked-issues.md

_tracked-issues · tracked issues_

**topics:** 128, 2026-09-05, 767px, canvas, ceiling, combobox, datomic, desktop, layout, native, phone, pinterest, postgres, severity, sniff, transactor, viewport, width

- Datomic transactor crashes — investigate Postgres migration
- Summary
- Immediate mitigation (low risk, config only)
- Permanent fix
- Related
- localStorage corrupt data persistence
- Problem
- Proposed fix
- Content-library management — remaining work
- Example / demo content tier
- Also parked (with reasons — do not lose)
- Route character images through the browser instead of fetching them server-side
- What was built
- The measurement, taken
- What it does not settle
- PDF export follow-ups
- Layout is chosen by user agent, not by viewport width
- Where
- Consequences
- Window the combobox row list, and reach the 969-option monster picker
- Windowing
- The monster picker
- A value removed from a character is never removed in storage (#295)

## typed-keys.md

_typed-keys · typed keys_

**topics:** ancestry, background, built-in, dragonborn, flat, granted, heal, heals, home, offered, pick, picks, pool, selection, type, type-blind, typed, upgrade

- What went wrong (verified)
- Where a pick's type is known
- Before you change anything here
- Not checked

## unsaved-knowledge-on-prunable-branches.md

_unsaved-knowledge-on-prunable-branches · unsaved knowledge on prunable branches_

**topics:** 2026-07-04, 2026-09-12, 204, absent, auth-state-in-app-db, blob, branches, claude-branch-triage, conclusions, knowledge, nine, non-, prunable, ranked, stringification, tip, triage, unique

- The headline: agents/develop holds 70 of the repo's 128 KB docs
- Why the guard did not catch this
- A doc was deleted by the commit that was supposed to relocate it
- Lift these before deleting
- Drop these — superseded by better docs that already exist
- Recommendations
- What is not known
- Revisions

## upstream-issues.md

_upstream-issues · upstream issues_

**topics:** 728, 729, 736, area, batch, changelogs, dev-site, dmv, gets, issue, issues, owner, polish, posted, remote, testers, umbrella, upstream

- Words used here
- Which changes get an issue
- Checking where a bug reached
- Writing and posting
- When to do it
- Notes folded from the PDF export and player-UI work (2026-11)

## ux-guide.md

_ux-guide · ux guide_

**topics:** amber, assets, box, column, desktop, details, footer, legal, notice, phone, planned, player, png, portrait, row, undo, ux-guide, width

- A floor, not a ceiling
- Show it beside the control that changes it
- Size things by the layout, not by their content
- Nothing hides, and each fact has one home
- Label only what the player would miss
- The fallback is the exception
- Quiet, unless the player must act
- Mistakes cost nothing
- Words
- Where things go
- Phone to desktop, and how designs are reviewed
- Decisions log
- Site footer (owner, 2026-11-17)
- Owner's notes (recorded 2026-11-01)
- Decided 2026-11-02 (owner)
- A card with its own background sets its own text colour (found 2026-11-05)
- Focus rings
- The portrait drawer's CSS traps
- Notes folded from the PDF export and player-UI work (2026-11)

## verification-discipline.md

_verification-discipline · verification discipline_

**topics:** armed, baseline, behavior, bracers, caller, characterization, check, claims, confident, falsifiable, fixture, freeze, green, miss, perf-homebrew-builder-loop, proves, synthetic, tells

- Lessons (each with the concrete miss that taught it)
- A check that has never failed has never been tested
- The rule
- Making it mechanical
- Audit: which of this repo's guards actually discriminate
- Comparing the existing codebase to a proposed upgrade (the method)
- Search the dead/old code too, not just the live surface
- A green (or red) number proves nothing if the FIXTURE doesn't match real content
- A test whose contributors share a magnitude proves nothing
- A comparison is only as good as its baseline — verify the baseline by CONTENT
- Benchmark rules: warm up, and measure cost not proxies
- Reading the code tells you what could happen; only running it tells you what does
- Probe defects that produced confident wrong answers
- Measure the right thing
- Related

## views-builders-split.md

_views-builders-split · views builders split_

**topics:** builder, builders, child, classes, cljs, concept, consistency, deps, helpers, imports, infrastructure, monster-only, race, race-only, shared, split, toolkit, truly

- Context
- Architecture
- Dependency Rule (Critical)
- What Stays in builders.cljs (~640 lines)
- What Moves to Child Files
- File Manifest
- Decisions & Gotchas
- 1. class is a JS reserved keyword
- 2. spell-selector and modifier-level-selector stay shared
- 3. option- naming convention — when to move
- 4. option-skill-expertise-choice and option-skill-proficiency-choice are defs
- 5. damage-dropdown-values is a def, not defn
- 6. Small files are OK for consistency
- 7. Boon + invocation share warlock.cljs
- 8. combat.cljs needs NO changes
- core.cljs Route Updates
- Verification

## weapon-damage-model.md

_weapon-damage-model · weapon damage model_

**topics:** 2026-10-17, attack, blade, champion, charges, crit, damage, extra, handoff-weapons-table, mastery, period, periods, sometimes, sun, vorpal, weapon, weapon-data-model, weapon-mastery-plan

- Where it lives (feature/weapons-table)
- The fields
- Why it is shaped this way
- Traps
- Not built yet
- Value references (2026-10-26)

## weapon-data-model.md

_weapon-data-model · weapon data model_

**topics:** authored-tag, boolean, firearm, flags, mapping, melee, mistype, not-melee, predicate, present-or-absent, ranged, ranged-only, thrown, two-handed, versatile, weapon, weapon-damage-model, weapons

- Fields
- Traps
- Invariants, verified against the data
- Authoring against these

## weapon-mastery-plan.md

_weapon-mastery-plan · weapon mastery plan_

**topics:** 2026-10-21, 2026-10-26, attack, band, dawn, dusk, graze, long, masteries, mastery, owner, rest, srd, tap, topple, undo, vex, weapon

- The rule
- What exists, and where (verified 2026-10-19)
- On this branch (feature/weapons-table)
- In the shared character code (all branches)
- On other branches
- The eight masteries in the vocabulary
- Value references
- Decided
- Mastery text: where it is stored and how it is shown (analysis, 2026-10-20)
- What the app already has
- Storage: separate on disk, one shape in use (recommended)
- Display: the summary in the band, the full text one hover or tap away (recommended)
- Mastery from the player's side (owner, 2026-10-20)
- Swapping masteries (SRD 5.2.1, checked 2026-10-21)
- Decided, round 5 (owner, 2026-10-21)
- Undo for a rest: plan (2026-10-21, awaiting owner)
- Decisions for the owner
- Plan (after the decisions)

## weapons-extra-damage-design.md

_weapons-extra-damage-design · weapons extra damage design_

**topics:** 44px, charges, chip, colour, crit, damage, dot, dots, effects, extra, hit, menu, on-hit, roll, rolls, strip, tile, vicious

- Decisions
- Damage-type palette
- Suggested data model
- Not designed yet; ask the user before building
- Trial checklist
- Review (2026-10-16)
- Owner decisions on the review (2026-10-16)

## weapons-extra-damage-handoff.md

_weapons-extra-damage-handoff · weapons extra damage handoff_

**topics:** 1d8, 2d6, ablaze, blade, colour, damage, dark, deals, extra, frost, radiant, roll, strip, sun, thunder, tile, type, undead

- The problem
- The five cases, from SRD 5.1 (text checked)
- What is decided and must not change
- The squeeze
- Please deliver

## weapons-table-follow-ups.md

_weapons-table-follow-ups · weapons table follow ups_

**topics:** 2024, 713, band, branding, cast, fighting-style-vocabulary-gap, fmy7pe4i1k8noalgwxgcf3, low-strength, mastery, monks, plumbing, roll-result, smite, srd-improvements, summaries, upstream, weapon-mastery-plan, weapons-table

- Waiting on 2024 data (the owner keeps 2024 content off this branch)
- For the refactor's homebrew vocabulary
- SRD text, Stage 1
- Smaller gaps

## weapons-table-spec.md

_weapons-table-spec · weapons table spec_

**topics:** 1d10, 2026-10-15, amber, blue, buttons, chip, damage, dark, grey, headings, preference, restrains, row, shield, study, versatile, weapon, white

- The parts and their names
- Agreed
- Open
- Wanted, not yet scoped
- Rejected: do not bring back
- How mockups are made

## worktree-tools.md

_worktree-tools · worktree tools_

**topics:** 2026-12-07, checkout, dangling, e2e-runner, install, installs, lein, link, links, lockfile, npm, pin, playwright, reports, root, worktree, worktrees, writing-browser-tests

- Inventory
- How the shared install works

## writing-browser-tests.md

_writing-browser-tests · writing browser tests_

**topics:** break, click, desktop, disposes, e2e, e2e-runner, fast-browser-probes, guessing, phone, pidfile, probe, pulse, run, suites, unseen, view, wait, worktree-tools

- Start from a working test
- 1. Load the character with the app's own event, not by clicking the builder
- 2. Check after the page has changed, never right after the action
- 3. A missing control is a FAIL, never a crash
- 4. A phone is not a narrow desktop window
- 5. With no saved character, send one update at a time
- 6. Standing in for data the branch does not have yet
- 7. Run on your own port
- 8. Prove each check can fail, and keep it affordable
- 10. A real die can make a check fail 1 run in 20
- 9. Screenshots for review
- More traps
- Notes folded from the PDF export and player-UI work (2026-11)

