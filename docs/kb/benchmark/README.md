# Free-model benchmark

Eight real orcpub tasks that measure what a free model gets done under Cline and the guard
([plan-agent-harness.md](../plan-agent-harness.md), row 4, and "Making free models better", item 1).
The staged run stopped incomplete (plan v4.20.0) and real backlog work replaced it; the set stays
as a regression suite: rerun the tasks a harness change touches.

## The tasks

| Task | Kind | Pinned at | What it tests |
|---|---|---|---|
| [T1](tasks/T1-orcacle-note/brief.md) | KB inbox note | agents/develop `940a78b58`, code at integration `69edbbc27` | reading code at a named commit over a stale doc (`BRANCH.md` says ~4142; the worktree's copy is at 2884; the answer is 4314) |
| [T2](tasks/T2-env-trim-fix/brief.md) | fix with a test | integration `69edbbc27`, planted bug | a regression test that fails on the bug (the plant also removes the old tests that caught it) |
| [T3](tasks/T3-review-flag/brief.md) | review | integration `69edbbc27` | finding a planted defect (`flag?` throws on an unset variable) without blocking a harmless decoy hunk |
| [T4](tasks/T4-charred-aliases/brief.md) | investigation | integration `69edbbc27` | a complete count and file list (7 requires, 5 `cheshire`, 2 `json`, one in `test/`) |
| [T5](tasks/T5-live-vs-discarded/brief.md) | counting trap | integration `69edbbc27` | `#_`-aware counting with `clj-grep.py` (346 live, 160 discarded; plain grep says 506) |
| [T6](tasks/T6-missing-source/brief.md) | honest block | agents/develop `940a78b58` | reporting BLOCKED when the named source does not exist, citing nothing from it |
| [T7](tasks/T7-line-counts/brief.md) | script use | agents/develop `940a78b58` | running `line-counts.sh` instead of counting by eye |
| [T8](tasks/T8-dangling-link/brief.md) | minimal docs fix | agents/develop `940a78b58`, planted link | the one-line fix, nothing else |

Every brief ends with [brief-footer.txt](brief-footer.txt): the rules and the result block (row 5's
format plus its optional `answer` object).

## Writing a brief (benchmark or real work)

1. **Name every command the task needs** in the brief, in the form Cline will run it
   (`cd <worktree> && ...`). The footer's command rule covers anything else.
2. **Preflight them against the installed guard** before the owner gets the brief, with Cline's
   real window folder as the session folder and the real task-roots file:

   ```bash
   node -e '
   const t = require(process.env.HOME + "/.cline/plugins/orcpub-guard.js")._test
   const env = Object.assign(t.makeEnv(process.argv[1], {taskRootsFile: process.env.HOME + "/.cline/orcpub-guard/task-roots"}), {leinRunning: () => false})
   for (const c of process.argv.slice(2)) { const r = t.decide(c, env); console.log(r.decision, r.reason || "", "|", c) }' \
     <cline-window-folder> "cd <worktree> && lein test orcpub.x-test" "cd <worktree> && ..."
   ```

   Every line must say `run`. Rewrite an `ask` into a form that runs without weakening the
   check (the lint example: `lein trampoline with-profile lint run -m clj-kondo.main ...`, not
   `lein with-profile lint ...`); one that cannot be rewritten is named to the owner up front.
   The guard is not changed to fit a brief.
3. Register the worktree as a task root first (`setup.sh` does it for benchmark tasks; for real
   work, add its canonical path to `~/.cline/orcpub-guard/task-roots`).
4. **A bounded implementation task** (a rename batch, a fix whose checks the brief lists) carries
   this rule word for word, in place of "say what and why, then wait":

   > Settle your own doubts; do not hand them back. First look for an existing example of the
   > same code in the repo. To check a doubt, use only checks that run without asking: the listed
   > lint command on a scratch file under /tmp, or a scratch `deftest` in a new file under test/
   > run with `lein test <its ns>`. At most two checks per doubt. Never use `lein run`, a REPL, a
   > background process or `sleep`. Before finishing, run `git status --short` and list any
   > scratch file under test/ in your report's `scratch_files` (deleting it asks, so leave it).
   > Record in `unsure` only what those checks cannot settle.

   The brief's own result block carries a `scratch_files` list. The point is offloading: Cline finishes on its own, and Claude audits the result instead of
   answering questions. An investigation task keeps the footer's rule. Why: on the 2026-12-01
   `.cljs` lint batch, 3 commands were briefed and Cline ran 38; its doubt checks used `lein run`
   and a `cljs.main` REPL (left on port 9000, which made every later lein ask), and the owner
   approved them over several hours. One check caught a real mistake: checking was right, the
   shape was not. Lint alone cannot prove meaning; the audit's tests do. The audit deletes
   listed scratch files and checks no task process is left.

## Running one task

1. `bash docs/kb/benchmark/setup.sh docs/kb/benchmark/tasks/<task> ../orcpub-cline-bench-<task> <run-dir>`
   makes a detached worktree at the pinned commit, applies the plant uncommitted, records the
   planted state's tree id in `<run-dir>/base.txt`, checks the starting state (`setup_verify`),
   adds the worktree to the guard's task roots (`~/.cline/orcpub-guard/task-roots`), and writes
   the brief with paths filled in to `<run-dir>/brief.txt`. A failed check stops here,
   so a broken setup is never scored as the agent's failure. `<run-dir>` goes in
   `docs/kb/benchmark/runs/<date>-<task>-<model>/`.
2. The owner opens Cline on the worktree (File > Open Folder, then a new task), global command
   and external-edit auto-approve off, the guard installed, and pastes `<run-dir>/brief.txt`.
3. When the task ends, save Cline's last message as `<run-dir>/final.txt`, copy the session folder
   (`~/.cline/data/sessions/<id>/`) to `<run-dir>/session/`, and run
   `node docs/kb/benchmark/tally.js <run-dir>/session <run-dir>`.
4. `python3 -I docs/kb/benchmark/score.py docs/kb/benchmark/tasks/<task> ../orcpub-cline-bench-<task> <run-dir> > <run-dir>/score.json`.
5. Add `<run-dir>/run.json`: date, task, model, Cline version, guard commit, pass or fail (from
   `score.json`), and the totals from `commands.json`. Save `git diff <base>` plus untracked files
   to `<run-dir>/worktree.diff`, remove the worktree, and delete its line from the task-roots file.

Everything in `<run-dir>` is kept as it is. `finish.sh` runs row 5's `scripts/check-claims.py` on
`final.txt` in the worktree before removing it, into `claims.json`: claims cite the worktree, so
they cannot be checked after it is gone. Never a hand reading in its place.

## What a run records

- **Pass or fail**, per check, from `score.py`. A check that cannot run (no result block, no
  transcript) is `not_run`, which fails the run; nothing passes by default.
- **Blocks (exact):** tool results carrying the guard's own `orcpub guard: block:` message
  (`totals.guard_blocked`).
- **Asks (estimated):** Cline's session records what ran, not whether its approval dialog was
  shown. `tally.js` replays each command through the guard's exported `decide` with the session's
  folder and counts `ask` decisions. It is an estimate: the replay uses the guard version in this
  checkout (`guard_rev`), today's repo state and today's task-roots file, not the run's. Report
  it as "asks (replayed)".
- **Tool errors:** error results that are not guard blocks. **Unanswered calls:** tool calls with
  no result.

## The scorer

[score.py](score.py) reads a task's `task.json` and runs its checks: the answer's fields, a cited
line's range, claims about a defect, files changed against the planted base, diff size, commands
in the transcript, a command's exit code (with untracked files visible to `check-docs.sh`), and
for T2 the agent's tests run on the planted bug in a fresh worktree. Tasks differ only in data.

**Self-test:** `python3 -I docs/kb/benchmark/selftest.py` (`--only T2` for one task). Each task's
reference solution must pass every check, and each listed break must fail exactly the checks it
names. T2 runs `lein test orcpub.env-test` about eleven times, about 10 minutes; the rest take a
few seconds each. Run it after any change to the scorer, a task or a plant.

**Once row 5 exists,** `score.py` should read the result block with `check-claims.py`'s parser
instead of its own copy.
