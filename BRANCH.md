# Branch Context: agents/develop — and the project's live state

Agent config, onboarding docs and the knowledge base. `.claude/` is tracked here because the
code branches gitignore it — this is the only place the hooks and skills can be versioned.
**This file is also the project-wide state and plan:** `agent-setup.sh` inlines it into every
code branch's `CLAUDE.md`, ahead of that branch's own handoff (`branches/<branch>.md`).

Carries integration's code, merged in periodically. Deliberate: KB docs cite `file:line`, and
a stale branch cites lines that have moved.

Moved out word for word: finished work and merge lists in
[`branch-md-2026-12-02.md`](docs/kb/branch-md-2026-12-02.md) (with the coverage list) and
[`branch-md-2026-10-23.md`](docs/kb/branch-md-2026-10-23.md); roadmap detail in
[`someday-roadmap.md`](docs/kb/someday-roadmap.md).

## Current state

*Updated 2026-11-18, checked against `git` and `gh` that day. Update at every milestone — nothing
else here carries live state.*

### Releases

- **Only the August Summer Patch is upstream** (checked 2026-12-14 against `upstream/develop`): upstream #674
  (`contrib/summer-fixes`, merged 2026-11-07) is our `develop` as of 2026-09-07 plus 8 sharing commits
  from 2026-08-09 to 08-12; no tag. **None of our release PRs into `develop` has gone upstream:** #32 (2026-11-05),
  #91, #95, #98 (all `integration`). Upstream #695 (`hotfix/locale-safety`, mirrored as our #35) is open since 2026-09-20.
- **Trap: #32 closed 57 upstream issues without its code going upstream.** Its description says
  "Closes Orcpub/orcpub#N"; all 57 were closed upstream 2026-11-05, the day #32 merged into our fork.
  Never write a closing keyword for an upstream issue in a fork PR: [upstream-issues.md](docs/kb/upstream-issues.md),
  "Closing keywords in fork PRs". Whether to reopen them is open for the owner.
  The Summer Patch Highlights paragraph does not mention the Rules tab (owner's call).
- **The Long Rest Update is on our `develop`** (2026-11-20): #91 (`integration` into `develop`, PRs #82 to #90) merged with the owner's yes, `4ea30d5e4`. Not upstream: that needs the owner's separate yes. The DMV pre-merge (`premerge/integration-to-dmv`, gitea PR #10) carries the same `integration`.
- **Release order (owner, 2026-11-29):** finish updating `integration` first; then #98 (`integration`
  into `develop`) merges; that merge is the trigger for the Gitea DMV pre-merge, which first takes in
  every admin commit on `gitea/dmv` (checked 2026-11-29: the admin's CI and workflow commits up to
  `51ea1ee3f`, 2026-11-24, are already in `premerge/integration-to-dmv`; check again at that time).
