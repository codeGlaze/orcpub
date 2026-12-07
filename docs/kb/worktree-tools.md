# What a worktree needs to run its own checks

The inventory behind `agent-setup.sh`'s "dependencies and tools" step (plan-agent-harness.md,
"Row 12"). Checked 2026-12-07 on the WSL machine, against `origin/integration` and the 36 worktrees
then listed by `git worktree list`.

## Inventory

| Tool | Where it comes from | Shared or per worktree | What setup does |
|---|---|---|---|
| git, node, npm, java, lein, python3 | the machine (node 22, Java 21, Leiningen 2.10 on 2026-12-07) | shared | `--check` reports each ready or missing; never installs |
| Maven artifacts, clj-kondo (`lein lint`'s profile) | `~/.m2`, filled by lein on first use | shared | `--check` reports the cache present; it does not check every artifact, since lein fetches what a run lacks |
| Datomic and other local JARs | `lib/`, tracked in the repo (`file:lib`) | in each checkout | nothing |
| Playwright | the branch's `scripts/e2e/package.json` and `package-lock.json` (1.63.0 on integration) | **was per worktree by hand**; now one shared install per pin | installs the pin once, links it in; `--check` reports it |
| Chromium | Playwright's own download, `~/.cache/ms-playwright/chromium-<rev>` | shared | installs Playwright's revision when it is missing; `--check` reports the path |
| `.env`, `profiles.clj`, `deploy/homebrew/*.orcbrew`, `.test-users` | the main checkout | per worktree, by hand | nothing: secrets and licensed art ([writing-browser-tests.md](writing-browser-tests.md)) |

**The gap it filled.** Before row 12, of 36 worktrees 13 had a `scripts/e2e/node_modules` (4 of them
symlinks into other checkouts, 1 of those dangling) and 4 a root `node_modules`. `test/e2e/` resolves
`require('playwright')` from the root `node_modules`, never from `scripts/e2e/`, so the cljs suite
needed `NODE_PATH` ([e2e-runner.md](e2e-runner.md)), and a symlink broke when its target worktree
was removed.

## How the shared install works

- `~/.cache/orcpub-agent/playwright/<key>/node_modules`, where `<key>` is the first 16 hex digits
  of the SHA-256 of the branch's `scripts/e2e/package.json` followed by its lockfile. A branch with
  another pin gets its own folder; a healthy one is reused, never reinstalled.
- Installed with `npm ci` (or `npm install` without a lockfile) and
  `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`, then made read-only (`chmod -R a-w`) so no task can change
  it through a worktree's link. To remove one: `chmod -R u+w <folder>`, then delete it. npm's log
  is `<key>.log` beside it; setup prints its audit lines whole.
- `scripts/e2e/node_modules` links to it, and the root `node_modules` links to
  `scripts/e2e/node_modules`, so `test/e2e/`, `test/browser/` and `scripts/e2e/` load one copy
  (two copies once defeated the overlay preload: [e2e-runner.md](e2e-runner.md)). A
  `node_modules` the worktree already has, real or a live link, is left alone; a dangling link is
  replaced. Each link is gitignored first (`info/exclude` when the branch does not ignore it).
- The root `package.json` declares its own range (`^1.62.1` on integration), with no lockfile; the
  `scripts/e2e` pin satisfies it there. A branch whose root range the pin does not satisfy still
  gets the pin: say so in the branch's handoff if it matters.
- `--session` (the SessionStart hook) only links an install that already exists and prints one line
  when it is missing, so a session start never waits on npm.
