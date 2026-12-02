# Release and deployment traps

What looked right in the release, Docker and DMV work and was not. Written so the next agent skips
the same failures. Moved from the release chat's expertise file on 2026-11-01.


- **Swarm Datomic.** Editing the transactor template was baked into the image; plain `--swarm` never
  switched the host; `ALT_HOST=127.0.0.1` from `.env` broke it; `getent hosts datomic` is empty until
  the service is healthy, so an unresolvable name must count as Swarm. Host and alt-host are now
  start-time settings (`TRANSACTOR_HOST`, `ALT_HOST`).
- **Bash under `set -euo pipefail`:** `getent` and `read` exit non-zero inside `$(...)`; `producer |
  grep -q` hits SIGPIPE and reads as false. `! cmd` under `bash -e` does not fail a CI step.
- **Turkish locale, twice.** CI showed only the first failure; the rest hid behind it. Sweep every
  `str/lower-case` and `upper-case` in touched files in one pass, then run the full suite under
  `JAVA_TOOL_OPTIONS="-Duser.language=tr -Duser.country=TR"`.
- **A unit test that passes on old code.** A fetch inside a `go` block runs after a synchronous check,
  and `http-safe/get` is not `cljs-http.client/get`. Stub the right function, keep it across a timeout,
  and filter by URL. Break the code to prove it.
