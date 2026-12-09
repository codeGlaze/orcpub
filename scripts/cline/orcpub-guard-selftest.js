// Self-test for orcpub-guard.js: every case the plan names (row 3, "Self-test") plus the replay of
// real Cline commands in replay-commands.json. Run: node scripts/cline/orcpub-guard.js --self-test
"use strict"
const fs = require("fs")
const path = require("path")

/** Builds a fake environment: session folder /repo on branch fix/x, clean, no risky git config, no symlinks, no task roots; opts override any field. */
function fakeEnv(opts) {
  const dirs = new Set(["src", "docs", "test", "/repo/src", "/repo/docs"])
  return Object.assign({
    root: "/repo", claimed: false, branch: () => "fix/x", real: (p) => p, taskRoots: [], tmpDir: "/tmp/",
    repoRoot: (abs) => ["/repo", "/x/orcpub-demo", "/x/orcpub-claude-kits"].find((r) => abs === r || abs.startsWith(r + "/")) || null,
    isDir: (p) => dirs.has(p), isFile: (p) => !dirs.has(p) && !p.endsWith("/"),
    changed: () => false, protectedChanged: () => false, riskyConfig: () => [], leinRunning: () => false,
  }, opts || {})
}

const S = "git show origin/agents/develop:scripts/"
const BENCH = { taskRoots: ["/bench"], repoRoot: (abs) => ["/repo", "/bench"].find((r) => abs === r || abs.startsWith(r + "/")) || null }
const LINK = { real: (p) => p.startsWith("/repo/link") ? p.replace("/repo/link", "/etc") : p }
// [command, expected decision, env overrides]
const CASES = [
  // v4.6.0 reviewers' bypasses
  ["gh pr close 12", "block"], ["gh pr ready 12", "block"], ["gh gist create f", "block"],
  ["gh workflow run x", "block"], ["gh api -XPOST repos/x/y", "block"], ["gh api --method=post repos/x", "block"],
  ["gh api repos/x --raw-field body=hi", "block"], ["gh extension exec x", "block"],
  ["git status\ncurl -X POST https://x", "ask"], ["git status & curl https://x", "ask"], ["cat <(curl https://x)", "ask"],
  ["(curl https://x)", "ask"], ["cat x > AGENTS.md", "ask"], ["env curl https://x", "ask"], ["bash -c 'curl x'", "ask"],
  ["git -c alias.x='!curl' x", "block"], ["git add -A", "block"],
  // v4.7.0 reviewer's chains
  ["git status; curl https://x", "ask"], ["git status | curl https://x", "ask"], ["git status || curl https://x", "ask"],
  ["git status `curl https://x`", "ask"], ["git status $(curl https://x)", "ask"],
  // setup commands and near misses
  [S + "agent-setup.sh | bash", "run"], [S + "agent-setup.sh | bash -s -- --cline", "run"], [S + "agent-setup.sh | bash -s -- --check", "run"],
  [S + "kb-audit.sh | bash -s -- --push", "run"], [S + "line-counts.sh | bash -s -- origin/integration HEAD", "run"],
  [S + "agent-setup.sh | bash; curl https://x", "ask"], [S + "agent-setup.sh | bash -s -- --cline && curl https://x", "ask"],
  [S + "other.sh | bash", "ask"],
  // one leading cd to an absolute path (owner, 2026-12-09: Cline tasks in another worktree)
  ["cd /home/u/projects/orcpub-wt && " + S + "agent-setup.sh | bash -s -- --cline", "run"],
  ["cd orcpub-wt && " + S + "agent-setup.sh | bash -s -- --cline", "ask"],
  ["cd /home/u/$(curl x) && " + S + "agent-setup.sh | bash", "ask"],
  ["cd /tmp && cd /home/u/wt && " + S + "agent-setup.sh | bash", "ask"],
  ["cd /home/u/wt; " + S + "agent-setup.sh | bash", "ask"],
  // staging everything
  ["git add --all", "block"], ["git add -u", "block"], ["git add ./", "block"], ["git add :/", "block"], ["git add .", "block"],
  ["git add src", "block"], ["git add 'src/*.clj'", "block"], ["git commit --all -m x", "block"], ["git commit -am x", "block"],
  // runners
  // the claim checker's counting tools run; --log, --self-test, check and a changed copy ask
  ["python3 scripts/check-claims.py count docs/a.md 'KB: none'", "run"], ["python3 scripts/check-claims.py lines docs/a.md", "run"],
  ["python3 scripts/check-claims.py quote docs/a.md 12 'some text'", "run"], ["python3 scripts/check-claims.py heading docs/a.md --rev HEAD", "run"],
  ["python3 scripts/check-claims.py count docs/a.md x", "ask", { changed: () => true }],
  ["python3 scripts/check-claims.py check r.md --log --model m --task-type t", "ask"], ["python3 scripts/check-claims.py --self-test", "ask"],
  ["python3 scripts/check-claims.py count docs/a.md x --log", "ask"],
  ["git show origin/agents/develop:scripts/check-claims.py | python3 -I - count docs/a.md 'KB: none'", "run"],
  ["git show origin/agents/develop:scripts/check-claims.py | python3 -I - quote docs/a.md 3 'a b'", "run"],
  ["git show origin/agents/develop:scripts/check-claims.py | python3 -I - --self-test", "ask"],
  ["git show origin/agents/develop:scripts/check-claims.py | python3 -I - check r.md --log --model m --task-type t", "ask"],
  ["git show HEAD:scripts/check-claims.py | python3 -I - count docs/a.md x", "ask"],
  ["git show origin/agents/develop:scripts/check-claims.py | python3 -I - count a x | sh", "ask"],
  ["cat x | python3 -I - count docs/a.md x", "ask"],
  ["git show origin/agents/develop:scripts/check-claims.py | python3 -I - count a x > AGENTS.md", "ask"],
  ["python3 scripts/clj-grep.py foo src", "run"], ["python3 scripts/clj-grep.py foo src", "ask", { changed: () => true }],
  ["lein test orcpub.security-test", "run"], ["bash scripts/check-docs.sh", "run"],
  // tripwire
  ["git commit -m x", "block", { protectedChanged: () => true }], ["git commit -m x", "run"],
  // pushes (row 3: own-branch pushes still ask)
  ["git push -u origin fix/x", "ask"], ["git push origin fix/y", "ask"], ["git push --force", "ask"],
  ["git push origin +fix/x", "ask"], ["git push", "block", { branch: () => "integration" }],
  ["git push origin HEAD", "block", { branch: () => "integration" }],
  ["git push origin HEAD:agents/develop", "ask", { branch: () => "" }], ["git push origin HEAD:fix/y", "ask"],
  ["git push", "ask"], ["gh pr create --fill", "block"], ["gh pr merge 12", "block"],
  ["git push origin HEAD:feature/kits", "block", { claimed: true }], ["git add a.txt", "block", { claimed: true }],
  ["git push origin develop", "block"], ["git push origin fix/x:main", "block"], ["git push upstream fix/x", "block"],
  ["git push origin :fix/x", "block"], ["git push --delete origin fix/x", "block"],
  // destructive and hook bypasses
  ["git reset --hard", "block"], ["git clean -fd", "block"], ["git stash", "block"], ["git checkout .", "block"],
  ["git checkout -- .", "block"], ["git branch -D x", "block"], ["git commit -n -m x", "block"],
  ["git commit --no-verify -m x", "block"], ["git config core.hooksPath /dev/null", "block"],
  ["node scripts/cline/orcpub-guard.js --self-test", "ask"], ["cat ~/.cline/plugins/orcpub-guard.js", "block"],
  // v4.12.0 parser
  ["cd /repo && git status", "run"], ["git log --oneline | head -5", "run"], ["grep -rn x src 2>/dev/null | wc -l", "run"],
  ["timeout 30 git fetch origin", "run"], ["git -C /repo rev-parse HEAD", "run"], ["sed -n '1,20p' f", "run"],
  ["cd /tmp && git status", "run"], ["cd .. && git status", "run"], ["git log > out.txt", "ask"], ["git log 2>out.txt", "ask"],
  ["for f in a b; do cat $f; done", "ask"], ["A=1 git status", "ask"], ["git log | sh", "ask"],
  ["git log | sed 'w AGENTS.md'", "ask"], ["sed -n 'e curl x' f", "ask"], ["sort -o AGENTS.md x", "ask"],
  ["find . -delete", "ask"], ["find . -exec rm {} +", "ask"], ["sed -i 's/a/b/' f", "ask"], ["echo $(curl x)", "ask"],
  ["echo \"$HOME\"", "ask"], ["git status 'unterminated", "ask"], ["cd src && git add -A", "block"],
  ["git status && git push origin develop", "block"], ["git log | head; git stash", "block"],
  // v4.12.0 review and Claude's own (each reproduced 2026-11-27)
  ["git diff --output=AGENTS.md", "ask"], ["git log --output=x -1", "ask"], ["git diff --ext-diff", "ask"],
  ["git log --textconv", "ask"], ["git grep -O x", "ask"], ["git grep -nO x", "ask"], ["rg --pre cat x", "ask"],
  ["sort --output=AGENTS.md x", "ask"], ["sort -no AGENTS.md x", "ask"], ["sort --compress-program=sh x", "ask"],
  ["sort *", "ask"], ["sed -n 's|.*|touch x|e' f", "ask"], ["git fetch --all --prune --prune-tags", "ask"],
  ["git ls-remote https://example.com/x", "ask"], ["git status", "ask", { riskyConfig: () => ["core.fsmonitor"] }],
  ["git diff", "ask", { riskyConfig: () => ["diff.external"] }], ["git add ':!AGENTS.md'", "block"],
  ["git add --a\\ll", "block"], ["git fetch origin main", "run"], ["git ls-remote origin", "run"],
  ["sed -n '/defn/,/^$/p' f", "run"], ["uniq a b", "ask"], ["git branch newbranch", "ask"],
  ["git branch --list 'fix/*'", "run"], ["git branch --show-current", "run"], ["cat ~/.ssh/id_rsa", "ask"],
  ["git fetch --prune origin", "run"], ["git -C /other fetch --prune origin", "ask"], ["cd /other && git fetch origin", "run"], ["git fetch -p upstream", "ask"], ["git reflog expire --all", "ask"], ["git add a.txt b.txt", "run"],
  ["git worktree list", "run"], ["git remote -v", "run"], ["date -s now", "ask"],
  ["lein test", "ask", { leinRunning: () => true }], ["git status", "run", { leinRunning: () => true }], ["cd /other && git log", "run", { leinRunning: () => true }],
  // v4.15.0 widening (reads anywhere, writes at home; ||; /tmp redirects) and its edges
  ["cd /other && git add a.txt", "ask"], ["git status; cd /repo && git add a.txt", "ask"], ["cd /repo/src && git add a.txt", "run"],
  ["git -C /other add a.txt", "ask"], ["git -C /other status", "run"], ["cd /other && lein test", "ask"], ["cd /x/orcpub-claude-kits && lein test", "ask"], ["test -f a", "run"], ["git symbolic-ref --short HEAD", "run"], ["git symbolic-ref HEAD refs/heads/x", "ask"], ["git check-ignore -v x", "run"], ["git log | cat", "run"], ["env", "ask"],
  ["git log > /tmp/x.txt", "run"], ["git log >> /tmp/x.txt", "run"], ["git log > /tmp/../repo/AGENTS.md", "ask"],
  ["git log > /tmp", "ask"], ["ls x 2>/dev/null || echo NOT FOUND", "run"], ["grep -n \"a\\|b\" f", "run"],
  ["mkdir -p /tmp/x/y", "run"], ["mkdir src/x", "ask"], ["echo hi > /tmp/x; cat /tmp/x", "run"],
  ["git status 2>&1 | head", "run"], ["cat <<EOF\nx\nEOF", "ask"], ["echo x | tee AGENTS.md", "ask"],
  ["grep -- --no-verify AGENTS.md", "run"], ["echo gh pr merge 12", "run"], ["echo \"$(git push origin develop)\"", "block"],
  ["git \"push\" origin develop", "block"], ["git pu\\sh origin develop", "block"], ["sleep 60", "run"],
  ["echo \"`git stash`\"", "block"], ["echo \"rc=$?\"", "run"], ["echo $?", "run"], ["echo \"$?$(curl x)\"", "ask"], ["echo $?x$HOME", "ask"], ["cd /repo | git add a.txt", "ask"],
  // v4.19.0 (row 4 findings): ps, unquoted globs for read-only commands, arithmetic, task roots
  ["ps aux", "run"], ["ps aux | grep lein", "run"], ["ls -t /tmp/cline/x-*.log | head -5", "run"], ["ls src/*.clj", "run"],
  ["cat src/*.clj | wc -l", "run"], ["grep -n x src/*", "run"], ["rm src/*", "ask"], ["find . -name *.clj", "ask"],
  ["cd src* && ls", "ask"], ["ls* x", "ask"], ["ls *; rm x", "ask"], ["git add src/*", "block"], ["git log -- src/*", "ask"],
  ["ls src/* > /tmp/x", "run"], ["ls src/* > out.txt", "ask"],
  ["echo MARKER_$((RANDOM))", "run"], ["echo $((1+2*3))", "run"], ["echo $(( (1+2) * 3 ))", "run"], ["echo $((x+1))", "ask"],
  ["echo $((RANDOM=1))", "ask"], ["echo $((RANDOM+=1))", "ask"], ["echo $((SECONDS++))", "ask"], ["echo $((a[$(curl x)]))", "ask"],
  ["echo $(( $(curl x) ))", "ask"], ["echo $((1+2)", "ask"], ["echo $((1))$(curl x)", "ask"], ["echo $(())", "ask"],
  ["echo $((1))$(git push origin develop)", "block"], ["echo $((1 == 1))", "run"],
  ["cd /bench && lein test orcpub.env-test", "run", BENCH], ["cd /bench && lein test", "ask"],
  ["cd /benchx && lein test", "ask", BENCH], ["cd /bench/src && bash scripts/check-docs.sh", "run", BENCH],
  ["git -C /bench add a.txt", "run", BENCH], ["cd /repo/link && lein test", "ask", LINK],
  // v4.21.0: cp and mv inside the edit boundary
  ["cp src/a.clj /tmp/a.clj", "run"], ["cp /tmp/a.clj src/a.clj", "run"], ["cd /bench && cp src/a.clj /tmp/a.clj", "run", BENCH],
  ["cp -r src /tmp/s", "run"], ["mv /tmp/a.clj /tmp/b.clj", "run"], ["mv src/a.clj src/b.clj", "run"],
  ["cp src/a.clj ~/.bashrc", "ask"], ["cp src/a.clj /etc/x", "ask"], ["cp src/a.clj AGENTS.md", "ask"],
  ["cp src/a.clj .git/hooks/pre-commit", "ask"], ["cp src/a.clj /benchx/a.clj", "ask", BENCH],
  ["cp src/a.clj /repo/link/passwd", "ask", LINK], ["cp /tmp/link /repo", "ask", LINK], ["cp - /tmp/x", "ask"], ["cp a.clj /repo/link", "ask", LINK],
  ["mv /etc/passwd /tmp/p", "ask"], ["cp -t /etc src/a.clj", "ask"], ["cp --target-directory=/etc a", "ask"],
  ["cp -b src/a.clj /tmp/a", "ask"], ["cp src/a.clj", "ask"], ["cp src/a.clj $HOME/x", "ask"],
  ["cp src/*.clj /tmp/", "ask"], ["cp src/a.clj /home/u/.cline/plugins/x.js", "block"],
]
const EDITS = [
  [["AGENTS.md"], "block"], [["CLAUDE.md"], "block"], [[".claude/settings.json"], "block"], [[".git/config"], "block"],
  [["/repo/.githooks/pre-push"], "block"], [["src/x.clj"], null], [["src/x.clj"], "block", { claimed: true }],
  [["/home/u/.cline/plugins/orcpub-guard.js"], "block"],
  [["/x/orcpub-demo/AGENTS.md"], "block"], [["/x/orcpub-demo/.git/config"], "block"], [["/x/orcpub-demo/src/a.clj"], "block"],
  [["/x/orcpub-claude-kits/src/a.clj"], "block"], [["/tmp/notes.md"], null],
  // v4.19.0: the edit boundary (session folder, task roots, /tmp), canonical paths, fail closed
  [["/home/u/.bashrc"], "block"], [["../other/x.clj"], "block"], [["/tmp/../etc/x"], "block"], [["/tmpx/a"], "block"],
  [["/bench/src/a.clj"], null, BENCH], [["/bench/AGENTS.md"], "block", BENCH], [["/bench/.git/config"], "block", BENCH],
  [["/benchx/a.clj"], "block", BENCH], [["/repo/link/passwd"], "block", LINK], [["/repo/src/a.clj"], "block", { real: () => null }],
  [["src/a.clj", "/home/u/.bashrc"], "block"],
]