- **Release steps, each when the owner says so:** a new release PR takes `integration` into our
  `develop` (owner, 2026-11-18: yes on our repo, after #89); the bundle-size browser test runs on
  `integration` first. **Nothing goes upstream without the owner's separate yes**; an upstream PR
  drops the fork-only files below and its text is drafted for the owner.
- **The dev site runs `codeglaze/orcpub` `develop`** (owner, 2026-11-11). A fix reaches testers only
  once a release PR takes `integration` into `develop`; for a "fixed, not on the dev site yet" list,
  use `git log --merges --first-parent origin/develop..origin/integration` plus open PRs.
- **SRD data** is generated on `srd52/develop` from the open5e clone's `srd-corrections` branch:
  [srd-improvements.md](docs/kb/srd-improvements.md); open5e corrections are filed upstream as PRs
  #995-#997 and #999, issue #998.
- **Upstream issues:** #704 (two-tab character contamination, below) and #705-#712, umbrella issues
  for outcomes no issue covered. The changelog cites them.
- **Fork-only files** (standing rule, owner, 2026-10-16: may live on our `develop`, removed before any
  PR to Orcpub/orcpub; the rule is in AGENTS.md, "PRs and releases"). Add each new one here:
  - `.coderabbit.yaml` (added on #64, so already on `integration`: reviews PRs into `develop` and
    `integration` once each, not on later pushes, since #71);
  - `.github/workflows/agent-trailers.yml` (added on #77: fails a PR whose commits carry agent
    trailers or session links);
  - `.github/workflows/branch-shape.yml` (fix/release-cleanup: file count and stray files).
- **Merge gate and CodeRabbit limits:** the rules are in `AGENTS.md`, "PRs and releases", and the
  mechanics in `docs/GIT_WORKFLOW.md`, "CodeRabbit" (moved 2026-10-23, so agents on code branches see
  them). Measured detail: the Advanced plan refills 10 reviews an hour
  below 50 in its rolling window and 1 an hour at 80+ (1 an hour on 2026-10-21); Greptile's trial is
  out of credits; plain `@coderabbitai review` works only while automatic reviews are paused
  (checked 2026-10-16 on #64); `.coderabbit.yaml` turns automatic reviews off (#73). Source: docs.coderabbit.ai/management/rate-limits.

### In flight

*Checked 2026-10-23; this list goes stale, so before starting anything also check `git branch -r`
and the open PRs. Merged PRs: [branch-md-2026-12-02.md](docs/kb/branch-md-2026-12-02.md).*

- Open PRs: #35 (`hotfix/locale-safety`, targets `mirror/upstream-develop`).
- Merged into `integration`, not on the dev site until #98 merges: #99 `feature/character-rescue`,
  #100 `test/browser-toolbox`, #101 `hotfix/image-link-requests`, #102 `fix/pre-release-cleanup`, #103 `fix/item-stable-identity` (2026-12-03; in the DMV pre-merge at `6dce9766b`).
- Active, no PR yet: `feature/inventory-kits` (the `inventory` namespace and the Kits panel,
  [`plan-inventory-kits.md`](docs/kb/plan-inventory-kits.md)), `feature/srd-pipeline`.
  (`feature/guarded-homebrew` is fully in `integration`; its remote branch was deleted 2026-11-09.)

### The tree

```
integration          hotfixes; mints the Summer Patch tag, then quiet
   └── refactor/main  trunk of the refactor tree (renamed from refactor/content-extensibility,
        │             2026-10-24). Pulls integration in; leaves are cut from it and merge back
        └── feature/grant-rows   built on it; the most active Fall Update branch.
                      Also built on it (merged it in): feature/extras-companions,
                      srd52/develop, feature/fighting-style-authoring

agents/develop       a silo, off to the side, not a leaf of anything. Pulls stable changes
                     in; ships nothing back. Holds the agentic tooling and the docs that
                     carry flow across conversations.
```

- **Every refactor leaf belongs on the `refactor/main` line** (owner, 2026-10-24). The refactor
  branches that went straight to `integration` are left as they are; not a pattern to copy.
- Releases are tags, not branches, so no branch name says which release it serves. **Summer
  Patch** shipped from `integration`. **After that tag, everything is Fall Update: the refactor tree.**
- `refactor/main` is not a release family — it predates the Summer Patch. Don't rename it after a
  release; the next one inherits the branches.
- `refactor/views-extraction` (dead: it raced a churning mainline) and `refactor/data-extraction`
  are both kept for analysis as references for splitting the monoliths, neither revived (owner,
  2026-10-19 and 2026-11-29). Splitting the monoliths now goes one small extraction at a time
  (AGENTS.md, "Shrinking the big files").

### Fall Update leaves

**`feature/grant-rows` is the live one** (unmerged; last code commit 2026-10-19) and everything below is
downstream of it. Its KB came over in the 2026-09-13 merge. Start at
[`docs/kb/roadmap.md`](docs/kb/roadmap.md) (labelled 2026-09-25 as `feature/grant-rows`' own
plan), then [`docs/kb/handoff-grant-rows.md`](docs/kb/handoff-grant-rows.md).

- **Companions, summons and Wild Shape** —
  [`plan-companions-and-wild-shape.md`](docs/kb/plan-companions-and-wild-shape.md),
  [`extras-definitions.md`](docs/kb/extras-definitions.md). Researched, unbuilt. Belongs on
  `feature/grant-rows`, not beside it: the grant vocabulary a companion needs is the one being
  built there. Blocked on: CR is a string on the character and a number on the monster; and
  nothing lets content declare that a feature grants a creature. **Edition is not a blocker** —
  both rulesets ship and mix, so both get built; only the default is open. **Read before
  extending it** (written before the merge, so they do not cite):
  [`pool-grant-map.md`](docs/kb/pool-grant-map.md),
  [`authoring-vocabulary.md`](docs/kb/authoring-vocabulary.md),
  [`edition-drift.md`](docs/kb/edition-drift.md),
  [`requirements-registry.md`](docs/kb/requirements-registry.md),
  [`rules-override-layer.md`](docs/kb/rules-override-layer.md).
- **NPC statblock customizer** —
  [`plan-npc-statblock-customizer.md`](docs/kb/plan-npc-statblock-customizer.md). DM-facing, not
  character-facing. Researched, unbuilt. Independent of the Extras leaf but shares the
  copy-on-adopt statblock shape.
- No other leaf planned or started.

### Picks: the hold and the rescue

`src/cljc/orcpub/dnd/e5/picks.cljc` is the shared store-and-rewrite layer for a character's stored
picks. The hold (`fix/hidden-multiclass-skill-pick`: a pick whose gate has closed is held out of the
built character) **merged as #67** on 2026-10-16. The rescue (`feature/character-rescue`: Data View
and its Remove, Undo and Save) carries #67's `picks.cljc` and merged as #99.

**Open for the owner:** do the hold and the rescue share one mechanism or two? The rescue agent's
view is two: the hold decides what the built character applies; Data View edits what is stored.

### Someday — when there is a session to spare

One line each; the full text, word for word, is in [`someday-roadmap.md`](docs/kb/someday-roadmap.md).

- **Roadmap: the spell table** (owner, 2026-11-24, "fine for now, room for improvement"). Every row
  keeps its own Source, Ability, DC and Mod.: a line per class was rejected, since a rushed player
  reads one row.
- **Later: "Save a copy" and "Send changes back" for shared characters** (owner, 2026-11-23).
- **Roadmap: every sheet roll opens the roll result sheet** (owner, 2026-11-25). Mockup first; the
  branch needs the owner's name.
- **Roadmap: finish `feature/srd-pipeline`** (owner, 2026-11-25): merge `integration` in, review
  where the two sources differ, then PR.
- **Roadmap, not imminent: alternative rules** (owner, 2026-11-26).
- **Roadmap, not imminent: DM grants for players** (owner, 2026-11-26). The name is decided when the
  work starts (owner, 2026-11-26).
- **Roadmap: make the test suites cheaper** (owner, 2026-11-25). Measure before changing.
- **On `perf/srd-spells-static` (owner, 2026-11-25):** the 48 shadowed-name lint warnings, and
  the JSON library's alias rename (owner, 2026-11-21): its own commit or branch, not ad hoc.
- **Near-term question: where the Twitch live check lives** (owner, 2026-11-21).
- **Trim the app bundle** (owner, 2026-10-27; ceiling 940 KB, owner, 2026-11-09). SRD spell data
  as a static file is in progress on `perf/srd-spells-static`.
- **A homebrew generator for test and dev libraries** (owner, 2026-11-10: planned, build when
  needed).
- **The Orcacle searches homebrew too** (owner, 2026-11-10).
- **Copy a built-in item into the custom item builder** (owner, 2026-11-10: set aside; its own
  branch when picked up).

- **Eventual (owner, 2026-12-03), not measured or mocked:** the loading spinner between pages,
  most after signing in; a random pick in the builder (spells first); the spell counter stays on
  screen while choosing, maybe per level; the Rest button can be hidden or held back when not needed.

### Deferred to the refactor — known, not yet owned

- **Multi-tab character contamination** (#704) —
  [`multi-tab-character-contamination.md`](docs/kb/multi-tab-character-contamination.md).
  **The character builder's half landed in #64:** one draft per character
  (`src/cljs/orcpub/dnd/e5/character_drafts.cljs`, [`plan-character-drafts.md`](docs/kb/plan-character-drafts.md)).
  The other builders (homebrew forms, encounter, combat) still share one slot per kind.
  `::char5e/notes` carries `:db/noHistory`, so what an overwrite replaces is unrecoverable. The rest
  of the fix is a storage-shape change: do it in `refactor/` when the storage shape is already
  being moved, not as a hotfix. Pinning tests sit on `claude/fix-character-notes-merge-4YNzf`
  (`702fffc7`, unmerged).

## Active sequence — do these in order

*Set 2026-09-13; statuses checked 2026-10-23. Each step names its own blocker.*

1. **Land the #669 stale-filtered-list fix.** Done 2026-09-13 (`3bd77862`). Plan and proof:
   [`plan-669-merge-verification.md`](docs/kb/plan-669-merge-verification.md).
2. **Vet the roadmap that lives here.** Half done: on 2026-09-25 `roadmap.md` was labelled as
   `feature/grant-rows`' own plan. Still open: does this branch grow a roadmap that spans the tree?
   Its status claims are commit-anchored and therefore checkable, which is what makes vetting worth
   doing rather than guessing.
3. **Finish `fix/custom-item-classification`.** Not started. **Merge `integration` into it before
   anything else.** Steps: [branch-md-2026-12-02.md](docs/kb/branch-md-2026-12-02.md).
4. **Then comb branches.** Resumed 2026-10-06: [branch-inventory.md](docs/kb/branch-inventory.md),
   with the deletion log. Re-run it before trusting a row. Earlier findings:
   [`claude-branch-triage.md`](docs/kb/claude-branch-triage.md),
   [`unsaved-knowledge-on-prunable-branches.md`](docs/kb/unsaved-knowledge-on-prunable-branches.md),
   [`rescued/`](docs/kb/rescued/README.md). Deletion is the owner's call, branch by branch.

## Agent tooling

Everything this branch exists to hold. **The hooks arm themselves at session start**
(the SessionStart hook, `.claude/hooks/session-start.sh`, runs `agent-setup.sh --session`); `agent-setup.sh --check` says whether they are armed and current.
One installer, one versioned set: [`docs/kb/agent-hooks.md`](docs/kb/agent-hooks.md).

| Piece | What it does |
| --- | --- |
| `START-HERE.md` | Entry point. Prompt a new session with *"read START-HERE.md on agents/develop and follow it"* |
| `scripts/agent-setup.sh` | Pulls this branch's tooling into any code branch's working tree (gitignored there, so it cannot reach a PR), generates its `CLAUDE.md` (AGENTS.md, this file and the branch handoff inlined), arms the hooks, prints where the KB is. `--check` verifies only |
| `branches/` | One handoff per code branch (`branches/<branch>.md`), from `TEMPLATE.md`; rules in `branches/README.md` |
| `scripts/clj-grep.py` | Greps Clojure with `#_` discards separated from live code. `classes.cljc` has 160 discarded `:name "` hits against 346 live — plain grep reports both as real. Also on `integration` |
| `scripts/check-docs.sh` | Dangling links, orphaned KB docs, the develop superset. Runs from `pre-commit` |
| `.githooks/commit-msg` | Strips agent attribution trailers (`Co-Authored-By: Claude`, `Claude-Session:`) |
| `.githooks/pre-commit` | Blocks `CLAUDE.md`, `AGENTS.md`, `BRANCH.md` or `.claude/` on a code branch; blocks a commit that adds a function without a docstring; warns on history wording; runs `check-docs.sh` here |
| `.githooks/pre-push` | Blocks an un-folded branch changelog onto integration, develop or main; prints the heavy-Docker heads-up when a push changes deployment files |
| `.claude/hooks/kb-doc-reminder.sh` | On push: code changed, no docs? Nudge. Register in `.claude/settings.json` |
| `.claude/hooks/kb-audit-reminder.sh` | Same nudge at Stop. Register under `Stop` |
| `docs/kb/README.md` | The index. An unlinked KB doc is invisible; `check-docs` fails the commit |

## Rules for work on agents/develop itself

These apply when working on this branch, not on a code branch.

- Findings go in `docs/kb/`, linked from its README.
- **Before planning Fall Update work here, bring `feature/grant-rows`' KB into agents/develop.** It is
  where the content track's decisions live, and it moves daily. Since 2026-10-24 that branch (and
  the others cut from it) no longer tracks the agent files, so a plain merge deletes them here.
  Merge with `git merge --no-commit --no-ff origin/feature/grant-rows`, then
  `git restore --source=HEAD --staged --worktree -- CLAUDE.md AGENTS.md BRANCH.md .claude .gitignore`,
  check `git status` shows none of them, and commit.
- When merging integration into agents/develop, keep the `.gitignore` exception for `.claude/`.

## Related

- [`docs/kb/documentation-discipline.md`](docs/kb/documentation-discipline.md) — what earns a doc, reversals, verification
- [`docs/DOC-CONVENTIONS.md`](docs/DOC-CONVENTIONS.md) — three-tier structure, KB conventions
- [`docs/GIT_WORKFLOW.md`](docs/GIT_WORKFLOW.md) · [`SETUP.md`](SETUP.md) · [`CODEBASE.md`](CODEBASE.md)