- **`REVIEWED_IMAGES=record lein test` truncates at 50 entries** and writes an invalid EDN file ending
  `...}`. Cause: `dev/user.clj` sets `*print-length*` to 50 for every lein run, and the record path
  pprinted unbound. Fixed on `fix/long-rest-wrapup` (#94, `45499f38b`): both record paths bind it to
  nil. Record still rewrites the file's layout, so for one or two new images hand-insert the entries.
- **My quick parsers lied three times** on that file. Use the real reader. For `~/.m2` jars, `sort -V`:
  plain `tail -1` picked ancient Clojure.
- **Worktree slips, twice.** `orcpub-pdf` holds a different branch, and I merged into it. Later a
  failed `git worktree add` left a `cd X && ...;` chain running in the main checkout, where the #70
  agent worked. Use `cd X || exit 1`, print the branch, and find a branch's folder with
  `git worktree list | grep -F '[branch]'`. Never guess a folder from its name.
- **Subagent conflict resolution needs reviewing.** One flipped DMV's "empty value disables Matomo"
  and took a robots.txt that would de-index the live site, while reporting success. Read what it
  changed against live behaviour, not just its test counts.
- **Hiccup 2 escapes raw strings**, so `h/raw` matters when merging `index.clj`.
- `gh pr edit --add-label` fails on a Projects (classic) error: use the REST labels call.
  `gh pr checks` has no `--json`. A PR's head can lag a push by seconds.

- `gh pr edit` also leaves the body unchanged on this fork. Use
  `gh api -X PATCH repos/codeGlaze/orcpub/pulls/N -F body=@file`, then grep the body. Wait on CI with
  `gh api repos/codeGlaze/orcpub/commits/<sha>/check-runs`. A merge via
  `gh api -X PUT .../pulls/N/merge -f merge_method=merge` works; a `sha` guard needs all 40 characters.

## DMV merges and release mechanics

The DMV deployment is the owner's branded downstream. Its address, access and pre-merge history live
in the private DMV repository (`dmv-premerge.md` points there); only the process facts are here.

- **"Our remote branch" with branding means the DMV Gitea**, base `dmv`. The pattern is a pre-merged
  PR from `premerge/integration-to-dmv`. Update that branch; do not make a new one.
- **Nothing on that branch reaches GitHub**: it carries DMV branding and private portrait art. Agents push with plain
  `git push gitea <branch>`; git reads the token itself. Never read, print or pass the token.
- **DMV's `fork/` files are real implementations; `integration` has stubs and new hooks.** Merge by
  taking integration's structure and new functions with DMV's values re-applied. Branding, wording
  and defaults: DMV wins. Logic, validation, accessibility: integration wins. `orcpub.env/value`
  treats blank as unset, which is wrong for DMV's integrations, where empty means off.
- **DMV has no robots.txt on purpose**: it wants search engines. `integration` disallows nearly all.
- **DMV's tests differ from the public site's:** its home page has 21 buttons, not 14 (the DMV copy
  of #81's test checks labels only), and its art carries the licensed pack's mark (`daf000c62`
  makes the art tests expect it on a branch with the private-art marker).
- **Git to the DMV Gitea can be blocked by Cloudflare** (a 403 "Sorry, you have been blocked" page; SSH
  is off). Ask the owner to unblock; it is not Gitea. After a push, Gitea briefly reports a PR as
  not mergeable while it recalculates.
- **The art overlay (`profiles.clj`) breaks the art tests** in any folder that has it: 12 false
  failures. Keep it in the checkout the owner browses from, never in a branch folder that runs the checks.
- **Deployment is dead simple for beginners and easy for an experienced admin:** pick defaults per
  setup and keep them overridable.
- **A check that is red by design sends failure emails** and teaches people to ignore CI. Hence the
  `ready to merge` label on the changelog check.
- **Label PRs that leave Docker untouched `heavy-docker: later`** (#79-style). `scripts/start.sh`
  trips the heavy path list but is only the local launcher; containers use `deploy/start.sh`.
- **For UI, trial it on the owner's server before committing:** he tunes by eye.
- **Test order:** `portrait_render_test` writes strand images `portrait_pack_test` assumes absent.
  Reported 2026-11, not fixed; it did not recur in a later full run, so it may be flaky (report, do not retry).
- **DMV login rate-limiting:** DMV's own `security.clj` broke it in production
  (`dmv-production-changes.md`). Not checked whether the premerge branch still carries it.
- **Three painted site images** on the DMV branch: owner to confirm they are licensed.
- **The pre-merge runs `scripts/lint-ratchet.py` by hand** (no CI there), 2026-11-25: the first run found
  DMV-only warnings (`fork/integrations.cljs` shadowed `short`, `routes_test` used `orcpub.fork.branding`
  without a require), fixed on the pre-merge, whose baseline is DMV's own. The branch-shape "a push over
  100 files is refused" heads-up measures against origin/integration and was already over before; the
  push only warns.
- **Docker releases come only from upstream `develop`, not the owner's fork.** Tags should not go on
  every little push.
- **Before the upstream release PR:** check GitHub's code-scanning alerts, which show only on `develop`.
- A user-facing feature also needs a What's New item (`src/cljc/orcpub/whats_new.cljc`), not only a
  changelog line: #85 merged without one and needed follow-up #86. Check both before asking to merge.
- `lein lint` takes no file arguments (prints usage); run it whole.
- A python heredoc holding shell text tripped the rm safety check (could not parse); write the script
  to the scratchpad and run it instead.
- CodeRabbit full reviews re-flag the whole PR (round three: 11 on backup hardening), so budget a fix
  round after every full review.
- Plain `gh pr view N` in the main checkout resolves against upstream Orcpub/orcpub, where #89 is
  feature/subclass-print. Always pass `-R codeGlaze/orcpub`. Owner correction: every reply says where
  I'm working (repo, branch, folder) and what is or isn't being pushed, reviewed or built, on GitHub
  and gitea separately.
- A job failing at "Install Leiningen" with "Could not find artifact" for published libraries
  (tools.reader 1.5.2) means a Maven Central or Clojars outage, not our code. A sibling job passing
  with the same deps confirms it. Ask the owner before rerunning (the flaky rule).
- Bash shell tests that source backup-lib.sh must not name their temp folder `t`. bk_restore has
  `local t` (the restore point), and dynamic scoping makes mocked functions see it. Use `tmp`. A
  background wait that uses `bc` fails silently here (not installed): use bash arithmetic. `pkill -f
  <pattern>` kills the calling shell when the pattern is in its own command line. After posting a
  thread reply, check every hash in it against `git log` (I posted a made-up one once).
- Fix an unpushed commit with a new corrective commit, never `--amend` (owner correction). Amending
  gained nothing, and it made the auto-mode check block that push and the next one. A CodeRabbit "Full
  review triggered" reply is not the review: wait for a review newer than the request.
- The changelog fold drops the branch's summary paragraph, so check after folding that every user-visible
  outcome has its own line.
- A grep pattern that starts with `-` (like `'->|rejected'`) is read as an option and the piped
  command's output is lost; use `grep -E -e '...'`. After any piped push, confirm with `git status -sb`
  against the remote.

## Open and unchecked

- **Never confirmed built:** the on-demand logged-out e2e path (build a character and homebrew logged
  out, save, log in, repeat logged in with several tabs; asked 2026-10-16). Check `test/browser`.
- **Ideas to check against `docs/TODO.md`:** per-section on/off toggles on artist pages; Markdown
  support impact; a light in-browser EDN editor and linter, "only if light"; the Copilot review rule,
  patch every verified problem even outside the PR's own commits.

## Notes folded from the PDF export and player-UI work (2026-11)

- **Patron lists are "fixed but not on the dev site yet",** not a PR diff. The dev site runs
  codeglaze/orcpub `develop` (BRANCH.md); list merges in `origin/develop..origin/integration` plus
  open PRs, in player words, fixes only, and a short "known, not fixed" tail.
- **`gh pr edit` fails on this fork** (GraphQL "Projects (classic) is being deprecated" error) and silently leaves the body unchanged: update PR text with `gh api -X PATCH repos/codeGlaze/orcpub/pulls/N -F body=@file`, then grep the body to confirm.
- **CodeRabbit rate limit (2026-11-13):** a `@coderabbitai full review` sent while the shared allowance is spent gets an "Action not completed / Review rate limited ... next included review in N minutes" reply and never runs; a wait loop on reviews by commit then times out silently. Check the PR's last CodeRabbit comment for "rate limited" before waiting, and re-request after the stated time. Two review rounds on #84 in one afternoon (13 + 9 comments) used it up.
- (2026-11-24) Fold trap: scripts/fold-branch-changelog.sh appends at the END of each heading; move lines into area groups (order in branch-changelog.template.md). A rank-based "insert after last lower area" mis-places them when a block's tail is unsorted: insert after the last line of the SAME area instead.
- (2026-11-25) Release flow that worked: fold the changelog, push, add the label via REST (`gh pr edit --add-label` fails on the Projects-classic GraphQL deprecation: use `gh api -X POST repos/.../issues/N/labels -f 'labels[]=ready to merge'`), wait once on check-runs, merge via `gh api -X PUT .../pulls/N/merge -f merge_method=merge -f sha=<full sha>`. Release PR #98 (integration into develop) is modelled on #95's body: What's in it / Security / Deploying / Checked. The page-load test runs in CI on every PR since #94, so no separate bundle run is needed before a release PR.
- (2026-11-27) owner "wtf why are you planning multiple PRs?": a reviewer's "smaller first PR" does not override the one-branch-one-PR rule; a multi-part feature is one PR on its open branch, one commit per piece, never a PR sequence in the plan.
- (2026-11-27) fold trap: fold-branch-changelog.sh keeps the branch file's wrapped lines; CHANGELOG.md entries are one line each. Unwrap only inside the release section (a file-wide regex rewrapped the 2026 modernization history too).
- (2026-11-27) gh run from a worktree with an upstream remote resolves PR numbers against Orcpub/orcpub; always pass -R codeGlaze/orcpub (PR #99 showed up as an unrelated merged upstream PR).