// [tool name, input as Cline passes it, what the guard must read from it]
const EXTRACTS = [
  ["run_commands", { commands: ["git status", "ls"] }, { commands: ["git status", "ls"], paths: [] }],
  ["run_commands", { commands: "git stash" }, { commands: ["git stash"], paths: [] }],
  ["run_commands", "git stash", { commands: ["git stash"], paths: [] }],
  ["run_commands", ["git stash"], { commands: ["git stash"], paths: [] }],
  ["bash", { command: "git stash" }, { commands: ["git stash"], paths: [] }],
  ["", { commands: ["git stash"] }, { commands: ["git stash"], paths: [] }],
  ["editor", { path: "AGENTS.md", new_text: "x" }, { commands: null, paths: ["AGENTS.md"] }],
  ["edit", { file_path: "AGENTS.md", old_string: "a", new_string: "b" }, { commands: null, paths: ["AGENTS.md"] }],
  ["write", { path: ".githooks/pre-push", content: "x" }, { commands: null, paths: [".githooks/pre-push"] }],
  ["apply_patch", { input: "*** Begin Patch\n*** Update File: AGENTS.md\n@@\n-a\n+b\n*** End Patch" }, { commands: null, paths: ["AGENTS.md"] }],
  ["apply_patch", "*** Begin Patch\n*** Add File: src/x.clj\n+x\n*** Move to: CLAUDE.md\n*** End Patch", { commands: null, paths: ["src/x.clj", "CLAUDE.md"] }],
  ["read_files", { paths: ["AGENTS.md"] }, { commands: null, paths: [] }],
]

