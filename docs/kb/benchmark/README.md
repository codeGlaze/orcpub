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

## What the runs showed

- **The staged benchmark measured unattended running only;** say so up front when asked whether it
  is real work (owner asked twice, 2026-11-29/30).
- **Real-work evaluation (row 4), closed:** Cline fixed 45 of 48 shadowed-name warnings on
  `perf/srd-spells-static` (all correct; one stale docstring and one restructure caught in audit).
  Cost was owner babysitting: off-brief doubt checks (`lein run`, a cljs REPL left on :9000).
  Fix is brief rule B (below, "Writing a brief", item 4) plus the planned
  `one-at-a-time` skill. Metric "Claude tokens per merge-ready change" is not measured yet: log
  real token counts per task from now on (reviewer).
- **Audit for mechanical batches:** diff (scope, kept keys, stale docstrings, no restructuring),
  lint, full `lein test` (plan requires it), cljs build+suite for cljs/cljc, `git status` for
  scratch files, `ps` for leftover task processes. No Sonnet review.
- **Cline's strengths:** correct mechanical work first time, recovered from failed edits, and on the
  lint task it bisected its own test failure (copied its file away, tested the original). Weakness:
  diagnosis of the unexpected (read the environ "overwritten" warning and never tied it to 2
  failures). Off-brief probes (version checks, here-doc scripts) caused the remaining asks.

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

