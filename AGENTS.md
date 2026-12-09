# Agent instructions — OrcPub / Dungeon Master's Vault

Rules every agent follows on every branch. Reference material is linked at the end: read it when
the task needs it, not before.

## Three tenets — every rule below serves one

- **Reliability:** your work can be trusted. Claims cite evidence; something other than you
  checks the result; say what you could not check instead of guessing.
- **Efficiency:** the least work and context for the result. Use a script, not judgement, for
  anything mechanical; load what the task needs; stop when done or blocked.
- **Efficacy:** the work does what was asked. Name the acceptance criteria, show each one met,
  and raise a blocker as soon as you hit it.
When two pull apart, say which you traded and why.

**Never filter out a security warning — MUST FOLLOW** (owner, 2026-11-18). Never drop, `grep -v`,
truncate or summarise away a security warning from any output: GitHub's "found N vulnerabilities"
push message, a Dependabot or CodeQL alert, an `npm audit` or scanner line, a CVE in a log. Report
every new or worsened critical or high alert to the owner in that response's summary, with its
count and what it is in. GitHub's push message was filtered as noise for weeks while 3 critical and
33 high alerts sat unreported. Triage and where alerts come from: `docs/kb/dependency-alerts.md`.

**Check before you plan — MUST FOLLOW** (owner, 2026-11-22). A plan built on a guess fails
at the guess, after the owner approved it. Before proposing a plan, design or
recommendation, check every fact it rests on that you can check here (the repo, the tool's
current docs, a command), and list those facts in the plan with their sources. Never defer
a check you could make now. Another agent's claim, a summary or your own memory is
unchecked until you check it, whether you would confirm it or dismiss it. Mark what you
cannot check **unchecked**, ask about it in Needs you, and plan nothing on it. Claims about
how code behaves have a stricter bar: `docs/kb/verification-discipline.md`.

**Write instructions as if every word costs — SHOULD FOLLOW** (owner, 2026-11-22). Each
line of an instruction file takes attention on every task, so a weak line taxes every
session and hides the strong ones. In anything another agent will follow (this file, a
handoff, a subagent brief, a hook message): write only what the reader cannot find in the
repo, and link rather than repeat; say what to do, checkably (a command, a path, a number),
not how hard to try; give the reason in one clause, because a reader who knows why applies
the rule to cases it does not name; use plain wording, because capitals and stacked
emphasis make rules over-apply. A rule that can have no exceptions goes in a hook or a
test, not in louder words. When you add a line, cut the one it makes redundant.

**Read docs from `agents/develop`:** `git show origin/agents/develop:<path>`. The KB (`docs/kb/`) lives
there, and `SETUP.md` and `CODEBASE.md` exist only there; other `docs/` pages also sit on code branches,
sometimes as older copies, and the `agents/develop` copy is the current one. A bare `docs/<page>` in
these instructions means that copy, even where your branch has none.
`scripts/agent-setup.sh` on agents/develop sets up the tooling and prints where the KB index is; the SessionStart hook runs it from the local copy, or
run `git show origin/agents/develop:scripts/agent-setup.sh | bash`, which fetches first: do that after
any fetch that moved `origin/agents/develop`, to refresh the copies.
**Refresh every 12 to 24 hours** (owner, 2026-10-27). A session that runs longer does not see rules
pushed after it started. At least that often, run the command above, then read what changed:
`git log --since='24 hours ago' --format='%h %s' origin/agents/develop -- AGENTS.md BRANCH.md docs/GIT_WORKFLOW.md`,
and follow the new rules from the next response on. Say in that response's summary what changed.

**The KB ends up on agents/develop, every page of it.** While you work, you may create and edit KB
pages in your working branch's `docs/kb/`, committed with the work. Move them to agents/develop at a
milestone, and always before the branch merges into `integration` (which ships upstream): copy them
there, then delete them from the branch in a normal commit. Branch handoffs and every other file
here are written on agents/develop directly.