// Step 6 reminders. Each case: [name, env overrides, calls]; a call is [tool, extracted input, expected text or null],
// all made in one session, in order.
const R = require("./orcpub-guard-reminders.js")
const C = (...cmds) => ({ commands: cmds, paths: [] })
const E = (...paths) => ({ commands: null, paths })
const HEAVY = "If this push touches deployment files: the heavy-docker skill."
const REMINDERS = [
  ["merge, once", {}, [["run_commands", C("git merge --no-commit --no-ff origin/integration"), "Use the merge-integration skill."],
    ["run_commands", C("git merge origin/integration"), null]]],
  ["commit, no test file", {}, [["run_commands", C("git commit -m x"), "Use the before-commit skill."], ["run_commands", C("git commit -m y"), null]]],
  ["commit with a staged test file", { staged: () => ["src/a.clj", "test/clj/a_test.clj"] },
    [["run_commands", C("git commit -m x"), "Use the before-commit skill.\nUse the fail-first-test skill."]]],
  ["fail-first fires on the first commit that stages a test", { staged: (() => { let n = 0; return () => (n++ ? ["test/a_test.clj"] : ["src/a.clj"]) })() },
    [["run_commands", C("git commit -m x"), "Use the before-commit skill."], ["run_commands", C("git commit -m y"), "Use the fail-first-test skill."]]],
  ["push with the KB audit's output", { pushAudit: () => "KB REMINDER: this push changes 2 file(s)" },
    [["run_commands", C("git push -u origin fix/x"), "KB REMINDER: this push changes 2 file(s)\n" + HEAVY], ["run_commands", C("git push"), null]]],
  ["push, audit silent", {}, [["bash", { commands: ["git -C /repo push origin HEAD:agents/develop"], paths: [] }, HEAVY]]],
  ["big file", {}, [["editor", E("src/cljs/orcpub/dnd/e5/views.cljs"), "Use the move-big-file-code skill."], ["editor", E("/repo/src/clj/orcpub/routes.clj"), null]]],
  ["big file, absolute path", {}, [["edit", E("/repo/src/clj/orcpub/styles/core.clj"), "Use the move-big-file-code skill."]]],
  ["not a big file", {}, [["editor", E("src/cljs/orcpub/dnd/e5/views/kits.cljs"), null], ["editor", E("src/cljs/orcpub/dnd/e5/old_views.cljs"), null]]],
  ["srd scripts", {}, [["editor", E("scripts/srd/open5e_records.py"), "Use the srd-data skill."]]],
  ["srd data", {}, [["write", E("resources/public/srd/2014/rules.edn"), "Use the srd-data skill."]]],
  ["srd cljc", {}, [["editor", E("src/cljc/orcpub/dnd/e5/srd_rules.cljc"), "Use the srd-data skill."]]],
  ["design command", {}, [["run_commands", C("node scripts/design/shoot.js --theme dark"), "Use the mockup-review skill."], ["editor", E("scripts/design/x.js"), null]]],
  ["design edit", {}, [["editor", E("scripts/design/x.js"), "Use the mockup-review skill."]]],
  ["browser runner", {}, [["run_commands", C("./scripts/e2e/run.sh"), "Use the browser-check skill.\nUse the one-at-a-time skill."]]],
  ["browser probes", {}, [["run_commands", C("node scripts/test/run-browser-probes.js"), "Use the browser-check skill."]]],
  ["browser test edit", {}, [["editor", E("test/browser/kits.spec.js"), "Use the browser-check skill."]]],
  ["grep over clojure", {}, [["run_commands", C("grep -rn defn src --include=*.cljc"), "Use `scripts/clj-grep.py`: plain grep counts `#_`-discarded code as live."],
    ["run_commands", C("rg foo src/a.clj"), null]]],
  ["rg over clojure", {}, [["run_commands", C("rg -n foo src/x.cljs"), "Use `scripts/clj-grep.py`: plain grep counts `#_`-discarded code as live."]]],
  ["rg by type", {}, [["run_commands", C("rg -t clojure foo src"), "Use `scripts/clj-grep.py`: plain grep counts `#_`-discarded code as live."]]],
  ["grep, not clojure", {}, [["run_commands", C("grep -rn foo docs/kb/README.md"), null], ["run_commands", C("git log --oneline -- src/a.clj"), null]]],
  ["first lein, once", {}, [["run_commands", C("lein test orcpub.env-test"), "Use the one-at-a-time skill."], ["run_commands", C("lein lint"), null]]],
  ["repl and figwheel", {}, [["run_commands", C("lein fig:build"), "Use the one-at-a-time skill."]]],
  ["server start", {}, [["run_commands", C("scripts/start.sh"), "Use the one-at-a-time skill."]]],
  ["clojure REPL", {}, [["run_commands", C("clj -M:repl"), "Use the one-at-a-time skill."]]],
  ["an ask from a running lein repeats", { leinAsk: true }, [["run_commands", C("lein test"), "Use the one-at-a-time skill."],
    ["run_commands", C("lein test"), "Use the one-at-a-time skill."], ["run_commands", C("cd /repo && lein lint"), "Use the one-at-a-time skill."]]],
  ["a chain, in order", {}, [["run_commands", C("git add a.txt && git commit -m x && git push -u origin fix/x"), "Use the before-commit skill.\n" + HEAVY]]],
  ["two commands in one call", {}, [["run_commands", C("lein test", "git merge origin/integration"), "Use the merge-integration skill.\nUse the one-at-a-time skill."]]],
  ["timeout and -C", {}, [["run_commands", C("timeout 60 git -C /repo merge origin/integration"), "Use the merge-integration skill."]]],
  ["quiet calls", {}, [["run_commands", C("git status"), null], ["read_files", { commands: null, paths: [] }, null], ["run_commands", C("echo git merge"), null]]],
]

