# The browser test runner: how a run proves it tested something

`scripts/e2e/run.sh` runs one browser suite against a real server; `scripts/e2e/run-all.sh` runs
them all and prints a table. Read this before writing a browser suite, before trusting a green
run, and before changing either script.

## The rule

**A run that cannot show it exercised the app has failed.** Every way a run can test nothing
stops it with a named reason and a non-zero exit:

| Silent failure seen before | What the runner does now |
|---|---|
| No Chromium where a suite looked (`/opt/pw-browsers` exists only in the cloud sandbox) | finds one browser once, exports it under all four variables suites read (`E2E_CHROMIUM`, `CHROME`, `CHROME_PATH`, `PLAYWRIGHT_CHROMIUM`), or stops naming where it looked |
| A stale bundle: the server compiles from source, the bundle is an artifact nothing rebuilds | rebuilds when any source under the build's own `:watch-dirs`, the build config, or an `:externs` file is newer; all read from `dev.cljs.edn`/`prod.cljs.edn`, never kept in the script |
| The wrong kind of bundle for the suite | rebuilds to the kind the suite declares, or stops if `E2E_SKIP_BUILD` forbids it |
| An app that never mounted (a dev bundle under the strict CSP) read as a 3-minute "app bug" | `boot-check.js` loads a page first and stops naming the cause: blocked scripts, a 404ing bundle, an error thrown at startup, or the app's own error page (which also fills `#app`) |
| "pass: 0, fail: 0" read as a result | a suite that prints no `PASS`/`ok` line fails ("reported no checks") |
| A `FAIL` line, or a printed `FAILED`, in a suite that still exited 0 (two probes caught their own errors this way) | fails; a probe that prints `FAILED` did not finish measuring |
| A PDF from an earlier run inspected after an unrelated suite | inspects only PDFs written during this run |
| A branch changelog that only went red after the merge | the Changelog guard also runs on pull requests into integration/develop/main |

## Production is the default

A suite runs on a **production** bundle unless its header says otherwise. That is the build the
public site serves, the only one where advanced-compilation bugs (renamed names breaking interop)
and the strict Content Security Policy are real. A pass anywhere else says nothing about either.

Three header lines change how a suite is treated:

- `// Needs: dev bundle` — it reads the app's internals (`cljs.core`, `re_frame.db`,
  `window.orcpub`, or `test/browser/lib/orcbrew-import.js`'s `importPack`, which does). A
  production bundle compiles those names away, so these run on a development bundle with the
  CSP off, and only they do. They are inside-the-app checks, not proof the site works.
  **`test/e2e/*.js` scripts mostly carry no header** (2026-10-17: `planned-picks.js`,
  `hidden-pick-flows.js`, `relink-question.js`, `upgrade.js` and others read `window.cljs`). Run
  through `run.sh` they get a production bundle and fail at the first internal read
  (`reading 'get_in'`). Run them as their own header says: `lein fig:build`, the seeded server with
  `CSP_POLICY=none`, then `node test/e2e/<script>.js`; or add the header line.
- `// Needs: busy server` — it needs the export queue small enough to fill; the server starts
  with the `busy-export` profile (`export_busy_retry`).
- `// Kind: probe` — it measures and prints. The runner judges it by exit code only and reports
  `PROBE`, never `PASS`.
