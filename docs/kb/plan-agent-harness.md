# Plan: shared agent core, thin harness layers (v6.0.0, 2026-12-12; versions are major.minor.revision, a revision only corrects or rewords)

**Review, 2026-12-10:** [harness-plan-review-2026-12-10.md](harness-plan-review-2026-12-10.md): run the finish line (rows 12 and 13) first, freeze side work, cut this plan, one routing table for every tool. **Changes 1 to 3 adopted** (owner, 2026-12-11: "go"): **side work is frozen until the finish line passes**; new ideas go under "Later" as one line each, never a row. Next: cut this plan (change 3), then run the finish line (change 1).

**v6.0.0 (owner, 2026-12-12: yes to the four steps below):** the hub-and-spoke overhaul replaces the Cline-backlog finish line. Hub: the private `codeGlaze/dotfiles` repo holds the general baseline, with extra help for cheap models. Spoke: each repo extends it; orcpub first, since it has the most complex code and the most requirements. Claude directs and cheap models do the work; which model takes a task is set by configuration, not chosen afresh by each session.

**Goal.** Claude Code and Cline (Copilot as an emergency hatch) work in codeGlaze/orcpub from one
shared core: one rules file (`AGENTS.md`), one set of checks (`scripts/`, `.githooks/`, CI), one
set of skills (`.claude/skills/`), one knowledge base (`docs/kb/`). Each harness gets only a thin
layer that loads context and translates check output. A rule, check or skill added for one agent
serves all of them. Every session starts at `START-HERE.md`. Agents are **armed** (setup and
context loaded at the start), **guarded** (hooks, CI and Cline's plugin stop what must not happen)
and **guided** (skills, named at the moment they apply). Free models get closed tasks, sources in
context, and a guard that catches their mistakes before they run.

**Cline alone is the floor** (owner, 2026-11-27). When Claude's funding runs out, Cline works with
the owner as the main agent. Every row must work with Claude absent: blocks escalate to the owner,
never to Claude; checks are scripts, not a Claude review; the owner approves what the guard does
not, one command at a time in Cline's own dialog, and runs a blocked command in their own
terminal (row 3). Claude orchestrating one to three cheap agents is the upgrade
("Several agents at once"), never a dependency.

**Three tenets** (owner, 2026-11-24) judge every row: **Reliability** (the work can be trusted:
claims cite evidence, something other than the author checks it, unknowns are said), **Efficiency**
(the least work and context for the result: scripts over judgement for mechanical work, stop when
done or blocked), **Efficacy** (the work does what was asked: acceptance criteria met and shown,
blockers raised early). A row need not serve all three; it must not harm one without saying why.


The history, the done rows' records and every row spec are in [plan-agent-harness-archive.md](plan-agent-harness-archive.md), frozen on 2026-12-11. Old row numbers appear only there; this file names the work instead.

## Next chat starts here (handoff, 2026-12-12)

- **Next step: step 1, the loading map** (below). Write it into [agent-harnesses.md](agent-harnesses.md), the page that already maps what each tool loads; check every path against the installed client or its current docs before planning on it.
- **State:** agents/develop is pushed and clean in `orcpub-agents`; the private repo `orcpub-private` (`main`) holds the model-supply pages and arms a pre-push guard that refuses any remote but itself; the public `pre-push` refuses commits carrying the private marker ([private-repo.md](private-repo.md)).
- **Settled, do not reopen:** OpenCode Go is the model supply (checked 2026-12-12, details in the private repo); no opencode install is needed, since Go runs through Claude Code and Cline; side work stays frozen; no inventory milestone, no Enter-key work, no second repo before the finish line. Owner corrections: [agent-harnesses.md](agent-harnesses.md), "Harness traps".
- **Owner's optional to-dos:** point Cline at the OpenCode Go provider with a fresh key, then revoke the test key and remove its file from Documents.

## The four steps (owner, 2026-12-12)

1. **Loading map.** For each tool, where it reads rules, skills and hooks, at user level (hub) and repo level (spoke). Checked for Claude Code, Cline and opencode ([agent-harnesses.md](agent-harnesses.md)). Codex and Copilot in VS Code, from a reviewer's reading of their docs, **unchecked**:
   - Codex: rules in `~/.codex/AGENTS.md` and the repo's `AGENTS.md` (an `AGENTS.override.md` wins at its level); skills in `~/.agents/skills/` and `.agents/skills/`; hooks in `~/.codex/hooks.json` and a trusted repo's `.codex/hooks.json`.
   - Copilot in VS Code: rules in the repo's `AGENTS.md` or `.github/copilot-instructions.md`, plus its user instructions location; skills in `~/.copilot/skills/` and `.github/skills/`; hooks in `~/.copilot/hooks/` and `.github/hooks/`.
2. **Wire hub and spoke** into those paths with one installer (dotfiles for the hub, `agent-setup.sh` for the spoke), sorting each rule, skill and hook into hub or spoke as it is wired. No separate sorting pass.
3. **Cheap-model help kit**, loaded when the tier is cheap: the closed-brief template, the working rules for free models (archive), and orcpub's traps (`scripts/clj-grep.py` and the `#_` discards, the narrow test commands). Tiers (cheap, standard, strong) are mapped to models once in the hub; a check fails a routing entry that names no tier.
4. **Proof, the new finish line.** In a fresh session of each tool: it states three rules from the shared baseline, lists the shared skills, and is refused a blocked action for the shared guard's reason. The blocked action runs against a disposable local remote: an un-folded `docs/branch-changelog.md` pushed to `develop` exercises today's shared `pre-push` hook; a real owner-only `develop` push is checked at GitHub's branch protection, not locally. Then one real orcpub task done by a cheap model with the cheap tier chosen explicitly, after confirming the help kit reached the agent before it starts. Until this passes, side work stays frozen.

Superseded finish line (Cline finishing one backlog item from a closed brief) and its 2026-12-11 rehearsal: the archive and git history (`ccc4b4a8e`).

## Model supply (owner, 2026-12-11)

Kept in the private repo `codeGlaze/orcpub-private` (owner, 2026-12-12): `kb/plan-model-supply.md` (this section) and `kb/model-supply-2026-12.md` (field scan, demand, the pick).

## Still in force, read in the archive

These sections of [plan-agent-harness-archive.md](plan-agent-harness-archive.md) still bind; read them there:

- Closed decisions
- Rejected, with reasons (do not re-propose without new evidence)
- Several agents at once
- Making free models better
- Working rules for free models

## Remaining work, in build order

1. The four steps above.
2. **Instruction trim**: split `BRANCH.md` and move procedure out of `AGENTS.md` into skills, measured with the benchmark before and after; a change that lowers the score is undone (archive: row 6; review change 6).
3. **Routing and owner time**: the hourly Stop nudge only after new work; protected pushes asked as one list (review changes 4 and 5). The routing table itself is step 3.
4. **Budget weights**: wait for data, build nothing (archive: row 16).

Folded into the four steps: preferences home (step 2), the dotfiles generic layer (step 2), the multiplier checks (step 1 for loading; whether Cline starts a task without a window stays under Unchecked).

## Open decisions

- Whether the per-reply stop-rules block stays (review change 5).
- Older open questions: the archive's state notes.

## Later (not this version)

- Analysis of the claim log, after about 20 runs.
- A second repo on the hub (after the finish line).

- One lein dev build or server per worktree unless ports differ (the agent-per-worktree rule is in
  row 8).
- Split `BRANCH.md`; a length check on the generated files.
- Guard additions: big-file advisory with live line counts, concurrent `lein` in one worktree, bare
  `lein test`. A KB reminder at the end of a Cline task (no plugin hook can speak then).
- Cline in codespaces (a new codespace has an empty home: the global rule needs a dotfiles repo or
  a by-hand copy). Re-test skills on Nemotron 3.5 Lightning before giving it tasks.

## Unchecked

- Which context field carries the tool name and the session folder (row 3, step 1;
  `ctx.toolCall.name` was undefined, fact 12).
- The ask rate on building tasks (fact 13 measured review tasks only), and whether the global
  rule's "one command per call" holds across many tasks (one test, fact 12).
- Whether a Cline policy or update turns plugins off (the canary reports it, row 12).
- Whether Copilot reads `.claude/skills/`.
- Nemotron's result format over many tasks (one trial passed, fact 11; fallback: a lenient
  table parser in row 5).
- Whether `CLINE_ACTIVE` is set on every path Cline runs commands through, and reaches a git hook
  (seen on one task; fact 10; row 11 step 9 tests it).
- Whether Cline has a command-line tool that can start a task in a given folder without a VS Code
  window ("Several agents at once", 4).