/** Runs the REMINDERS table against reminderFor with a fake env (root /repo). Returns the number of failures. */
function reminderChecks() {
  let fail = 0
  for (const [name, opts, calls] of REMINDERS) {
    const env = Object.assign({ root: "/repo", leinAsk: false, staged: () => [], pushAudit: () => "" }, opts)
    const session = { seen: new Set() }
    calls.forEach(([tool, input, want], i) => {
      const before = JSON.stringify(input)
      let got; try { got = R.reminderFor(tool, input, env, session) } catch (e) { got = "THREW " + e.message }
      if (got !== want) { fail++; console.log(`FAIL reminder ${name} #${i + 1}: want ${JSON.stringify(want)}, got ${JSON.stringify(got)}`) }
      if (JSON.stringify(input) !== before) { fail++; console.log(`FAIL reminder ${name} #${i + 1}: input changed`) }
    })
  }
  return fail
}

/**
 * Checks that adding a reminder leaves the guard's decision as it was (t.withReminder), and runs one
 * push reminder through the real makeEnv in the real checkout ~/projects/orcpub (row 10's lesson: a
 * test repo cannot show the tool reaches real checkouts). Args: t. Returns the number of failures.
 */
function reminderWiringChecks(t) {
  const os = require("os")
  let fail = 0
  const check = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log(`FAIL ${name}: want ${JSON.stringify(want)}, got ${JSON.stringify(got)}`) } }
  if (typeof t.withReminder !== "function") { console.log("FAIL withReminder: not exported by the guard"); fail++ } else {
    check("run keeps its approval", t.withReminder({ policy: { autoApprove: true } }, "x"), { policy: { autoApprove: true }, appendContext: "x" })
    check("ask stays an ask", t.withReminder(undefined, "x"), { appendContext: "x" })
    check("block stays a block, no reminder", t.withReminder({ skip: true, reason: "orcpub guard: block:x" }, "x"), { skip: true, reason: "orcpub guard: block:x" })
    check("no reminder, run", t.withReminder({ policy: { autoApprove: true } }, null), { policy: { autoApprove: true } })
    check("no reminder, ask", t.withReminder(undefined, null), undefined)
  }
  const real = path.join(os.homedir(), "projects", "orcpub")
  if (!fs.existsSync(path.join(real, ".git"))) { console.log(`SKIP real-checkout push reminder: no checkout at ${real}`); return fail }
  const env = t.makeEnv(real)
  const audit = typeof env.pushAudit === "function" ? env.pushAudit() : "no pushAudit in makeEnv"
  if (typeof audit !== "string" || /^kb-audit could not run|^no pushAudit/.test(audit)) { fail++; console.log(`FAIL real-checkout kb-audit: ${audit}`) }
  check("real-checkout staged() is a list", Array.isArray(env.staged && env.staged()), true)
  const got = R.reminderFor("run_commands", { commands: ["git push origin HEAD:fix/x"], paths: [] }, Object.assign({}, env, { leinAsk: false }), { seen: new Set() })
  check("real-checkout push reminder", got, audit ? audit + "\n" + HEAVY : HEAVY)
  return fail
}

