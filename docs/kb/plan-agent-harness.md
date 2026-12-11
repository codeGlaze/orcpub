# Plan: shared agent core, thin harness layers (v5.0.0, 2026-12-11; versions are major.minor.revision, a revision only corrects or rewords)

**Review, 2026-12-10:** [harness-plan-review-2026-12-10.md](harness-plan-review-2026-12-10.md): run the finish line (rows 12 and 13) first, freeze side work, cut this plan, one routing table for every tool. **Changes 1 to 3 adopted** (owner, 2026-12-11: "go"): **side work is frozen until the finish line passes**; new ideas go under "Later" as one line each, never a row. Next: cut this plan (change 3), then run the finish line (change 1).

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

## Finish line

**"Unattended" means human in the loop** (owner, 2026-12-11: "unattended is a bit of a misnomer in this planning. Human in the Loop is the dev model here. This here human just doesn't want to be babysitting permission modals - i want to get real work done while tasks run"). Read "launched unattended" below as: launched by Claude, the owner present but not clicking through routine approvals.

A fresh Cline task, launched unattended by Claude in its own worktree with only the global rule, sets itself up and finishes one small, real backlog item from a closed brief. Done when the branch is ready for a PR with no owner help beyond Cline's own approval dialogs, and `scripts/check-claims.py`, `scripts/kb-audit.sh` and the item's tests pass. Until it passes, side work stays frozen. Source: [harness-plan-review-2026-12-10.md](harness-plan-review-2026-12-10.md), change 1.

**Rehearsal, 2026-12-11: this cut, briefed to Cline (free model) and launched by Claude.** Launch: `code --openExternal` timed out (exit 124) but the task opened after the owner clicked Open; the worktree needed a task-root line (owner's yes), or the guard refuses every edit outside the window's folder. Cline did steps 1 and 2 (the `cp` archive and its header) exactly. On step 4 it did not overwrite the plan as told: it deleted sections a few lines at a time with its editor (32 edits in 30 minutes, 1,782 to 1,586 lines), until the free model's quota ran out at 70 tool calls and 34 minutes; one command needed the owner's approval early on. Claude finished steps 4 to 6 by script from the brief's exact text. Lessons: give a free model no whole-file rewrite; a mechanical rebuild is a script the brief runs; one task must fit in one quota window.

## Model supply (owner, 2026-12-11)

Every row assumed a free model would always be there; none planned the supply. The rehearsal's model (`cline-free/nemotron-3.5-super-vl`) ran out of quota after 34 minutes, and the owner reports a 24-hour cooldown. Goal: Claude hands grunt work to cheap models all day without hitting a limit, within **$5 to $10 a month** (owner). Subscriptions: Claude Pro ($20); ChatGPT Plus free for one to two more weeks, so nothing permanent rests on it.

1. **Demand:** measured 2026-12-11 from the local session logs: a median day of 328 model calls and 67M input tokens; busiest days 450 to 860 calls and 200M to 470M ([model-supply-2026-12.md](model-supply-2026-12.md), 4b). At the busiest the owner ran four to six chats for most of the working day (owner, 2026-12-11).
2. **Supply, each checked, none assumed:** Cline's free models (current terms); OpenRouter free (daily caps) and cheap paid models; direct provider APIs (DeepSeek); Claude Haiku by API key; a local model through Ollama within WSL's memory. For each: rate limit, cooldown, price per rehearsal-sized task (~70 calls), works in Cline, quality on two or three benchmark tasks.
3. **Primary and fallback:** one cheap paid model and a second provider; how a run switches when limited (by hand in Cline's settings, or automatically: unchecked).
4. **Tasks shaped for cheap models:** every step a command the guard runs or a small edit, about 15 calls at most, any assembly a script in Claude's brief.
5. **Log every run:** model, calls, minutes, cost, limit hits, in the benchmark log.
6. **Done when:** a month of real work at the owner's pace runs inside the ceiling with no lockout that stops work, measured by the plan's usage meter and the local session logs.

**Harness for paid models** (owner, 2026-12-11): "don't obsess about routing through cline. as long as there's a (safe) official harness to use through vsc, i think we're good". A plan's official client in VS Code is enough; the Cline floor rule above is unchanged for the free tier until the owner says otherwise.

**Field scan and pick, 2026-12-11:** [model-supply-2026-12.md](model-supply-2026-12.md). The rehearsal hit both a daily cap of unpublished size and its own token use (median 279k input tokens a call). Ranked there, none ruled out: OpenCode Go ($10, published allowances; needs a harness pivot) and Synthetic Go ($9, weekly-only limit; Cline fit unchecked) lead; Copilot Pro is out (owner: its credit is gone in a few requests); DeepSeek direct is cheapest in cash. Awaiting the owner's go; nothing bought or switched.

## Still in force, read in the archive

These sections of [plan-agent-harness-archive.md](plan-agent-harness-archive.md) still bind; read them there:

- Closed decisions
- Rejected, with reasons (do not re-propose without new evidence)
- Several agents at once
- Making free models better
- Working rules for free models

## Remaining work, in build order

1. **Model supply**: the section above; blocks the finish line.
2. **Finish line**: the test above (archive: rows 12 and 13).
3. **Instruction trim**: split `BRANCH.md` and move procedure out of `AGENTS.md` into skills, measured with the benchmark before and after; a change that lowers the score is undone (archive: row 6; review change 6).
4. **Routing and owner time**: one table in `AGENTS.md` naming the tool for each job; the hourly Stop nudge only after new work; protected pushes asked as one list (review changes 4 and 5).
5. **Preferences home**: dotfiles `agents/preferences.md` loaded through `~/.claude/CLAUDE.md` and Cline's global rules folder (review change 7).
6. **Multiplier checks**: can Cline start a task without a VS Code window; can a cloud session reach dotfiles (review change 9).
7. **Budget weights**: wait for data, build nothing (archive: row 16).
8. **Generic layer in dotfiles**: after all of the above (archive: row 14).

## Open decisions

- Whether the per-reply stop-rules block stays (review change 5).
- Older open questions: the archive's state notes.

## Later (not this version)

- Model-to-task routing and analysis of the claim log, after about 20 runs.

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