- `// Kind: on demand` (on `feature/portrait-builder`, PR #64, 2026-10-16) — a long walkthrough,
  judged like a test when run by name; `run-all.sh` leaves it out and lists it as "on demand, not
  run". The one so far is `test/browser/soak_e2e.js`: logged-out characters saved through the
  login prompt, every homebrew builder and a character using all of it, an import, the logged-in
  round (delete, New, open an old one, New), a shared computer, two tabs, things going wrong, and
  offline use; about 16 minutes, UI only on the production bundle. Run it before a release or after
  changing how characters, drafts or homebrew are saved:
  `./scripts/e2e/run.sh test/browser/soak_e2e.js`. 99 checks with the offline part; all pass on #64
  (2026-10-16). It found two bugs that are live on `integration`: the next account on a shared
  browser opened the last account's unsaved character, and a sheet edit made offline was never
  saved. Both fixed on #64 (`523e799cc`).
- `// Needs: pack argument` — it imports the `.orcbrew` named by its first argument. With none,
  `run.sh` passes `test/fixtures/test-pak.orcbrew` and the result line says `(fixture pack)`.
  Pass a real pack after the suite name: `run.sh test/browser/x_e2e.js path/to/pack.orcbrew`.
- `// Needs: fresh server` — `run-all.sh` gives it a server of its own instead of the shared one.
  Nothing uses it yet; it is for suites that create accounts or need a clean database
  (`registrations-per-host-hourly` accumulates on a shared server).
- `// Overlays: NOT suppressed` — it tests the cookie banner or What's New itself. Every other
  suite starts with both stamped as seen, through `test/browser/lib/suppress-overlays-preload.js`
  injected via `NODE_OPTIONS` (the release id is read from `src/cljc/orcpub/whats_new.cljc` into
  `PROBE_WHATS_NEW_RELEASE`). The What's New backdrop covering the Export button is what broke
  `export_busy_retry`. Never stamp `whats-new-seen` with a literal id in a suite: init scripts run
  in order, so a suite's old id overwrites the runner's and the panel returns with the next
  release. `orcbrew-import.js` reads the same variable.

  **Policy (owner, 2026-10-07): overlays are on only for a suite that tests them, or one that
  depends on or interacts with them.** Today that is `whats_new_e2e.js` (the release panel) and
  `cookie_notice_e2e.js` (the cookie notice). The header is the switch for `run.sh`; the old
  probe runner keeps its own `suppress: false` list in `scripts/test/run-browser-probes.js`, and
  the two must name the same suites. They had drifted: `boot_rescue` and `builder_card_export`
  were exempt in the probe runner only, with no recorded reason, and both pass with overlays
  hidden (17/17, 13/13), so the exemption was dropped.

  `cookie_notice_e2e.js` found a real bug on its first run: `cookies.js` wrote
  `expires=...path=/` with no `;`, so the consent cookie took the path of the page it was
  dismissed on (`/pages/dnd/5e` from the builder) and the notice came back everywhere else.
  Chrome still parsed the expiry. It also caps cookie lifetimes at 400 days, so the notice's
  "5 years" is about 13 months in practice.

`importPack` (`test/browser/lib/orcbrew-import.js`) drives the visible import flow and works on a
production bundle; using it is NOT a reason to tag a suite dev-only. Six suites were tagged for it;
PR #43 moved five to production. The sixth, `homebrew_render_split`, and `freeze_cpu_profile` stay
dev-only for a different reason: they split a CPU profile by function NAME, and a production bundle
renames functions, so the probe would exit 0 with every bucket empty. A probe passing on production
proves only that it ran; read what it measures before moving it.

As of 2026-10-03 (PR #43): 39 suites, 22 need a dev bundle, 18 are probes, **17 run on production**.

`run.sh --describe <suite>` prints `<bundle> <profiles> <own-server yes|no> <kind>`. It is the only
parser of these headers; `run-all.sh` asks it rather than grepping on its own.

## Reading a result

Every run ends with one line:

    E2E RESULT <suite> <PASS|FAIL|PROBE> checks=<n> failed=<n> bundle=<prod|dev> [reason]

`run-all.sh` keeps the two bundles apart in its summary ("production: 12 passed…", "development
only: …"), so an inside-the-app pass cannot be mistaken for the site working. A suite with no
result line counts as `FAIL`.

`run.sh`'s `checks=` on a FAIL run counts passing checks only; compare the PASS/FAIL line lists, not
the totals, before suspecting skipped checks.

Landed on integration 2026-10-03 as PR #42 (`a3f23939`); shared servers and the header fixes in PR #43; parallel tests and opt-in probes in PR #44; build during server boot in PR #45. The standing checkout for integration
runs is the `orcpub-int` worktree, detached at `origin/integration`; builds there are incremental.

## Servers, parallel tests, and what a run costs

`scripts/e2e/server.sh start [profiles] | stop` owns the server: in-memory Datomic, seeded user, a
pidfile per port, and the whole process group killed on stop (lein forks a JVM that otherwise keeps
the port). It refuses to start when something already answers on the port, so a stale server can
never be tested by mistake. `stop` signals the recorded group only while it still runs `e2e-boot`,
so a pidfile left by a killed run cannot hit a reused group id.

`run.sh` alone starts and stops its own. `run-all.sh [--prod] [--dev] [--probes] [--jobs N] [filter]`:

- One server per bundle batch (`CSP_POLICY=none` for dev), suites run with `E2E_SHARED_SERVER=1`.
  A suite on another profile (`busy-export`) or tagged `fresh server` gets its own.
- **The bundle builds while the shared server boots** (`run.sh --build-only <suite>`), then
  every test of the batch runs `--jobs` at a time (default 3; the machine has 7GB and each job is
  a Chromium beside the server JVM), all with `E2E_SKIP_BUILD` so none rebuilds. Each suite gets
  its own `E2E_OUT`, because `run.sh` inspects every PDF newer than its start in that folder.
- **Probes are opt-in (`--probes`)**, run one at a time once their batch's tests finish: they judge
  nothing, took 8 of 21 minutes, and a probe sharing the CPU measures its neighbours. `--jobs`
  below 1 is refused.
- **Own-server suites (busy-export) run after their batch, on :8890.** A second port cannot work:
  `views.cljs` `download-form` posts the PDF to `http://localhost:8890/character.pdf` whenever the
  page is on localhost (so figwheel's dev page reaches the backend), and the strict CSP blocks that
  cross-origin post from :8891, so no tab opens. Also, `system.clj` `dev-service-map-overrides`
  hard-codes `::http/port 8890`, so `PORT`/`E2E_PORT` is ignored in dev mode; 26 suites hard-code
  :8890 too. Tried and backed out in PR #45.
- **The batch whose bundle is on disk goes first** (production and development share one output
  folder), so a run rebuilds once. The summary prints peak memory in use.

Measured 2026-10-04 (PR #45): 21 tests in **5.4 min**, peak memory 5.6 of 7.6 GB (PR #44: 8.5 min;
PR #43: 21 min with probes, serial). Wall-clock includes machine sleep: a run that reads hours
while every suite passed inside its 20-minute limit was suspended, not hung.

Running 3 at a time surfaced no shared-state collisions across two full runs. If a test ever
fails only in parallel, give it `// Needs: fresh server` rather than lowering `--jobs` for all.

A suite that runs past `E2E_SUITE_TIMEOUT` (default 1200 s) is killed and reported `FAIL`.

**Another worktree's server on 8890 (2026-11-09).** `server.sh` refuses to start when something
already answers on the port. Run with `E2E_PORT=8897 E2E_MAIL_PORT=2537 ./scripts/e2e/run.sh ...`;
`run.sh` hands the suite its address as `E2E_BASE`. A suite must read `E2E_BASE` first: five
`test/browser` suites read only `ORCPUB_BASE` and fell back to `localhost:8890`, so they silently
tested the other worktree's server (fixed on `fix/pdf-export`). Write new suites as
`process.env.E2E_BASE || ... || 'http://localhost:8890'`.

## Local servers and environment traps

- **Running `origin/integration` locally.** Do not switch the main checkout. Make a detached
  worktree: `git worktree add --detach <path> origin/integration`. Git-ignored files are missing from
  a fresh worktree: symlink `.env` and `lib/com/datomic/datomic-pro` (the Datomic Pro version that
  `DATOMIC_VERSION` and `project.clj` name) from the main checkout. Start the transactor with
  `scripts/start.sh datomic` (port 4334). `scripts/dev-setup.sh --no-start` initialises the schema
  and creates the test user (`test` / `test@test.com` / `testpass`, recorded in `.test-users`).
  Ports: server 8890, Figwheel 3449, transactor 4334; check `ss -ltnp` first. Read `SETUP.md` with
  `git show origin/agents/develop:SETUP.md`.
- **Showing the owner a local server.** A server the owner views from Windows must bind `0.0.0.0`:
  `ORCPUB_HTTP_HOST=0.0.0.0 scripts/e2e/server.sh start init-db` on 8890, or
  `lein with-profile +e2e,+wsl run`. `server.sh` and plain `lein e2e-server` bind 127.0.0.1, which
  Windows cannot reach. Give both `http://<hostname -I>:8890` and `localhost:8890`, and say which
  worktree runs it. If another worktree holds 8890, use `E2E_PORT=8897 E2E_MAIL_PORT=2537 run.sh`;
  suites must read `E2E_BASE`.
- **"Cannot find module playwright"** from `node test/e2e/cljs-harness.js` means the worktree has
  no root `node_modules`: run `scripts/agent-setup.sh`, which links it to the shared install
  ([worktree-tools.md](worktree-tools.md)). This is the environment, not a test failure.
- **My Content** is `/dnd/5e/my-content` (no `/pages/`), and its sections start collapsed.
- **Two playwright copies, one patched** (found 2026-11-30 on the DMV pre-merge). Suites load
  playwright either by path (`scripts/e2e/node_modules/playwright`) or with a bare `require`. A
  worktree whose root `node_modules` is a symlink to another checkout's gives the bare `require` a
  second copy, and the overlay preload patched only one, so What's New stayed open and blocked
  clicks (`inventory_kits_sheet`, `builder_card_export`). The preload now patches every copy it
  finds (`f990b24af`, on its way to `integration` with `fix/item-stable-identity`). A What's New
  backdrop in a failure's call log means suppression missed: check which copy the suite loaded.

- **More git-ignored files a fresh worktree misses:** `profiles.clj` (the licensed portrait art path),
  `deploy/homebrew/*.orcbrew` paks and `.test-users`. Symlink them from the main checkout (copy `.env`).

## Known failures

None as of 2026-10-04. `chunked_parse_spike` was archived to `test/browser/spikes/` (`b72e4c3e`):
it was a one-off measurement, not a test, and its scratch pack no longer exists.

## Two failures that were the tests, not the app (fixed 2026-10-03, PR #43)

- `export_busy_retry` failed about 4 runs in 10. The server's limit was fine: 8 simultaneous
  exports got 1 PDF and 7 busy pages. But the slot queue is a FAIR semaphore, and with the busy
  profile's 250ms wait an export arriving under load reached the front and got its PDF 5 times in
  12. A heavier load made it worse (fewer requests queued ahead). The `busy-export` profile now
  waits 1ms (12 of 12 busy), and the suite stops with one reason if it is not busy, rather than six
  failures and a vacuous "delivered" pass. The profile is test-only; production waits 30s.
- `starting_equipment_browser` read `:browser-test-class`, but save mints a source-tagged key
  (`:browser-test-class-brttse`, D10b, `address-for` in events.cljs) and writes it back onto the
  builder item. The test now reads that key. The class and its weapons had always saved.

Lesson: before calling a failure an app bug or a flake, measure it directly (the burst and
12-trial scripts took minutes) and dump the state the check reads.

## Fresh-server suites run beside each other (2026-10-05, PR #51)

A full run had grown from 5.5 to 15 minutes. 5.5 of the 15 were a serial tail: three suites that
need a fresh server of their own (auth-flows, share-from-character-list,
share-link-carries-homebrew, the share pair isolated on 2026-10-04 in `78bfa404`) ran one by one
on :8890 after everything else. Only suites that export PDFs need :8890 (the app's PDF form posts
there on localhost); the rest now take a port each (8891+, mail 2526+) and run `--own-jobs` at a
time once the shared server has stopped.

Measured: three at once took 10 min 31 s but peaked at 6993 of 7759 MB (the batch peaks near
6700), since each brings a server JVM as well as a Chromium; two at once took 11 min 42 s at
6133 MB, and 10 min 33 s at 6248 MB once the fixed pauses were gone. Default 2.

The fixed pauses: auth-flows had 28 sleeps (about 71 s), now waits on the outcome the page shows.
Waiting on the request instead failed twice over: two animation frames after a response did not
mean the page had drawn it, and the password-reset form submits by GET, which a non-GET match
skipped, so those steps sat out their full timeout. share-link-carries settles each opened link on
the banner or the failure notice, whichever shows first. The duplicate-registration check had
matched `/taken|already/`, which "Already have an account?" satisfies before JOIN is pressed; it
now needs the server's two messages.

Interrupting: fresh servers are started with `setsid`, outside a signal to the run, and only their
own `run.sh` exit trap stops them. `run-all.sh`'s cleanup signals each of its jobs and their
descendants, deepest first, and waits while those traps run; it never stops servers by port, which
would hit a server someone else started nearby. Verified by killing a run mid-suite: it exited in 2
seconds and its server on 8891 was gone.

## Probes kept for reuse (`scripts/research/e2e-probes/`)

One-off browser probes that answered a question and can answer it again. They are not suites: no
pass or fail, they print counts and save screenshots. Copy one into a code branch's `scripts/e2e/`
(they use its helpers and `test/fixtures`) and point `E2E_BASE` at a running dev server.

- `probe-homebrew-dups.js`: seeds a library that needs cleanup, then counts every entry (stored,
  in the app, on My Content) after load, reloads, Edit and back, and Edit, Save and back. Found no
  duplication (2026-11-10, `fix/pdf-export`); it did find the builder's shared React key.
- `probe-reimport.js`: re-imports the same pack and counts whether it updates in place or adds
  renamed copies. It updates in place; renamed copies come from Copy/Move or a rename choice.
- `probe-portrait-ui.js`, `probe-portrait-mode.js`: the character picture editor (Randomize, Keep
  colours, the Build a portrait | Use an image from the web switch), screenshots in both themes
  and a contrast check of the drawer's text.

## Still open

- Rewrite the suites that read internals to check what a visitor sees, wherever possible, so more
  of them prove the production build. Counting calls (`spell_help_laziness`) cannot move.

Related: [account-flows.md](account-flows.md) (the stale-artifact asymmetry),
[e2e-logged-in-sessions.md](e2e-logged-in-sessions.md), [agent-hooks.md](agent-hooks.md).

## Notes folded from the PDF export and player-UI work (2026-11)

- `run.sh` finds `scripts/e2e/` suites by bare name, but `test/browser/` suites need their path
  (`run.sh test/browser/portrait_tab_e2e.js`), or it stops with "no such suite".
- **"The local site is slow" (2026-11-18):** check what serves 8890 before blaming code: `ps` for `fig:watch` vs `lein run`, and `curl -s localhost:8890/js/compiled/orcpub.js | wc -c`. About 1 KB means a development build loading about 380 files, slow on a cold load with late styles. Also check `vmstat` swap: the 7 GB laptop swaps with two JVMs plus Datomic.
- Probe trap: `lein e2e-server` doesn't seed users (401 on the seeded login). Use `scripts/e2e/server.sh start` with E2E_PORT=8893 CSP_POLICY=none. Builder Save selector still unknown (neither `[title="Save"]` nor `.header-tab` "Save").