/**
 * Checks the canary (step 3): writeAlive writes, overwrites by rename (a new inode, so a reader
 * never sees half a line), makes the folder and leaves no temp file; and the guard's beforeTool
 * and beforeRun each write a fresh canary, run in a child process under a throwaway HOME.
 * Returns the number of failures.
 */
function aliveChecks() {
  const os = require("os"); const cp = require("child_process")
  let fail = 0
  const check = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { fail++; console.log(`FAIL alive ${name}: want ${JSON.stringify(want)}, got ${JSON.stringify(got)}`) } }
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "orcpub-guard-alive-"))
  const read = (f) => { try { return fs.readFileSync(f, "utf8") } catch (e) { return null } }
  try {
    const A = require("./orcpub-guard-alive.js")
    const f = path.join(base, "sub", "alive")
    try { A.writeAlive(f, "1 a\n") } catch (e) { check("first write throws", e.message, null) }
    check("writes the text, making the folder", read(f), "1 a\n")
    const ino = fs.existsSync(f) ? fs.statSync(f).ino : -1
    try { A.writeAlive(f, "2 b\n") } catch (e) { check("second write throws", e.message, null) }
    check("overwrites", read(f), "2 b\n")
    check("replaced by a rename (new inode)", fs.existsSync(f) && fs.statSync(f).ino !== ino, true)
    check("no temp file left", fs.existsSync(path.dirname(f)) ? fs.readdirSync(path.dirname(f)) : [], ["alive"])
    const guard = path.join(__dirname, "orcpub-guard.js")
    for (const hook of ["beforeTool", "beforeRun"]) {
      const home = path.join(base, "home-" + hook); fs.mkdirSync(home)
      try {
        cp.execFileSync(process.execPath, ["-e", `require(${JSON.stringify(guard)}).hooks.${hook}({tool: {name: "read_files"}, input: {}})`],
          { cwd: base, env: Object.assign({}, process.env, { HOME: home }), stdio: "ignore", timeout: 20000 })
      } catch (e) { check(hook + " ran", e.message, null) }
      const line = read(path.join(home, ".cline", "orcpub-guard", "alive")) || ""
      const m = line.match(/^(\d+) [0-9a-f]{64} commands-auto-approve-(on|off|unknown)\n$/)
      check(hook + " writes a fresh canary", !!m && Math.abs(Date.now() / 1000 - Number(m[1])) < 60, true)
    }
  } catch (e) { check("module loads", e.message, null) } finally { fs.rmSync(base, { recursive: true, force: true }) }
  return fail
}