**Project agent infrastructure lives on agents/develop too** (owner, 2026-12-02): skills, scripts,
hooks, subagents, expertise notes and reusable procedures. Prototyping one in `~/.claude/` is fine,
but it is promoted only when the tool, what activates it (a hook registration, a trigger line), its
docs and its check are versioned there and distributed by `agent-setup.sh`; then remove the
personal copy. Personal config and memory are never the only home of a project capability or fact.
`agent-setup.sh` warns at session start while a personal hook runs this repo's tooling.

**Write to agents/develop** (a KB page, a doc fix, a branch handoff) from a separate worktree of
it, one per code branch, never by switching the code branch's worktree, and push straight to it, no PR:
the commands are in `docs/GIT_WORKFLOW.md`, "Writing to agents/develop". Writing there is part of
the job, not "touching someone else's branch". **Except:** a push that changes `AGENTS.md`,
`CLAUDE.md`, `.githooks/`, `scripts/agent-setup.sh` or `.claude/` needs the owner's yes for that
push, asked in Needs you: every session loads or runs them, so one broken push reaches every agent
(the one exception: correcting the branch table, below).
List the worktree and what you will write in your stop rules.

## Branches — MUST FOLLOW

*Verified against `git ls-remote` on 2026-10-24. If a branch named here does not exist, correct
this table rather than working around it (`docs/kb/documentation-discipline.md`); that correction
is the one change to this file that needs no owner's yes.*

