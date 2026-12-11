# Harness plan review, 2026-12-10: is every tool pulling its weight?

A review of [plan-agent-harness.md](plan-agent-harness.md) (v4.28.0) against the owner's question:
does the plan make efficient use of every tool available? Written for the owner and for the agent
that carries out the changes. Facts and their sources are at the end; nothing below rests on an
unchecked claim except where it says **unchecked**.

## Verdict

**Not yet.** The plan built the right parts: one shared `AGENTS.md`, skills both Claude and Cline
load, a guard that lets Cline run unattended, a claim checker, a KB audit, a benchmark and a budget
reading. Twelve of its sixteen rows are done or built. Three things keep it from paying off:

1. **The finish line has not been run.** The goal is "Cline alone is the floor": a fresh Cline
   task, set up from the global rule only, does real work. Rows 12 (live check) and 13 (bootstrap)
   are that test, and both are open. Everything else tunes a system nobody has measured end to end.
2. **Work goes to the most expensive tool by default.** The only routing table (which model gets
   which job) is Claude-only, in `CLAUDE.md`. Cline, CI, the outside reviewers and cloud sessions
   are not in it, so they are used when someone remembers them.
3. **The plan itself costs more than it returns.** 1,780 lines and 32 versions since 2026-11-27,
   row numbers that no longer match build order, and every session adds side work (this one added
   three ideas before the owner stopped it). Since 2026-11-23, 106 of the 239 commits on
   agents/develop were harness work.

## The changes

Each change has what, why, how, who does it (the cheapest capable tool) and when it is done.
"Protected" means a push needs the owner's yes (`AGENTS.md`, `.claude/`, `.githooks/`,
`agent-setup.sh`).

### 1. Run the finish line

- **What:** rows 12 and 13 as one test. Claude launches a fresh Cline task unattended in its own
  worktree (the method in [agent-harnesses.md](agent-harnesses.md), "Harness traps"), with only the
  global rule. The task sets itself up, then does one real, small backlog item from a closed brief.
- **Why:** it is the plan's goal. Until it passes, no other change can be judged.
- **How:** brief from row 5's template; score with `check-claims.py`, `kb-audit.sh` and the item's
  own tests; Claude audits the result only. Record it in the benchmark log as run 1 of the gate in
  change 6.
- **Who:** Claude (Opus) launches and audits; Cline (free model) works.
- **Done when:** the branch is PR-ready with no owner help beyond Cline's own approval dialogs, and
  the score is recorded. If it fails, the failures are grouped by cause ("Making free models
  better", item 5) and become the next work, ahead of everything below.

### 2. Freeze side work until change 1 passes

- **What:** no new harness ideas, hooks or tools. Parked: the budget tool's per-type weights (the
  data builds up by itself; the uncommitted once-a-day weights hook stays unpushed), the dotfiles
  module layout, `~/.claude/rules/` loading, the `BRANCH.md` split design.
- **Why:** each was reasonable alone; together they pulled a week away from the goal.
- **How:** new ideas go into "Later" in the plan with one line each, never a row, until change 1
  passes.
- **Done when:** change 1 passes.

### 3. Cut the plan to a working document

- **What:** `plan-agent-harness.md` becomes about 150 lines: the goal, the finish-line test, the
  remaining work as a short **named** list in build order (no numbers), open decisions. The version
  history, the done rows' records and the texts of built rows move word for word to
  `plan-agent-harness-archive.md` (the built texts now live in the files they produced).
- **Why:** every harness session reads the plan; most of it is history. Numbers that were reordered
  twice made related work look far apart.
- **How:** one Claude session, coverage checked with `check-claims.py` as row 8 did: every moved
  line has a home.
- **Who:** Cline (free model) does the move from a closed brief, launched unattended by Claude;
  Claude audits with `check-claims.py` (owner, 2026-12-03: harness rows are built by Cline,
  reviewed by Claude).
- **Done when:** the live plan is under 200 lines and the coverage check passes.

### 4. One routing table for every tool

- **What:** a harness-neutral table in `AGENTS.md` saying which tool gets which job, replacing the
  Claude-only model table in `CLAUDE.md`:

  | Job | Tool | Why |
  |---|---|---|
  | Closed, briefed tasks: KB pages, small fixes, drafting row work | Cline, free model | costs nothing; the guard and claim checker catch mistakes |
  | Running suites, searching, well-specified fixes | Claude Haiku or Sonnet subagent | cheap, isolated context |
  | Judgement, review, owner-facing text | the main Claude chat (Opus) | needs what the chat knows |
  | Full test suites, lint, heavy Docker | GitHub CI | not the laptop's memory or the owner's time |
  | One review per PR | CodeRabbit | scarce, shared allowance |
  | Second opinion on a design, review of Claude's own work | ChatGPT, Gemini or Codex, through `second-opinion-brief` | a model never reviews its own work (plan's review rule) |
  | Long parallel work off the laptop | Codespaces or cloud sessions | after the access check in change 9 |
  | Emergencies only | Copilot | unchecked whether it reads `.claude/skills/` |