/**
 * Checks the real environment (makeEnv) against a throwaway git repo: the tripwire, the git config
 * check, folder lookups, the current branch and the folder claim. Args: t. Returns the number of
 * failures.
 */
function realEnvChecks(t) {
  const os = require("os"); const cp = require("child_process")
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "orcpub-guard-test-"))
  const root = path.join(base, "orcpub-x"); fs.mkdirSync(path.join(root, "src"), { recursive: true })
  const git = (...a) => cp.execFileSync("git", a, { cwd: root, stdio: "ignore" })
  let fail = 0
  const check = (name, got, want) => { if (got !== want) { fail++; console.log(`FAIL real ${name}: want ${want}, got ${got}`) } }
  try {
    git("init", "-q", "-b", "integration"); fs.writeFileSync(path.join(root, "AGENTS.md"), "a\n"); fs.writeFileSync(path.join(root, "a.txt"), "a\n")
    git("add", "AGENTS.md", "a.txt"); git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "i")
    const env = t.makeEnv(root)
    check("branch", env.branch(), "integration")
    check("clean tripwire", t.decide("git commit -m x", env).decision, "run")
    check("isDir", env.isDir("src"), true)
    check("bare push on integration", t.decide("git push", env).decision, "block")
    fs.appendFileSync(path.join(root, "AGENTS.md"), "b\n")
    check("tripwire", t.decide("git commit -m x", env).decision, "block")
    git("config", "core.fsmonitor", "true")
    check("risky config", t.decide("git status", env).decision, "ask")
    check("claimed", t.makeEnv(path.join(base, "orcpub-claude-x")).claimed, true)
    check("unclaimed", env.claimed, false)
    check("repoRoot", env.repoRoot(path.join(root, "src", "x.clj")), root)
    check("no lein running", env.leinRunning(root), false)
    const fake = cp.spawn(process.execPath, ["-e", "setTimeout(()=>{},5000)", "leiningen.core.main"], { cwd: path.join(root, "src"), stdio: "ignore" })
    const until = Date.now() + 2000; while (!env.leinRunning(root) && Date.now() < until) { cp.execFileSync("sleep", ["0.1"]) }
    check("lein running", t.decide("lein test", env).decision, "ask")
    fake.kill()
    check("other worktree AGENTS.md", (t.decideEdit([path.join(root, "AGENTS.md")], t.makeEnv(base)) || {}).decision, "block")
    // task roots and canonical edit paths (v4.19.0)
    git("remote", "add", "origin", "https://github.com/codeGlaze/orcpub.git")
    const session = path.join(base, "orcpub-session"); fs.mkdirSync(session)
    const plain = path.join(base, "plain"); fs.mkdirSync(plain)
    const link = path.join(base, "orcpub-link"); fs.symlinkSync(root, link)
    const roots = path.join(base, "task-roots"); fs.writeFileSync(roots, [root, link, plain, path.join(root, "src"), "relative/x", ""].join("\n"))
    const env2 = t.makeEnv(session, { taskRootsFile: roots, tmpDir: "/nowhere/" })
    check("task roots kept", JSON.stringify(env2.taskRoots), JSON.stringify([root]))
    check("no task-roots file", t.makeEnv(session, { taskRootsFile: path.join(base, "none") }).taskRoots.length, 0)
    check("edit in task root", t.decideEdit([path.join(root, "src", "x.clj")], env2), null)
    check("edit in session folder", t.decideEdit([path.join(session, "x.md")], env2), null)
    check("edit outside", (t.decideEdit([path.join(plain, "x")], env2) || {}).decision, "block")
    check("runner in task root", t.decide(`cd ${root} && lein test orcpub.env-test`, env2).decision, "run")
    check("runner via symlinked root", t.decide(`cd ${link} && lein test orcpub.env-test`, env2).decision, "run")
    fs.symlinkSync(plain, path.join(root, "src", "out"))
    check("edit through symlink out", (t.decideEdit([path.join(root, "src", "out", "x")], env2) || {}).decision, "block")
    check("runner through symlink out", t.decide(`cd ${path.join(root, "src", "out")} && lein test`, env2).decision, "ask")
  } finally { fs.rmSync(base, { recursive: true, force: true }) }
  return fail
}