5. **A bounded build task** (owner, 2026-12-05, after the row 11 round in
   `plan-agent-harness.md`, "Several agents at once", item 7; two reviewers agreed):
   - Claude writes the failing tests first; Cline makes them pass, so "done" is checkable.
   - Cline fills a small new file (a stub with one docstringed function), never edits a big one;
     Claude wires it in.
   - No research in a build brief: Claude checks the facts first and writes them in (for Cline's
     API, read the npm package's `.d.ts`: `agent-harnesses.md`, "Cline plugin payloads").
   - One part per task, one commit per part, so a token run-out or model swap loses nothing.
   - Every command written out in full and preflighted: no shell variables, here-docs or `sed -i`;
     edits through the editor tool.
   - On resume or a model swap: re-read the brief, run `git status` and `git log`, account for any
     uncommitted change (never discard it), continue from committed work.
   - One bounded attempt per task; if it fails, Claude finishes it. Log Claude's preparation and
     audit tokens against the build, to show whether delegating saved anything.

### More rules that cost a round

- Lint: `lein trampoline with-profile lint run -m clj-kondo.main --lint <files> --fail-level error`
  (without `trampoline` it asks). python3 scripts other than clj-grep/kb.py ask.
- Preflight with `leinRunning` stubbed false: a running lein makes everything ask.
- Tests: run `lein test <ns...>` once, directly; tell the owner not to press "Proceed While Running"
  (only a click sends it; then output goes to /tmp/cline/proceed-while-running-*.log and Cline
  polls it). Cline stops a task after 5 identical calls (warns at 3).
- Report block: say values are measured, never the template's numbers.
- Ask the owner to close stale Cline terminals (one carried `SIGNATURE` from `.env` and failed 2
  security tests).
- Preflight every command a brief or the FOOTER names, footer edits included: row 5 put
  `git show ...check-claims.py | python3 -I -` in the footer and the guard asks on it every call
  (fixed `07f7d119a`: grep -cF / wc -l / sed -n). Cline can't run check-claims.py until the guard
  lists it (deferred to row 11, the guard allowlist).
- **The claim checker's counting tools run in Cline** (owner, 2026-12-02, built ahead of row 11):
  `python3 scripts/check-claims.py count|lines|quote|heading ...` on an unchanged copy, or piped from
  `git show origin/agents/develop:scripts/check-claims.py | python3 -I - ...`. `check`, `--log` and
  `--self-test` still ask. The note below is history for the footer's grep/wc workaround.
- **Carried to row 11 (reviewer, 2026-12-02; guard unchanged till then):** the spec makes
  check-claims.py Cline's counting tool, but the guard asks on it, so the footer uses grep -cF /
  wc -l / sed -n / grep -n '^#' as an interim workaround (`07f7d119a`). `wc -l` counts newlines, the
  checker logical lines: they differ on a file with no final newline. At row 11, allow only
  `count`, `lines`, `quote`, `heading` against a trusted (hashed) checker; never `--log` (writes
  the guard folder) or `--self-test` (makes a temp repo). Not a blocker for row 6. Reviewer: build
  forward, don't polish finished rows.
- Briefs go in the chat as copy blocks (four-backtick fence).
- The owner watches Cline for dialogs: Cline gives no alert, one sat unseen ~30 min. Fewer asks
  matters more than anything else about a run.
- Cline experiments off-brief when unsure (2026-12-01, .cljs batch: 3 commands briefed, 38 run,
  ~25 asks, owner babysat for hours). `lein run -m cljs.main` left a REPL on :9000 that makes every
  later lein ask. "Say what and why, then wait" turns doubts into dialogs: briefs should say "put
  doubts in `unsure` and finish". Auto-mode refused to kill the REPL; the owner must.

- **A green self-test can still leak** (row 9, 2026-12-03): Cline's `kb-audit.sh` passed 7/7 while
  its `trap 'rm -rf "$T"' EXIT` named a function-local `T`, gone when EXIT fired, so every run left a
  temp repo (six in `/tmp`; the only sign was a `T: unbound variable` line after `7/7 passed`). When
  reviewing a script that makes temp files, count them before and after a run. A case that passes
  because the code ignores the rule (stop mode never read `KB: none`) is found only by a break.

## Claude token log (per row)

Harness-development overhead, not delegated-work cost (reviewer, 2026-12-01): keep fresh input,
cache write, cache read and output apart. Counted from the chat transcript's `usage`, one entry per
message id. Rows 5 and 6 moved here word for word from the folded expertise file
(`~/.claude/expertise/folded-2026-12-02/agent-harness.md`), which the 2026-12-02 fold had dropped.

- **Claude token log (per row):** row 5, 2026-12-01, Opus, build only: 18 calls, output 19.4k,
  cache write 90.6k, cache read 1.78M, fresh input 38. Whole chat incl. review fixes, footer fix and
  fetch-share.js: 80 calls, fresh input 194, cache write 253.1k, cache read 10.64M, output 61.3k. The long tail is why rows get fresh chats.
- Row 6 (`BRANCH.md` rewrite), 2026-12-02. Tokens (Opus, one chat): 28 calls, output 27.6k, cache write 109.9k,
  cache read 3.17M, fresh input 56.
- Row 7 (the skills), 2026-12-02, Opus, build only: 33 calls, fresh input 66, cache write 87.2k,
  cache read 2.88M, output 14.3k.
- Row 9 (`kb-audit.sh`), 2026-12-03, same chat: Cline (Nemotron, free) drafted; Claude wrote the
  brief, added the claim checker to Cline's guard, reviewed and fixed. Rest of the chat after row 7:
  49 calls, fresh input 118, cache write 220.6k, cache read 6.95M, output 38.2k. Whole chat: 82
  calls, fresh input 184, cache write 307.8k, cache read 9.83M, output 52.6k. Two rows in one chat
  cost more cache read than two fresh chats would.
- Row 8 (trim `AGENTS.md`), 2026-12-03, Opus, one fresh chat, build and coverage check: 27 calls,
  fresh input 52, cache write 101.1k, cache read 2.46M, output 18.8k. Whole chat incl. three review
  rounds, the shared-worktree incident and the capture: 65 calls, fresh input 146, cache write
  148.0k, cache read 8.23M, output 41.9k. The review tail cost more than twice the build.
- Row 12 (`agent-setup.sh`: Cline install, tools), 2026-12-07, Opus, one fresh chat, build and
  checks on a fresh worktree, no Cline launch: context 153k at the end (the handoff hook's count);
  per-call token counts were not available in the chat.

- **A Cline task on agents/develop** (row 9): a detached worktree (`git worktree add --detach`, no
  branch), its path added to `~/.cline/orcpub-guard/task-roots`; the brief says "do not commit";
  Claude commits Cline's draft unchanged, then its own fixes separately, then removes the worktree
  and its task-root line.
- **Checking an `agent-setup.sh` change before the push** (row 8, 2026-12-03): the script builds
  `CLAUDE.md` from `origin/agents/develop`, so `--check` in a real worktree sees only pushed work.
  Clone the main checkout into the scratchpad (`git clone --no-checkout`; its origin is then the
  local repo, so `origin/agents/develop` is the local commit), check out a code branch the local repo
  has (`integration` had no local branch; `feature/inventory-kits` did), run the script, then
  `--check`. Delete the clone after.
- **A coverage list cites every removed line, not one per instruction** (row 8, reviewer,
  2026-12-03): citing one fragment per instruction checked 54 of 115 removed lines; the rest were
  read by hand only after review. List the removed lines from `git diff -U0` and show each one
  cited or covered by a whole-block check. Measure the saving in bytes for each file, not lines:
  moving text between two files Claude loads saves Claude almost nothing.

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
- **Session status:** `~/.cline/data/sessions/<id>/<id>.json` has `status`/`ended_at` (task 1 read
  as "stopped itself" was `cancelled` hours later after a stalled call).
- **tally.js replays the guard against LIVE state:** run it while no lein runs in the task root, or
  every lein call counts as an ask (5 false asks, 2026-11-30). It needs its repo layout
  (`scripts/cline/orcpub-guard.js` two levels up) and an output DIR; `orcpub-agents` lacked it.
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

`selftest.py` runs past 2 min and builds worktrees under /tmp; stopping it leaves one
(`git worktree list | grep selftest`, remove it). It covers score.py and tasks only, not finish.sh
or the footer: skip it for those.

**Once row 5 exists,** `score.py` should read the result block with `check-claims.py`'s parser
instead of its own copy.