- **Why:** a tool missing from the table at decision time does not get used.
- **How:** protected push to `AGENTS.md`; `CLAUDE.md`'s table becomes a pointer.
- **Who:** Claude drafts; the owner says yes.
- **Done when:** the table is in `AGENTS.md` and Cline's copy shows it.

### 5. Spend the owner's time last

- **What:** three cuts. (a) The hourly "anything worth keeping?" Stop hook
  (`expertise-nudge.sh`) fires only when the session committed or edited files since its last
  nudge; this chat got it three times in three hours, and the first came right after the
  session's finding was already recorded. (b) Protected pushes are asked as one
  list per change, not one by one. (c) Decide whether the per-reply stop-rules block stays (the
  research verdict left it open); a hook already caps budgets, so a one-line form may do.
- **Why:** the owner's attention is the scarcest tool, and every question ends a turn.
- **How:** (a) is a small edit to the hook (protected); (b) and (c) are lines in `AGENTS.md`
  (protected).
- **Who:** Claude.
- **Done when:** a working session with no new edits gets no nudge.

### 6. Measure before trimming what every session loads

- **What:** cut the start-up context (63k to 65k tokens before any work; the generated `CLAUDE.md`
  is 55 KB) by splitting `BRANCH.md` (16 KB: project state stays loaded; agents/develop's own notes
  move to `branches/agents/develop.md`; history and Someday move to the KB) and moving procedure
  out of `AGENTS.md` into skills. Only move a rule into a skill when a hook or the Cline guard names
  that skill at the moment it applies: Nemotron ignored any skill it was not told about.
- **Why:** every call pays for the start-up context, and long instructions are followed less well.
- **How:** run the benchmark set before and after (the regression gate); a change that lowers the
  score is undone.
- **Who:** Cline drafts the split; Claude checks coverage and runs the gate.
- **Done when:** start-up tokens are measured lower with no benchmark regression.

### 7. One home for the owner's preferences

- **What:** the repo-neutral preferences (dotfiles `agents/preferences.md`, local commit e9aaab2,
  unpushed) load through the files that already load: an `@` import in `~/.claude/CLAUDE.md` for
  Claude, and Cline's global rules folder (where `orcpub.md` already sits). Not `~/.claude/rules/`.
  Then Claude's memory is pruned of what the file now holds.
- **Why:** Claude's memory is Claude-only and machine-only (137 files, a 15.8 KB index loaded every
  session); Cline and other machines never see it.
- **How:** amend e9aaab2, push to dotfiles (owner's yes), prune memory after a session shows the
  file loaded.
- **Who:** Claude.
- **Done when:** a new Claude session and a new Cline task each quote a preference without opening
  the file.

### 8. Make the instruments decide

- **What:** the benchmark set is the gate for any instruction change (change 6); `budget` is quoted
  at the four decision points already in `AGENTS.md`; `check-claims.py` checks every Cline result.
- **Why:** the tools exist; a rule saying when each one decides makes them used.
- **How:** the gate goes in the live plan (change 3) and the routing table (change 4).

### 9. Check the two multipliers

- **What:** two checks, no building. (a) Can Cline's command-line tool start a task in a given
  folder without a VS Code window ("Several agents at once", item 4; **unchecked**)? If yes, Claude
  can run two or three Cline tasks in parallel worktrees. (b) Can a cloud session or Codespace clone
  the private dotfiles repo (**unchecked**)? If yes, long work can leave the laptop.
- **Why:** these are the only changes that multiply capacity rather than trim cost.
- **Who:** Claude, one check each, after change 1.

## Order

1. Now: changes 2 (free), 1 (the finish line), 3 (the plan cut).
2. Next: changes 4 and 5 (one protected push list), 7.
3. Then: change 6 with the gate from 8.
4. After: change 9's checks; then row 14 (the generic layer in dotfiles) absorbs change 7 and the
   budget tool.

## Facts and sources (checked 2026-12-10)

- Plan size and churn: `wc -l` 1,780 lines; `git log` 32 commits to the plan, the first 2026-11-27.
- Row status: the plan's state notes (rows 1, 2, 8, 9, 10, 11, 15 done; 12 pushed, live check open;
  4 stopped, kept as a regression set; 6, 13, 14 open); the files for rows 3, 5, 7, 12 exist on
  agents/develop.
- Harness share of work: `git log --since=2026-11-23` on agents/develop, 106 of 239 subjects match
  harness terms.
- Start-up context: the generated `CLAUDE.md` is 55,004 bytes; `BRANCH.md` 16,053; `AGENTS.md`
  34,672; 63k to 65k tokens at first reply ([harness-research-2026-12.md](harness-research-2026-12.md)).
- Routing table is Claude-only: `CLAUDE.md`, "Claude Code only", "Token habits".
- Hooks registered: `.claude/settings.json` (three Stop hooks: `kb-audit-reminder.sh`,
  `expertise-nudge.sh`, `handoff-nudge.sh`); `expertise-nudge.sh` fires at most hourly, with no
  check for new work.
- Weak models and skills: the plan's "Tested", fact 6.
- Memory: 137 files, `MEMORY.md` 15,820 bytes; Cline global rules: `~/Documents/Cline/Rules/`
  holds `orcpub.md` and `worktrees.md`.