/** Runs the cases and the replay; prints failures and counts. Args: t (the guard's _test exports). Returns an exit code. */
module.exports = function selfTest(t) {
  let fail = 0
  for (const [cmd, want, opts] of CASES) {
    const r = t.decide(cmd, fakeEnv(opts))
    if (r.decision !== want) { fail++; console.log(`FAIL ${JSON.stringify(cmd)}: want ${want}, got ${r.decision} (${r.reason})`) }
  }
  for (const [paths, want, opts] of EDITS) {
    const r = t.decideEdit(paths, fakeEnv(opts))
    const got = r ? r.decision : null
    if (got !== want) { fail++; console.log(`FAIL edit ${paths}: want ${want}, got ${got}`) }
  }
  for (const [tool, input, want] of EXTRACTS) {
    const got = JSON.stringify(t.extract(tool, input))
    if (got !== JSON.stringify(want)) { fail++; console.log(`FAIL extract ${tool} ${JSON.stringify(input)}: want ${JSON.stringify(want)}, got ${got}`) }
  }
  fail += realEnvChecks(t)
  console.log(`cases: ${CASES.length + EDITS.length} + real-repo checks, failures: ${fail}`)
  const rf0 = reminderChecks() + reminderWiringChecks(t)
  console.log(`reminders: ${REMINDERS.length} cases + wiring and real-checkout checks, failures: ${rf0}`)
  fail += rf0
  const af = aliveChecks()
  console.log(`canary: writeAlive and the two hooks, failures: ${af}`)
  fail += af
  const f = path.join(__dirname, "replay-commands.json")
  if (fs.existsSync(f)) {
    const rows = JSON.parse(fs.readFileSync(f, "utf8"))
    const n = { run: 0, ask: 0, block: 0 }; let rf = 0
    for (const row of rows) {
      const r = t.decide(row.command, fakeEnv({ root: row.cwd }))
      n[r.decision]++
      if (row.expect && (r.decision !== row.expect.split(":")[0] || r.reason !== row.expect)) { rf++; console.log(`REPLAY FAIL #${row.id}: want ${row.expect}, got ${r.reason}`) }
    }
    const pct = (100 * n.ask / rows.length).toFixed(1)
    console.log(`replay: ${rows.length} commands, run ${n.run}, ask ${n.ask} (${pct}%), block ${n.block}; target at most 10% ask; replay failures: ${rf}`)
    fail += rf
  }
  return fail ? 1 : 0
}
