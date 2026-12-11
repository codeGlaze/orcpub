# Expertise areas: what a session loads at start

`.claude/hooks/expertise.sh` (SessionStart) prints every section below whose match lines fit the
session: `branches:` is a regex on the current git branch, `dirs:` a regex on the worktree folder's
name, `always: yes` fits every session. How it works and how a section graduates:
[expertise-chats.md](expertise-chats.md).

A section holds what every session in that area must know before its first step: owner corrections
still in force and live traps, word for word, then pointers. Detail lives in the KB page the
pointer names. Keep each section under 2.5 KB: several can load together, and past ~9 KB the hook
only names them. These were six files in one machine's `~/.claude/expertise/` until 2026-12-02.

## Agent harnesses (Claude Code, Cline, Copilot)
- branches: `(agents/develop|harness|cline|perf/srd-spells-static)`
- dirs: `^(orcpub|orcpub-agents|cline-hook-test|orcpub-claude-guard|orcpub-cline-bench-.*|orcpub-srd-spells)$`

- **Never say "row N" bare** (owner, 2026-12-02): give its meaning every time, e.g. "row 7 (write the 13 skill files)". Handoff prompts open with the row's plain summary.
- Tooling agents need now (review-link fetching; again the same day, the claim checker in Cline's guard: "just add the py permissions needed now -_-") is not deferred to a later row just because the plan bundled it there: build it now and record it in the plan (owner, 2026-12-02).
- New harness ideas go INTO the plan's rows, never beside them (owner + reviewer, 2026-11-30: I proposed three skills as a side project; srd-data was already row 7). Skills only work with row 8's index and row 11's reminders: Nemotron ignores a skill unless it is named.
- Moved word for word (2026-12-03, 2026-12-07): plan versions, the `git stash`, Cline task-link and replay-in-its-own-repo traps: [agent-harnesses.md](agent-harnesses.md), "Harness traps".
- **Harness work found in a code-branch chat gets its own chat, never that branch's next step** (owner, 2026-12-02: "did we just drive into the cline plan work? what happened to the roadmap?"). A PR #103 chat filed the hook promotion as a harness-plan row and handed it off ahead of the PDF Options work. Record it in the plan, give the owner a separate prompt for it, and keep the branch's handoff pointing at its own roadmap.
- Install kits myself; UI toggles are the owner's. Claude launches Cline tasks itself, unattended (owner, 2026-12-07: "the point of these tests is to work out the kinks in claude launching and handling cline - you do it"); how: "Harness traps" in agent-harnesses.md. Never ask for a new VS Code window: Cline moves itself with `cd <wt> && `.
- Cline alone is the floor: every row must work with Claude absent.
- **Stay on the shared core** (owner, 2026-12-10: "why are you reorganizing to load something flaky when we've been focused on core files like agents"): no Claude-only loading paths (`~/.claude/rules/`) in place of `AGENTS.md`, skills and checks. Side work is frozen until the finish line passes: [harness-plan-review-2026-12-10.md](harness-plan-review-2026-12-10.md). Don't end every reply with a new yes/no question (owner: "i feel like i'm being rushed").
- orcpub-agents belongs to the harness chat (owner, 2026-12-03). Code-branch chats use `orcpub-agents-for-<branch>` (GIT_WORKFLOW.md); one wrote here and its push carried an unapproved protected commit live. Before every push: `git log origin/agents/develop..HEAD`, only your commits.

Detail: [plan-agent-harness.md](plan-agent-harness.md), [benchmark/README.md](benchmark/README.md), [agent-harnesses.md](agent-harnesses.md), [expertise-chats.md](expertise-chats.md), [second-opinion-briefs.md](second-opinion-briefs.md)

## Release, deployment and DMV merges
- branches: `^(premerge/|fix/release|hotfix/|release/)`
- dirs: `^orcpub-dmv$`

- **Nothing on the DMV pre-merge branch reaches GitHub**: it carries DMV branding and private portrait art. Agents push with plain `git push gitea <branch>`; git reads the token itself. The token (`~/.config/dmv/gitea-token`) is there for agents to do Gitea transactions, the API included (owner, 2026-12-03: editing PR #10 was mine to do, not his). Use it without printing it or writing it into a command: `curl -H @<(printf 'Authorization: token %s\n' "$(cat ~/.config/dmv/gitea-token)") https://code.dungeonmastersvault.com/api/v1/...`.
- **"Our remote branch" with branding means the DMV Gitea**, base `dmv`. The pattern is a pre-merged PR from `premerge/integration-to-dmv`. Update that branch; do not make a new one.
- **DMV's `fork/` files are real implementations; `integration` has stubs and new hooks.** Merge by taking integration's structure and new functions with DMV's values re-applied. Branding, wording and defaults: DMV wins. Logic, validation, accessibility: integration wins. `orcpub.env/value` treats blank as unset, which is wrong for DMV's integrations, where empty means off.
- **DMV has no robots.txt on purpose**: it wants search engines. `integration` disallows nearly all.
- **Subagent conflict resolution needs reviewing.** One flipped DMV's "empty value disables Matomo" and took a robots.txt that would de-index the live site, while reporting success. Read what it changed against live behaviour, not just its test counts.
- **The art overlay (`profiles.clj`) breaks the art tests** in any folder that has it: 12 false failures. Keep it in the checkout the owner browses from, never in a branch folder that runs the checks.
- **Docker releases come only from upstream `develop`, not the owner's fork.**

Detail: [release-deploy-traps.md](release-deploy-traps.md), [dmv-premerge.md](dmv-premerge.md), [dmv-production-changes.md](dmv-production-changes.md), [docker-swarm-compat.md](docker-swarm-compat.md), [plan-email-and-alerts.md](plan-email-and-alerts.md), [client-ip-behind-proxies.md](client-ip-behind-proxies.md)

## PDF export, PDF Options and the player sheet
- branches: `^fix/pdf-export$`
- dirs: `orcpub-pdf-export`

- **Build UI from established blocks.** A new surface copies an existing sheet's values
  (`.rest-fab-sheet`: #2c3445 dark / #fff light) and takes `.main-text-color`; read
  `docs/design/style-guide.md` + `docs/kb/ux-guide.md` BEFORE styling. Dark text on a dark panel
  was rejected outright. Style guide rule 6 records it.
- **Ask about odd undocumented patterns, don't copy them.** Modals "dark in both themes" (#1a1e28)
  is an OVERSIGHT per owner, not a rule.
- **PDF space is precious (owner, 2026-11-11):** "we did a TON of work on the PDFs to keep things
  tight"; a page per non-class source (a Tiefling page for 3 spells) is waste. Before proposing PDF
  layout, read spell_packing.cljc (pack, relabel-instructions, headings drawn on a class's first
  box) and kb pdf-form-techniques.md ("draw computed marks, do not add fields"). Proposed: one
  "Traits & Feats" box fitted into a free box, numeral blanked, heading drawn.
- **LOOK at every render before publishing; never ship a flawed shot with a "known flaw" note**
  (owner: "Did you LOOK at those results... it's a mess"). Also: "sheet headers aren't used
  appropriately and the font size is off" -> use the bar as packing does (caption narrow, source
  wide, stats above) and match the printed row size (~6 pt Nimbus Sans, measured by the harness).
- **Measure, zoom, stress** (owner, 2026-11-12: "you're clearly not measuring"): compute
  element boxes and check overlaps/clearance in code; look at 600 dpi crops, not whole pages;
  stress with every field at its SRD maximum before showing a design. Icons are designed SVG
  assets with measured boxes, never drawn ad hoc at render time.
- **Owner-supplied assets are the answer, not a someday** (owner, 2026-11-12: "I provided the sigils
  as replacements instead of spinning in circles"). Use them now.
- **Owner-picked fork work ships with its branch** (owner, 2026-12-03: "jfc man it's suppose to be
  part of this branch and PR"). Shared half in the PR; DMV's half in the pre-merge, tested there.

Detail: [pdf-generation-architecture.md](pdf-generation-architecture.md), [pdf-form-techniques.md](pdf-form-techniques.md), [portrait-and-image-picture.md](portrait-and-image-picture.md), [plan-spell-uses-by-source.md](plan-spell-uses-by-source.md), [ux-guide.md](ux-guide.md)

## Inventory and kits
- branches: `^feature/inventory-kits$|inventory`
- dirs: `orcpub-inventory`

- New controls match neighbouring sizes: an oversized Worn|Off segment drew "why would you do that". Same icon repeated three times was flagged; give status lines no icon.
- Reuse shared pieces before writing parallel ones: kit notices are `notifications/callout` (`:quiet?`, `:title`, `:actions-below?`), the item search is `inventory-combobox` with a `:preset`. One namespace per domain (`orcpub.dnd.e5.inventory` + `views.inventory`), no file per concept.
- Owner: the Manage inventory controls look unpolished next to the kits block, because they are custom (`.inv-combo-preset` "+ Adding items" / "Packs ×" pills, a greyed dashed "Add a kit" slot that reads disabled, `.seg`). "The site HAS styling and button elements": build from existing ones (`.chip`, `.link-button`, `.form-button`, `.toggle-switch`; docs/design/style-guide.md section 5), even when tweaking.
- Owner (2026-11-16): an amber neutral-state Add a kit tile outranked the white kits ("bright orange add, white list :p"). Hierarchy rule: content outranks its add control; amber is for state (selected, narrowed), not for a resting action. Check the block's loudest element in every shot before sending it.
- Owner (2026-11-15): that the mocks had become aimless iteration after I mocked a scope pill INSIDE the search box acting as a dropdown. No research backs that; I invented it. Before mocking any control, name the documented pattern it follows (Baymard, NN/g, Material/Carbon) or don't show it.
- Owner (2026-11-16): "research how search boxes with pill filters are supposed to work". Research the pattern BEFORE the first mockup, not after three rejected rounds.
- Say plainly what a fix does NOT change: he looked for the Manage-inventory polish after only the "Add a kit while off" fix shipped, and thought it had not loaded.

Detail: [plan-inventory-kits.md](plan-inventory-kits.md) (see "Owner corrections and traps carried from the area notes"), [writing-browser-tests.md](writing-browser-tests.md), [ux-guide.md](ux-guide.md), [release-deploy-traps.md](release-deploy-traps.md)

## Homebrew sources, keys and the reference lists
- branches: `(rescued-claude-tests|homebrew|orcbrew|reference|source-tag|generator)`
- dirs: `^orcpub-rescue$`

- `docs/kb/source-tagged-keys.md`: how a source's short tag works. READ IT, don't just cite it:
  a mockup was once built on half the facts because it was cited unread.
- A question offers one yes and one no. Two different yeses got the wrong one picked.
- No micro branches: findings from a clean-up go on the one branch for it.

Detail: [source-tagged-keys.md](source-tagged-keys.md), [key-collision-behavior.md](key-collision-behavior.md), [filtered-list-staleness.md](filtered-list-staleness.md), [homebrew-guard.md](homebrew-guard.md), [plan-homebrew-generator.md](plan-homebrew-generator.md), [writing-browser-tests.md](writing-browser-tests.md)

## Running origin/integration locally
- dirs: `orcpub-integration-run`

- Git-ignored files are missing from a fresh worktree. Symlink `.env` and `lib/com/datomic/datomic-pro` from the main checkout, or the server and `scripts/common.sh` cannot start. `.gitignore` covers both, so the symlinks never reach a commit.

Detail: [e2e-runner.md](e2e-runner.md) ("Local servers and environment traps")