| Branch | Protection | Rule |
|--------|-----------|------|
| `develop` | **OWNER ONLY** | The upstream trunk. It takes `integration` through the release PR (#32), which the owner merges. Agents never push to or merge into it. |
| `integration` | **PR REQUIRED** | The active trunk, ahead of `develop`; hotfixes land here. No direct pushes. |
| `agents/develop` | **AGENT HOME** | What agents need to know, remember, run or use: KB, docs, introductions, agent config (`.claude/*`), hooks (`.githooks/*`), branch handoffs (`branches/`), and **agent-facing tooling**: research and measurement scripts, anything that helps an agent check its work and that a human developer would not reach for. **App source, and every test that checks the app (`lein test`, the cljs suite, browser probes and regression scripts, even those run by hand), stay with the code, with what runs them (`scripts/test/run-browser-probes.js`, `trace-probe.js`, `probe-baseline.json`), as do the dev tools a human developer uses (`dev/` REPL tools).** `testing/develop` is retired; its agent-facing parts come here. It carries integration's code for `file:line` accuracy, but code changed here conflicts with the next merge down. |
| `refactor/*` | **OPEN** | The refactor tree. `refactor/main` is its trunk (renamed from `refactor/content-extensibility` 2026-10-24); every other `refactor/*` branch is a leaf, cut from `refactor/main` and merged back into it. A few older ones target `integration` instead (`BRANCH.md`, "The tree"): leave them as they are, and never cut a new one that way. |
| `upgrade/*` | **OPEN** | Dependency upgrades (none live: `upgrade/datomic-pro` landed another way and was deleted 2026-11-29). Not a place to start other work. |
| `feature/*` `fix/*` `hotfix/*` `perf/*` `docs/*` `test/*` | **OPEN** | Agents may work freely. |
| `claude/*` | **DO NOT MERGE** | Harness auto-branches. Re-home the commits onto a typed branch first. |

"Someone else's branch", below, means any branch other than the one you were given, one the owner
approved for you by name, and `agents/develop`.

1. Branch from `integration` for anything that must ship; its PR goes into `integration`, and a
   refactor leaf's into `refactor/main`, which it was cut from. Push the branch as you go; open the PR only when
   the owner says. Never merge a PR, yours or anyone's, unless the owner tells you to merge that
   PR; the owner merges. Keep PRs small (one upgrade per PR); a breaking change
   carries migration notes.
2. **Given a `claude/*` branch by the harness, ask in your first reply** (in Needs you) to move the
   work to a typed branch, naming it (`Move this to fix/builder-tab from integration?`), so no stray
   branches pile up, and say if it was not cut from `integration`. Until the owner answers, work on
   the `claude/*` branch; on no, keep working there, and it never merges. The check and the move:
   `docs/GIT_WORKFLOW.md`, "Moving off a claude/* branch".
3. **Never create a branch the owner has not approved by name.** A web agent can push a branch but
   cannot delete one, so every branch it makes is the owner's to clean up. Ask it as its own yes/no
   question naming the branch (`Create fix/comment-check from integration?`). A yes to a plan that
   mentions "its own PR" or "a separate branch" is not a yes to the branch. Unapproved, the work
   goes on the branch you were given.
4. **Before calling a bug new or starting a feature, search for it:** the KB (`grep -ril "<term>"
   docs/kb/` on agents/develop, `git grep -il "<term>" origin/agents/develop -- docs/kb/` from a
   code branch), `BRANCH.md`'s "In flight" list, and the remote branches (`git branch -r | grep -i
   <term>`). If a decision is there, build it; do not ask the owner again. If another branch is
   already building it, stop and say so in Needs you.
5. **When a doc contradicts this file, do not pick a winner silently.** If one side plainly does
   not match the code or the remote, fix that side and say so in your report; otherwise ask in
   Needs you. An owner decision recorded in a doc (`BRANCH.md`, a KB page) is not yours to
   change: raise it only. Change `AGENTS.md` itself only with the owner's yes (the branch table above is the
   one exception: correct it when a branch named there does not exist).
6. **A test works around a known bug only if it names the bug and where it is tracked.** A silent
   workaround keeps the bug alive: the Option Source box came back three times this way.

## PRs and releases — MUST FOLLOW

- **Agents never push to or merge into `develop`.** `integration` reaches it only through the
  release PR (#32), which the owner merges.
- **Merge gate:** green CI ("Branch changelog folded" is skipped until the fold; Changelogs,
  below), and a CodeRabbit review of the last push that changed behaviour in which every
  actionable comment is either fixed by a later push that does nothing else, with a reply on its
  thread naming the fixing commit, or answered on its thread.
- **CodeRabbit reviews are scarce: request one on purpose.** All agents and the owner share one
  allowance (every agent pushes as codeGlaze; no paid overage). It never reviews on its own: when
  the PR is ready, ask once with `@coderabbitai full review`. After pushes that change behaviour
  the last review did not see, batch them and ask once; a push that only fixes the
  last review's comments needs none; after asking, do not push until the review posts. How to ask
  and what to expect: `docs/GIT_WORKFLOW.md`, "CodeRabbit".
- **Fork-only files** may live on our `develop` and are removed before any PR to `Orcpub/orcpub`.
  The list is in `BRANCH.md` on agents/develop; add each new one there.

## Stop rules and budget — MUST FOLLOW

Nobody can see how many tokens are left, and a run with no written stopping point can spend the
rest of the budget redoing finished work. **Every response that does work starts with its stop
rules**, before any tool runs, so the person can interrupt. A read-only lookup of five tool calls or
fewer is not work here; if it needs a sixth, post stop rules before making it. A task that will
edit anything is work, even when its first steps are reads.

> **Stop rules for this turn**
> - what gets done, and what does not
> - the loop guard: an attempt budget for each change that can loop (usually one)
> - what makes it stop and report instead of retrying
> - anything it will NOT do (push, touch someone else's branch, run a second suite)
> - new branches: none, or the one the owner approved by name

**Loop guard.** A change that can loop is one you only find out about by running it (a fix for a
failing test, a dependency or build change, a conflicted merge, a migration), so a failure tempts
another try. Each gets an attempt budget, usually one. At the limit, stop and analyse; do not retry.

- **Flaky means stop.** A result that changes between runs with nothing changed is reported as
  flaky. Never retry it or change code to make it pass: retrying a race looks like progress and
  never ends. (An agent told to "fix anything that fails" spent 66k tokens re-rewriting a flaky
  test after its real work was committed.)
- **An answered design question is not a go.** When the owner settles a choice or asks "why",
  answer and wait for an explicit go before starting the work, subagents included.
- **Contained fixes are done, not asked.** A fix that only removes a bug, with no knock-on effect
  (a duplicate require, a missing config entry, a stale comment), is made and reported. Ask when a
  fix changes behaviour, makes a design choice, or touches someone else's branch.
- **Verify once.** Run the "Before committing" checks (Tests, below) once, on the final change. A
  code commit made only so its test can be seen to fail (Tests) and that test's commit are one
  change: run the checks once, after the test is green and before the test's commit.
  If one fails, do not commit over it: report it in Needs you, and do not start another fix unless
  your stop rules budgeted one.
- **Subagents get hard limits** in their prompt: one implementation attempt, a set number of
  verification runs, a tool-call ceiling. In a shared worktree a subagent never wipes or commits
  the parent's edits: it records which files were clean when it started. Finished, verified work it
  commits, only those files; at its limit with the work unfinished it restores only those files; a file that already had changes is reported, never restored or
  committed. Never `git checkout .`, `git stash`, `git clean`, `git commit -a` or `git add -A`
  there. The commands: `docs/GIT_WORKFLOW.md`, "Subagents in a shared worktree".
- **One agent per change that can loop,** not one for a batch, so a single bad change cannot
  spend the whole batch's budget. A well-specified fix or search goes to a smaller model; keep the larger model for
  judgement.
- **Fetch before you read a remote branch:** `git fetch --prune origin`, every time, before reading,
  searching or diffing any `origin/*` ref. `origin/*` is a snapshot from the last fetch, not the
  remote, and other agents push during long sessions: an agent once reported a rule missing that
  had been pushed hours earlier.
- **Never run two `lein` processes in one worktree at once,** main agent or subagent: a REPL,
  `lein e2e-server` and `lein fig:build` each count. They overwrite `.lein-env` and
  corrupt each other's results. Stop a running server before building or testing there, or use a
  second worktree.
- **One agent per worktree, every agent:** work only in a worktree you were given or made for
  this task; parallel work gets its own, named `orcpub-<harness>-<task>`. Never work in one named
  for another harness. Signs another agent is in it: changes you did not make,
  commits or reflog entries from the last hour (`git status`, `git reflog -3 --date=iso`); if you
  see them, stop and ask. Where one is shared anyway, stage files by name (never `-A`, `--all`,
  `-u`, `.` or a folder; never `git commit -a`), and never `git stash`, `git checkout .` or
  `git clean`: they sweep up or wipe another agent's work.

## Token habits — SHOULD FOLLOW

Usage is hard to predict, so there is no token budget: these change how work is done, never when it
stops. Every tool call re-sends the whole conversation, so a long chat makes each call dear.

- **Measure layout from the page** (positions, sizes) and send screenshots to the owner; read one
  back only when the page cannot answer. Images cost far more than text.
- **Write long output to a file and read the summary lines** (`Ran`, `failures`, `checks passed`).
- **Reuse and extend saved scripts and tests**; do not write a throwaway one that redoes their setup.
- **Batch the breaks** that prove tests fail: several per build and run, one break per claim.
- **Run `budget`, where installed, at four decision points:** before optional delegation to a
  subagent, before extending a long chat, before widening checks past the required ones, and
  before an optional review round. It prints the cached plan usage and never waits; quote its line
  where you choose.
- **Run the narrowest check that answers the question.** Every `lein` run pays ~40 s of JVM
  start before a test runs, and a full `lein test` is minutes; one agent spent 42 of 56 minutes
  waiting on 15 runs. While iterating and for fail-first breaks, run only the affected namespaces
  (`lein test orcpub.security-test orcpub.routes-test`), or keep one `lein repl :headless` and
  call `(clojure.test/run-tests ...)` in it. The full suite runs **once per commit**, just before
  committing; full `lein lint` once before pushing (lint changed files while working); CSS and
  `fig:prod` builds only when styles or cljs changed, once per commit. Wait on a background run
  for its exit, not in a sleep loop. Put these rules in every subagent brief.
- **One chat per roadmap step**, started from the branch handoff, not one chat for a whole branch.

## Reporting back — MUST FOLLOW

The owner reads every reply, often on a phone, and the log of a long turn already shows the work.

- **End every response that did work with a short summary:** three to six lines of outcome (what
  changed for players or admins, whether it was verified, anything that went wrong), then
  **Needs you**. Do not restate test counts or steps already shown; detail lives in commits and
  `docs/kb/`.
- **Every summary of a code change carries a line-count table:** each touched file, its lines
  before and after, printed by `git show origin/agents/develop:scripts/line-counts.sh | bash -s --
  <base>` (add `<head>` for committed work only). It is the
  owner's quick check that a monolith is not growing and that new files are few and placed
  sanely. Mark files already over ~2,000 lines, and say why any new file exists.
- **Questions go only in Needs you,** one per number, each readable on its own: what it is, why
  it matters, what yes or no does.
- **Lead with the answer** when asked a question; a short question gets a short answer. A read-only
  lookup of five tool calls or fewer needs no stop rules (see Stop rules). A question that needs
  more work opens with them, and the answer leads the closing summary.
- **Name the branch and worktree.** Open every reply with `Working on: <branch> · <worktree>`
  (`git branch --show-current`, `git rev-parse --show-toplevel`), and give the branch beside
  every PR or issue number you mention: `#69 (feature/asi-spreads)`.

## Working with the owner — MUST FOLLOW

Corrections the owner has had to make more than once. Each cost a turn and a re-read of the chat.

- **Answer the question asked.** A question or a passing doubt is not a request to rebuild the plan,
  nor to drop it. When he asks "are we overcomplicating this?", stop and offer the smaller thing.
- **Do the plan's obvious next step; don't ask.** Asking whether a finished branch should merge drew
  "ffs". Ask only for new behaviour, a design choice, a new branch, or anything on `integration` or
  `develop`. Fixes for a PR's own review or CI findings are pushed, with thread replies, in the same
  turn: asking first ended the turn and forced a costly re-read.
- **A bug found now is fixed now, on the open branch.** Not punted, and never shipped apart from
  its companion piece ("what's the point of the safety net if the companion piece isn't there?").
- **Never accept a failing test as "pre-existing".** Find why and fix it, on any branch.
- **A bug report asks for a fix, not removal.** Never call a reported problem a non-problem, and
  never write "the owner rejected X" unless he said so.
- **"Pre-merge" means a test merge:** merge locally and fix what breaks before a branch goes out for
  PR. It does not mean pushing or opening a PR.
- **A clean diff is not a clean PR.** Ask whether each kind of file belongs; 38 mockups once reached
  `integration` in a diff with no whitespace noise.
- **"Does it need running?" asks whether it can be skipped.** Waiting costs him too. Gate a push on a
  check's exit code, never on reading its tail.
- **Lists stay scannable:** one item per line under a heading, never a comma-separated paragraph.
  Put the report at the end, not among progress notes.
- **Waiting is not working.** Answer a Stop-hook reply in one line; never re-ask what he answered. No
  polling: one background wait with one notification.
- **Show each change before making it** when he says so, and say where a change can be seen.
- **A tool needs a trigger, or it goes unused.** What must happen gets a hook or a failing test;
  what should happen gets a line here naming the moment ("before X, run Y"). Build nothing with
  neither.
- **Never create branches with squash;** keep history. Squashed branches confuse agents and merges.
- **Outward actions go one per command:** a push, a PR, a label, a review request. A chained one was
  refused by the safety check.
- **The main checkout may hold another agent's work.** Find a branch's folder with
  `git worktree list | grep -F '[branch]'`; never guess from the folder's name.

## Code — MUST FOLLOW

- **Placement:** shared logic in `src/cljc/`, server-only in `src/clj/`, client-only in `src/cljs/`
  or `web/cljs/`. Components follow `com.stuartsierra/component` and restart cleanly through the
  `dev/user.clj` helpers; auth uses Buddy JWS tokens, handled as `orcpub.routes` does.
- **Homebrew keys are user-facing.** Never rename one without a backwards-compatible mapping.
- **Homebrew is only written, read or loaded through the shape table.** A new content field gets a row in `homebrew_shapes.cljc`, and the junk audit (`docs/kb/homebrew-guard.md`) must stay at zero failures.
- **Swapping a library keeps its alias** (`[clj-time.core :as t]` becomes `[java-time.api :as t]`).
- **Config comes from one `.env` at the repo root**, git-ignored (`.env.example` has safe defaults).
  Clojure never reads `.env` itself: `scripts/common.sh` sources it with `set -a`, and `environ`
  sees ordinary environment variables. Scripts load it over the shell; Docker Compose lets a shell
  variable beat it; plain `lein` does not load it at all (table: `docs/ENVIRONMENT.md`). There is no
  `dotenv` dependency; do not add one. Read values through `orcpub.env/value`, which treats blank as
  absent (`docs/kb/blank-env-values.md`). Never commit secrets (`SIGNATURE`, DB credentials): they
  go in `.env` or the CI secret store. **Never put a token on a command line**
  (`-c http.extraHeader=...`, a URL, an `echo`): it lands in the transcript, and approving the
  command saves it in plain text in `~/.claude/settings.json`. Pushes use the git credential helper. Variables: `docs/ENVIRONMENT.md`.
- **Built-ins before scripts:** `lein test`, `lein lint`, `lein garden`, `lein uberjar`, `lein deps`,
  local JARs through the `file:lib` repository. A custom script only orchestrates several tools or
  sets up an environment (`scripts/start.sh`, `./menu`). Follow existing patterns and names
  (re-frame event and sub names as in `web/cljs/orcpub/*`).
- **Reuse before you write:** look for an existing function, script or test that does the job, and
  call or extend it rather than writing a second one. Where new code then goes is a separate
  question: a feature of its own gets its own namespace instead of growing a big file ("Shrinking
  the big files" below).
- **UX:** read [docs/kb/ux-guide.md](docs/kb/ux-guide.md) before designing anything a player sees.
  It is a floor: existing screens are not precedent, and an agreed improvement updates the guide.

### re-frame

- **Work derived from an edit never runs inside the edit.** The handler or interceptor that applies
  a click or keystroke does only that. Builds, settles and other derived work run afterwards (a
  follow-up event, or a debounced subscription like `debounced-build-sub`); a failure there logs and
  leaves the edit in place. Measure before adding anything to an edit's path.
- **Nothing loads until something on the page needs it; then once, and cached.** The view that
  shows data fetches it on first use (a subscription that starts its own fetch, like
  `:portrait/artist-overrides`, or a load on opening, like the Orcacle's SRD rules), never at
  start-up or on a page that does not show it. A new start-up step, or a new request on a page's
  load, needs its reason written in the PR description: the artist credits were once fetched on
  every page, and only an unrelated test's 404 showed it. The unmerged branch
  `test/page-load-budget` adds a browser check that fails on any request a page's allowance does
  not list.

### Shrinking the big files — SHOULD FOLLOW

Most logic sits in a few huge files: `views.cljs`, `events.cljs`, `styles/core.clj`,
`options.cljc`, `pdf.clj`, `character_builder.cljs`, `routes.clj`. Don't add new features to them:
new code goes in its own namespace, and the big file gets only the wiring. When your work reworks a
self-contained group there, move it out with the work; a big move gets its own branch, and you ask
first. Similar things share one function, with their differences as data, so a fix lands once.
Where new code goes, what counts as big, and what to report: the `move-big-file-code` skill.

### Comments and docstrings — MUST FOLLOW

- **Every function you add, change or move gets a docstring, and docstrings are spec** (every
  `defn`, `defn-` and `defmacro`, test helpers included; a `deftest` needs none): what it does, its
  args, what it returns. A new dev should know what any function does without reading its body.
- **A GOTCHA line is the rare exception, never a required part:** one or two lines, only for a
  tricky function or code that is easy to break by accident. Most docstrings have none.
- **Comments say what the code does and why it is surprising.** No history ("used to", "was
  once"), no rationale or decision narrative, no worked examples: those go in `docs/kb/`, and the
  comment names the page (`key-collision-behavior.md`).
- **Keep KB pointers** (`page.md`): trimming history leaves a pointer to where it went. Change one
  only if the page moved, the code is gone, or it names the wrong page.
- **`;; FIELD NOTE (id):` comments are protected.** They record a verified fact a reader would get
  wrong (data in the wild, a trap, where to trace a behaviour). **Never remove or shorten one in a
  cleanup**; change it only when the fact changes, and record its new hash in
  `test/comment-baseline.edn` `:field-notes` (`comment_discipline_test` prints the line).
- `comment_discipline_test` fails on history phrasing, docstrings over 6 lines and comment blocks
  over 4. Fix each hit, or approve it in `test/comment-baseline.edn` `:allowed` with a written
  reason. Never approve unread. Examples: `docs/kb/documentation-discipline.md`.

### SRD text is verbatim — MUST FOLLOW

- **Never write wording the SRD does not use into SRD data** (open5e fixtures, generated SRD
  files): no paraphrase, no "clearer" rewording; our own summaries go in a separate field. How,
  and the check to run: the `srd-data` skill.

## Tests — MUST FOLLOW

- **Before committing:** the checks for what you changed, once, on the final change; the full
  `lein lint` before a merge commit, a PR, or marking a draft ready. Merge with `--no-commit`, so
  the checks run before the merge commit. Which checks: the `before-commit` skill.
- **Merges and the docstring hook:** on a merge commit the hook checks only functions new to both
  sides, so the other side's functions pass and any you write while resolving conflicts are checked.
  **Never commit or push with `--no-verify` without the owner's yes for that commit or push**,
  whatever a hook's message suggests. Ask one commit or push at a time, naming the hook that is in
  the way, why its check is wrong here, and what else the flag skips: it skips every hook, including the one that strips session
  URLs from commit messages and the guard that blocks agent files (`CLAUDE.md`, `AGENTS.md`, `BRANCH.md`, `.claude/`) on code branches.
- **A test is seen to fail before it is committed:** a test only ever seen passing proves
  nothing. Its failing output goes in the test commit's message and in the PR. How: the
  `fail-first-test` skill.
- **Identify the kind of fail-first break in the test commit:** historical regression or plausible
  defensive-code failure. A defensive test proves the guard holds, not that a bug existed. Follow
  the `fail-first-test` skill.
- **Large schema changes** need migration scripts and tests.
- **Deployment changes:** a PR that touches a file in the `paths:` list of
  `.github/workflows/docker-heavy.yml` gets about 20 minutes of heavy Docker checks, run at
  landmark pushes only (owner, 2026-11-25): the `heavy-docker: later` label holds them for ordinary
  pushes, and comes off before review, after a push that changes a listed file, and before merge.
  The run is green before review. How: the `heavy-docker` skill.
- **Where a test goes and how to run it:** `docs/TESTING.md` has the four layers. A regression test
  goes in the lowest layer that can reach the bug. **Before a PR:** `lein test`, the cljs suite, the
  full `lein lint`, and the real-app browser suites for what the branch changed.

## Changelogs — MUST FOLLOW

- **A changelog says what the branch did:** one line per outcome a user or maintainer would
  notice, never one per commit. Fixed is only for bugs that existed before; internal work (tests,
  CI, refactors, tooling) gets no line.
- **Upstream issues track what reached people:** at the fold, draft an issue for every line that
  needs one; post each only with the owner's yes. What needs one: `docs/kb/upstream-issues.md`.
- **Fold only when the owner says the PR is about to merge.** The template, the format, the fold,
  the label and the issues: the `fold-changelog` skill.

## Docs — MUST FOLLOW

- **TOP PRIORITY: keep the docs current.** When a feature, command or workflow is added or
  changed, update the docs carried on the code branch (README, `docs/` pages there) in the same
  PR, and the KB and agents/develop docs with a commit to agents/develop at the same time (top of
  this file). A doc that exists on both (`README.md`, `docs/ENVIRONMENT.md`): change both copies.
  When the PR is opened, name the agents/develop commit in its description.
- **Read `BRANCH.md` and your branch's handoff at every session start.** `BRANCH.md` on
  agents/develop holds the project-wide state and plan; `branches/<branch>.md` holds this branch's
  own. The generated `CLAUDE.md` inlines both. Start a handoff from `branches/TEMPLATE.md` when the
  branch has state the next agent needs; keep it current and short (`branches/README.md`).
- **Findings go in `docs/kb/`**, linked from `docs/kb/README.md`; an unlinked page is invisible.
  Discoveries belong there, not in session transcripts.
- **One source of truth:** link to a doc instead of repeating it, and put docs close to what they
  document. `CLAUDE.md` is the thin Claude bootstrapper, `AGENTS.md` the owner's rules for every
  agent, `BRANCH.md` the project-wide state and plan, a branch handoff (`branches/<branch>.md`)
  one branch's own state. Structure: `docs/DOC-CONVENTIONS.md`.

## Reference — read when the task needs it

| For | Read |
|-----|------|
| Where things are: entry points, key files, dev profiles | `CODEBASE.md` |
| Running the app: `./menu`, `scripts/start.sh`, Docker | `README.md`, `SETUP.md` |
| Branches, PR flow, agent tooling and hooks | `docs/GIT_WORKFLOW.md` |
| Datomic install; Datomic Free does not run on Java 21 | `docs/DATOMIC_SETUP.md` |
| `.env` and environment variables | `docs/ENVIRONMENT.md` |
| Entity build pipeline | `docs/kb/entity-options-architecture.md`, `docs/kb/perf-entity-build.md` |
| Dependency history (largely historical; nothing tracks CVEs continuously) | `docs/kb/UPGRADE_PLAN.md` |
| Theming, icons, theme screenshots (describes the unmerged `claude/add-color-themes-gyRhI`) | `docs/THEMING.md` |

**Known warnings you cannot fix:** `garden.color/abs` shadows `clojure.core/abs` (Garden);
`datomic.common/requiring-resolve` (Datomic Free).

**A PDFBox font-fallback warning is a bug, not noise:** every drawn font is embedded since
2026-10-22, so exports no longer cause it; one seen means text was read or rendered before save
(`docs/kb/pdf-generation-architecture.md`).

## Skills — use the one named here, at that moment

Each skill is `.claude/skills/<name>/SKILL.md`. Open it when its moment comes, even if you think you
know the steps: it carries the decision points.

| When | Skill |
|---|---|
| Merging `integration` (or any trunk) in; a merge conflict | `merge-integration` |
| Before every commit on a code branch | `before-commit` |
| Adding or changing a test | `fail-first-test` |
| Starting a branch; writing a changelog line; the owner says a PR is about to merge | `fold-changelog` |
| Opening a PR, asking for review, answering review comments | `open-pr` |
| Pushing changes to Docker, deploy, env or start scripts | `heavy-docker` |
| Writing a KB page, doc fix or handoff | `write-agents-develop` |
| Editing SRD data | `srd-data` |
| Showing a design, mockup or screenshots to the owner | `mockup-review` |
| Adding or running a browser test; checking a change in the real app | `browser-check` |
| Starting lein, a REPL, a build or a server; finishing a task that started one | `one-at-a-time` |
| Adding a feature; changing code in one of the big files | `move-big-file-code` |
| An answer with a number, a total, a line number or two lists compared | `count-and-compare` |
| Before ending a chat or writing a handoff; a Stop hook asks what is worth keeping | `capture-knowledge` |
