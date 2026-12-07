#!/usr/bin/env bash
# Grab-and-go setup for an agent starting on a code branch.
#
# Code branches carry no CLAUDE.md and gitignore `.claude/`, so a session that starts
# on one loads nothing. This pulls the agent tooling out of agents/develop into the
# working tree, arms the git hooks, and prints where the knowledge base is.
#
# The tooling lands in gitignored paths, so it cannot reach a PR. That is the point:
# the ignore rule that keeps agentics off code branches is what makes copying them in
# safe.
#
# Run from anywhere in the repo, on any branch, as often as you like:
#   git show origin/agents/develop:scripts/agent-setup.sh | bash
#
# --check       verify only, change nothing. Ends with a Claude entry point line and a Cline guard
#               line. Exits 1 when CLAUDE.md is missing or out of date, or when
#               ~/.claude/settings.json registers a hook that runs this repo's tooling (tested
#               locally, not promoted). The Cline line never fails it.
# --hooks-only  arm the git hooks from the local copy of agents/develop and stop: no fetch,
#               no tooling, no output beyond one line. What setup-hooks.sh calls.
# --session     everything but the fetch, silently: tooling, CLAUDE.md and the git hooks from
#               the local agents/develop ref. What the SessionStart hook calls. Prints one line
#               telling the agent to read CLAUDE.md when it had to create or refresh it.
# --cline       everything the plain run does, then installs or updates Cline's guard and global
#               rule from agents/develop and reports whether the guard ran (plan-agent-harness.md,
#               "Row 12").

set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1

CHECK_ONLY=0
HOOKS_ONLY=0
SESSION=0
CLINE=0
case "${1:-}" in
  --check) CHECK_ONLY=1 ;;
  --hooks-only) HOOKS_ONLY=1 ;;
  --session) SESSION=1 ;;
  --cline) CLINE=1 ;;
esac
ENTRY_WRITTEN=0
ENTRY_OK=0

KB=agents/develop
branch="$(git branch --show-current)"
# agents/develop: a branch named agents/*, or a detached HEAD that tracks CLAUDE.md (a docs worktree).
# Same test as .githooks/pre-commit. A stale code branch that still tracks CLAUDE.md is not one.
on_kb=0
if [[ "$branch" == agents/* ]]; then on_kb=1
elif [ -z "$branch" ] && [ -n "$(git ls-tree --name-only HEAD CLAUDE.md 2>/dev/null)" ]; then on_kb=1; fi
say() { printf '%s\n' "$*"; }

[ $HOOKS_ONLY -eq 1 ] || [ $SESSION -eq 1 ] && say() { :; }
say ""
say "  agent setup -- branch: ${branch:-(detached)}"
say ""

# --- the KB branch, fetched but never checked out -----------------------------------
if git rev-parse --verify -q "origin/$KB" >/dev/null 2>&1; then
  [ $CHECK_ONLY -eq 0 ] && [ $HOOKS_ONLY -eq 0 ] && [ $SESSION -eq 0 ] && git fetch -q origin "$KB" 2>/dev/null
  KB_REF="origin/$KB"
elif git rev-parse --verify -q "$KB" >/dev/null 2>&1; then
  KB_REF="$KB"
else
  say "  FAILED: no $KB branch, locally or on origin. Nothing to set up from."
  exit 1
fi
say "  knowledge base:  $KB_REF ($(git log -1 --format=%h "$KB_REF"))"

if [ $HOOKS_ONLY -eq 0 ]; then
# --- keep the agent files out of commits on any branch -------------------------------
# A branch that does not gitignore CLAUDE.md or .claude/ (develop is one) gets them listed in
# the clone's own info/exclude: shared by every worktree, never committed, and enough to keep
# `git add -A` from picking them up. A branch that TRACKS one of them is left alone.
exclude_file="$(git rev-parse --git-common-dir)/info/exclude"
local_ignore() {  # <exclude pattern> <path to test>   0 when the path is ignored afterwards
  git check-ignore -q "$2" 2>/dev/null && return 0
  git ls-files --error-unmatch "$2" >/dev/null 2>&1 && return 1
  [ $CHECK_ONLY -eq 1 ] && return 1
  mkdir -p "$(dirname "$exclude_file")" && printf '%s\n' "$1" >> "$exclude_file"
  git check-ignore -q "$2" 2>/dev/null
}
if [ $on_kb -eq 0 ]; then
  local_ignore "/CLAUDE.md" CLAUDE.md
  local_ignore ".claude/" .claude/settings.json ||
    { grep -qxF ".claude/" "$exclude_file" 2>/dev/null || [ $CHECK_ONLY -eq 1 ] || printf '%s\n' ".claude/" >> "$exclude_file"; }
fi

# --- agent tooling into the working tree ---------------------------------------------
# Skipped on the KB branch itself, where these files are tracked and extracting would
# overwrite live edits with committed ones.
if [ $on_kb -eq 1 ]; then
  say "  tooling:         already on $KB, nothing to copy"
elif [ $CHECK_ONLY -eq 1 ]; then
  say "  tooling:         $([ -d .claude ] && echo 'present' || echo 'MISSING -- run without --check')"
else
  # Through a temp dir, so a file this branch still tracks is never overwritten.
  tmp="$(mktemp -d)"
  if git archive "$KB_REF" .claude 2>/dev/null | tar -x -C "$tmp" 2>/dev/null; then
    n=0; kept=0
    while IFS= read -r f; do
      if git ls-files --error-unmatch "$f" >/dev/null 2>&1; then kept=$((kept+1)); continue; fi
      mkdir -p "$(dirname "$f")" && cp "$tmp/$f" "$f" && n=$((n+1))
    done < <(cd "$tmp" && find .claude -type f)
    say "  tooling:         $n files into .claude/ (gitignored here -- cannot reach a PR)"
    [ $kept -gt 0 ] && say "                   $kept left alone: this branch tracks them (branches/README.md)"
    rm -rf "$tmp"
  else
    rm -rf "$tmp"
    say "  tooling:         FAILED to extract .claude from $KB_REF"
  fi
fi

# --- the agent entry point ------------------------------------------------------------
# .gitignore calls CLAUDE.md "copied in per environment", but nothing copied it: a session
# on a code branch loaded no project instructions at all, and one spent a while writing a
# thinner replacement from scratch before finding the real one.
#
# Only copied where the branch IGNORES it. agents/develop ignores /CLAUDE.md; integration
# does not, so dropping it there leaves an untracked file that `git add -A` will commit --
# which is how it drifted between branches, and how integration came to delete it.
# On a code branch CLAUDE.md is GENERATED: its @AGENTS.md and @BRANCH.md imports name files a
# code branch does not carry, so they are inlined here. A plain copy loaded neither, and with
# them none of the MUST FOLLOW rules. The marker line is what lets this refresh it.
# @BRANCH.md is the project-wide state and plan; on a code branch the branch's own handoff,
# branches/<branch>.md on agents/develop, follows it (or a line saying how to start one).
GEN_MARK="<!-- generated by agent-setup.sh from agents/develop; edits here are overwritten -->"
# BRANCH.md, then this branch's handoff (or how to start one): what follows AGENTS.md in both
# generated entry points, CLAUDE.md and the root AGENTS.md copy. Prints to stdout.
branch_block() {
  printf '<!-- inlined: BRANCH.md -->\n'
  git show "$KB_REF:BRANCH.md"
  printf '\n'
  if [ -z "$branch" ]; then
    :  # detached HEAD: no branch, so no handoff to load
  elif git cat-file -e "$KB_REF:branches/$branch.md" 2>/dev/null; then
    printf '<!-- inlined: branches/%s.md -->\n' "$branch"
    git show "$KB_REF:branches/$branch.md"
    printf '\n'
  elif git ls-files --error-unmatch BRANCH.md >/dev/null 2>&1; then
    printf '## Branch handoff\n\nThis branch tracks its own `BRANCH.md` at its root, from before branches/ existed: read it as its\nhandoff, and move it to branches/<branch>.md on agents/develop (branches/README.md).\n\n'
  elif [[ "$branch" != claude/* && "$branch" != integration && "$branch" != develop ]]; then
    printf '## Branch handoff\n\nNo handoff file for `%s` in this copy of agents/develop. Fetch, then check\n`git show origin/agents/develop:branches/%s.md` before starting one from\nbranches/TEMPLATE.md (branches/README.md).\n\n' "$branch" "$branch"
  fi
}
entry_point() {
  printf '%s\n' "$GEN_MARK"
  git show "$KB_REF:CLAUDE.md" | while IFS= read -r line; do
    if [ "$line" = "@BRANCH.md" ]; then
      branch_block
    elif [[ "$line" =~ ^@([^[:space:]]+)$ ]] && git cat-file -e "$KB_REF:${BASH_REMATCH[1]}" 2>/dev/null; then
      printf '<!-- inlined: %s -->\n' "${BASH_REMATCH[1]}"
      git show "$KB_REF:${BASH_REMATCH[1]}"
      printf '\n'
    else
      printf '%s\n' "$line"
    fi
  done
}
if [ $on_kb -eq 1 ]; then
  ENTRY_OK=1
  say "  entry point:     already on $KB, CLAUDE.md is tracked here"
elif ! git check-ignore -q CLAUDE.md 2>/dev/null; then
  say "  entry point:     SKIPPED -- this branch does not gitignore /CLAUDE.md."
  say "                   Copying it here would leave a file 'git add -A' can commit."
  say "                   Add '/CLAUDE.md' to .gitignore on this branch, then re-run."
elif [ -f CLAUDE.md ] && ! head -1 CLAUDE.md | grep -qF "$GEN_MARK"; then
  say "  entry point:     CLAUDE.md here was not made by this script, left alone"
  say "                   (delete it and re-run to get the generated one)"
elif [ -f CLAUDE.md ] && entry_point 2>/dev/null | cmp -s - CLAUDE.md; then
  ENTRY_OK=1
  say "  entry point:     CLAUDE.md current (AGENTS.md, BRANCH.md and the branch handoff inlined)"
elif [ $CHECK_ONLY -eq 1 ]; then
  say "  entry point:     $([ -f CLAUDE.md ] && echo 'STALE' || echo 'MISSING') -- run without --check"
elif entry_point > CLAUDE.md.new 2>/dev/null && [ -s CLAUDE.md.new ]; then
  mv CLAUDE.md.new CLAUDE.md
  ENTRY_WRITTEN=1
  ENTRY_OK=1
  say "  entry point:     CLAUDE.md from $KB_REF, imports inlined ($(wc -l < CLAUDE.md | tr -d ' ') lines, gitignored)"
else
  rm -f CLAUDE.md.new
  say "  entry point:     FAILED to build CLAUDE.md from $KB_REF"
fi

# --- AGENTS.md and BRANCH.md, for agents that read those rather than CLAUDE.md ----------
# Gitignored copies. AGENTS.md is what Cline loads as its workspace rule, so it carries the same
# BRANCH.md and handoff block as CLAUDE.md; BRANCH.md is a plain copy. A tracked or hand-made one
# is left alone.
gen_copy() {  # <AGENTS.md|BRANCH.md>   prints the generated copy
  printf '%s\n' "$GEN_MARK"
  git show "$KB_REF:$1"
  [ "$1" = AGENTS.md ] && { printf '\n'; branch_block; }
  return 0
}
if [ $on_kb -eq 0 ]; then
  for f in AGENTS.md BRANCH.md; do
    if ! local_ignore "/$f" "$f"; then
      say "  $(printf '%-16s' "$f:") tracked on this branch, left alone"
    elif [ -f "$f" ] && ! head -1 "$f" | grep -qF "$GEN_MARK"; then
      say "  $(printf '%-16s' "$f:") not made by this script, left alone"
    elif [ -f "$f" ] && gen_copy "$f" 2>/dev/null | cmp -s - "$f"; then
      say "  $(printf '%-16s' "$f:") copy current (gitignored)"
    elif [ $CHECK_ONLY -eq 1 ]; then
      say "  $(printf '%-16s' "$f:") copy $([ -f "$f" ] && echo STALE || echo MISSING) -- run without --check"
    elif gen_copy "$f" > "$f.new" 2>/dev/null && [ -s "$f.new" ]; then
      mv "$f.new" "$f"; say "  $(printf '%-16s' "$f:") copied from $KB_REF (gitignored)"
    else
      rm -f "$f.new"; say "  $(printf '%-16s' "$f:") FAILED to copy from $KB_REF"
    fi
  done
fi

fi

# --- git hooks ------------------------------------------------------------------------
# One versioned set (.githooks on agents/develop), installed inside .git where no branch can
# track or commit it. core.hooksPath is in the clone's shared config, so this arms every
# worktree at once, and it is the only thing that sets it: anything else pointing
# core.hooksPath elsewhere is replaced here (agent-hooks.md).
HOOKS="commit-msg pre-commit pre-push branch-shape agent-trailers"
hooks_dir="$(cd "$(git rev-parse --git-common-dir)" && pwd)/agent-hooks"
hook_src() {
  if [ "$branch" = "$KB" ]; then cat ".githooks/$1"; else git show "$KB_REF:.githooks/$1"; fi
}
hooks_current() {
  [ "$(git config core.hooksPath 2>/dev/null)" = "$hooks_dir" ] || return 1
  for h in $HOOKS; do
    [ -x "$hooks_dir/$h" ] && hook_src "$h" 2>/dev/null | cmp -s - "$hooks_dir/$h" || return 1
  done
}
if hooks_current; then
  say "  git hooks:       armed ($HOOKS)"
elif [ $CHECK_ONLY -eq 1 ]; then
  say "  git hooks:       NOT ARMED or older than $KB_REF -- run without --check"
  say "                   core.hooksPath is '$(git config core.hooksPath 2>/dev/null || echo unset)'"
else
  mkdir -p "$hooks_dir"
  ok=1
  for h in $HOOKS; do
    if hook_src "$h" >"$hooks_dir/$h.new" 2>/dev/null && [ -s "$hooks_dir/$h.new" ]; then
      mv "$hooks_dir/$h.new" "$hooks_dir/$h" && chmod +x "$hooks_dir/$h"
    else
      rm -f "$hooks_dir/$h.new"; ok=0
      say "  git hooks:       FAILED to read .githooks/$h from $KB_REF"
    fi
  done
  was="$(git config core.hooksPath 2>/dev/null || true)"
  if [ $ok -eq 1 ] && git config core.hooksPath "$hooks_dir"; then
    say "  git hooks:       armed ($HOOKS)$([ -n "$was" ] && [ "$was" != "$hooks_dir" ] && echo ", replacing $was")"
  fi
fi
[ $HOOKS_ONLY -eq 1 ] && exit 0

# --- hooks tested locally, not promoted --------------------------------------------------
# A hook in ~/.claude/settings.json that runs this repo's tooling reaches no other chat, and a
# fix pushed here never reaches it. Printed even under --session; --check exits nonzero on it.
# Unrelated personal hooks are left alone. .claude/hooks/README.md.
drift="$(KB_REF="$KB_REF" python3 - "$HOME/.claude/settings.json" 2>/dev/null <<'PY'
import json, os, re, subprocess, sys
try:
    hooks = json.load(open(sys.argv[1])).get("hooks") or {}
except Exception:
    sys.exit(0)
def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True).stdout
names = {os.path.basename(f) for f in git("ls-tree", "-r", "--name-only", os.environ["KB_REF"], ".claude").split()}
names -= {"README.md", "settings.json", "settings.local.json"}
trees = [l[9:] for l in git("worktree", "list", "--porcelain").splitlines() if l.startswith("worktree ")]
def ours(cmd):
    if "agents/develop" in cmd or any(t and t in cmd for t in trees):
        return True
    return any(re.search(r"(^|[/\s'\"])" + re.escape(n) + r"($|[\s'\"])", cmd) for n in names)
for event, groups in hooks.items():
    for g in groups or []:
        for h in g.get("hooks") or []:
            cmd = h.get("command", "")
            if cmd and ours(cmd):
                print(f"{event}: {cmd}")
PY
)"
if [ -n "$drift" ]; then
  printf '%s\n' "agent-setup: ~/.claude/settings.json registers hooks that run this repo's tooling: tested locally, not promoted. Move each to .claude/hooks/ on $KB, register it in .claude/settings.json there, then remove it from ~/.claude (.claude/hooks/README.md):"
  printf '%s\n' "$drift" | sed 's/^/    /'
fi

# --- dependencies and tools -------------------------------------------------------------
# What a worktree needs to run its own checks: docs/kb/worktree-tools.md (the inventory). The
# branch's scripts/e2e/package.json and lockfile pin Playwright; one shared install per pin lives
# under ~/.cache/orcpub-agent/, read-only, and each worktree links to it. Chromium is Playwright's
# own download in ~/.cache/ms-playwright, shared. A node_modules the worktree already has is kept.
TOOLS_CACHE="$HOME/.cache/orcpub-agent"
PW_PKG=scripts/e2e/package.json
PW_LOCK=scripts/e2e/package-lock.json
pw_dir=""
[ -f "$PW_PKG" ] && pw_dir="$TOOLS_CACHE/playwright/$(cat "$PW_PKG" "$PW_LOCK" 2>/dev/null | sha256sum | cut -c1-16)"
pw_ok() {  # <node_modules dir>   0 when playwright loads from it
  node -e 'require(require("path").resolve(process.argv[1]))' "$1/playwright" >/dev/null 2>&1
}
pw_chromium() {  # <node_modules dir>   prints the Chromium that Playwright launches, when it exists
  node -e 'const p=require(require("path").resolve(process.argv[1])).chromium.executablePath();if(require("fs").existsSync(p))process.stdout.write(p)' "$1/playwright" 2>/dev/null
}
pw_install() {  # installs the shared copy for this pin into $pw_dir; 0 on success
  local tmp="$pw_dir.tmp.$$" log="$pw_dir.log" cmd=install rc
  mkdir -p "$tmp" && cp "$PW_PKG" "$tmp/" || return 1
  [ -f "$PW_LOCK" ] && cp "$PW_LOCK" "$tmp/" && cmd=ci
  (cd "$tmp" && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 timeout 600 npm "$cmd" --no-fund) >"$log" 2>&1
  rc=$?
  # npm's audit lines are printed whole: never filtered (AGENTS.md, security warnings).
  grep -iE 'vulnerab|critical|severity|GHSA-|CVE-' "$log" | sed 's/^/                   npm: /'
  if [ $rc -eq 0 ] && pw_ok "$tmp/node_modules"; then
    chmod -R a-w "$tmp" && mv -T "$tmp" "$pw_dir" 2>/dev/null && return 0
    pw_ok "$pw_dir/node_modules" && { chmod -R u+w "$tmp"; rm -rf "$tmp"; return 0; }  # another run won the race
  fi
  chmod -R u+w "$tmp" 2>/dev/null; rm -rf "$tmp"
  say "                   npm $cmd failed (exit $rc); log: $log"
  return 1
}
link_nm() {  # <path in worktree> <link target>   links a missing node_modules; reports the state
  local p="$1" t="$2"
  if [ -L "$p" ] && [ "$(readlink "$p")" = "$t" ] && [ -e "$p" ]; then
    say "  $(printf '%-17s' "$p:") linked"
  elif [ -e "$p" ]; then
    say "  $(printf '%-17s' "$p:") the worktree's own, left alone"
  elif [ $CHECK_ONLY -eq 1 ]; then
    say "  $(printf '%-17s' "$p:") MISSING -- run scripts/agent-setup.sh"
  elif ! local_ignore "/$p" "$p"; then
    say "  $(printf '%-17s' "$p:") not linked: this branch tracks or cannot ignore it"
  else
    rm -f "$p" && ln -s "$t" "$p" && say "  $(printf '%-17s' "$p:") linked$([ -e "$p" ] || echo ', but its target is missing')"
  fi
}
tool_line() {  # <name> <0 ready|1 missing> <detail>
  if [ "$2" -eq 0 ]; then say "  $(printf '%-17s' "tool $1:") ready${3:+ ($3)}"
  else say "  $(printf '%-17s' "tool $1:") MISSING${3:+ -- $3}"; fi
}
if [ -n "$pw_dir" ]; then
  if [ $CHECK_ONLY -eq 0 ] && ! pw_ok "$pw_dir/node_modules"; then
    if [ $SESSION -eq 1 ]; then
      printf '%s\n' "agent-setup: Playwright for this branch's pin is not installed yet; run scripts/agent-setup.sh before a browser check."
    else
      say "  playwright:      installing this branch's pin into $pw_dir"
      mkdir -p "$TOOLS_CACHE/playwright" && pw_install
    fi
  fi
  if pw_ok "$pw_dir/node_modules"; then
    link_nm scripts/e2e/node_modules "$pw_dir/node_modules"
    # The root copy resolves to the same files, so test/e2e/ and test/browser/ load one Playwright
    # (two copies once defeated the overlay preload: e2e-runner.md, "Two playwright copies").
    [ -f package.json ] && link_nm node_modules scripts/e2e/node_modules
    if [ $CHECK_ONLY -eq 0 ] && [ $SESSION -eq 0 ] && [ -z "$(pw_chromium scripts/e2e/node_modules)" ]; then
      say "  chromium:        installing Playwright's Chromium into ~/.cache/ms-playwright"
      timeout 900 node scripts/e2e/node_modules/playwright/cli.js install chromium >"$pw_dir.chromium.log" 2>&1 \
        || say "                   failed; log: $pw_dir.chromium.log"
    fi
  fi
fi
if [ $CHECK_ONLY -eq 1 ]; then
  for t in git node npm java lein python3; do
    command -v "$t" >/dev/null 2>&1; tool_line "$t" $? "$([ "$t" = node ] && node -v 2>/dev/null)"
  done
  [ -d "$HOME/.m2/repository" ]; tool_line "maven cache" $? "$HOME/.m2, shared; lein fetches what a run lacks"
  if [ -n "$pw_dir" ]; then
    if pw_ok scripts/e2e/node_modules; then
      tool_line playwright 0 "$(node -p 'require(require("path").resolve(process.argv[1], "package.json")).version' scripts/e2e/node_modules/playwright 2>/dev/null)"
      c="$(pw_chromium scripts/e2e/node_modules)"
      [ -n "$c" ]; tool_line chromium $? "${c:-run scripts/agent-setup.sh}"
    else
      tool_line playwright 1 "run scripts/agent-setup.sh"
      tool_line chromium 1 "needs Playwright first"
    fi
  fi
fi

# --- Cline's guard and global rule -------------------------------------------------------
# plan-agent-harness.md, "Rows 3 and 11" and "Row 12". The plugin is ~/.cline/plugins/orcpub-guard.js;
# its parts and the canary sit in ~/.cline/orcpub-guard/, where Cline does not load them as plugins.
# The owner's off switch is renaming the plugin file: then nothing here reinstalls it.
CL_PLUGIN="$HOME/.cline/plugins/orcpub-guard.js"
CL_PARTS="$HOME/.cline/orcpub-guard"
CL_RULE="$HOME/Documents/Cline/Rules/orcpub.md"
CL_FILES="scripts/cline/orcpub-guard-alive.js:$CL_PARTS/orcpub-guard-alive.js
scripts/cline/orcpub-guard-reminders.js:$CL_PARTS/orcpub-guard-reminders.js
scripts/cline/orcpub-guard.js:$CL_PLUGIN
scripts/cline/global-rule.md:$CL_RULE"
kb_src() {  # <path>   the agents/develop copy: the working tree on agents/develop itself
  if [ "$branch" = "$KB" ]; then cat "$1"; else git show "$KB_REF:$1"; fi
}
cline_switched_off() {
  [ ! -e "$CL_PLUGIN" ] && compgen -G "$HOME/.cline/plugins/orcpub-guard*" >/dev/null
}
cline_current() {
  local pair
  while IFS= read -r pair; do
    [ -f "${pair#*:}" ] && kb_src "${pair%%:*}" 2>/dev/null | cmp -s - "${pair#*:}" || return 1
  done <<<"$CL_FILES"
}
cline_last_ran() {  # prints the canary's time, or "never"
  local t="" _r=""
  [ -f "$CL_PARTS/alive" ] && read -r t _r < "$CL_PARTS/alive"
  if [[ "$t" =~ ^[0-9]+$ ]]; then date -d "@$t" '+%Y-%m-%d %H:%M:%S %Z'; else echo never; fi
}
cline_canary() {  # the canary lines for an installed, current plugin
  local t="" h="" a="" now want
  [ -f "$CL_PARTS/alive" ] && read -r t h a < "$CL_PARTS/alive"
  now=$(date +%s)
  want=$(sha256sum "$CL_PLUGIN" | cut -d' ' -f1)
  if [[ "$t" =~ ^[0-9]+$ ]] && [ "$h" = "$want" ] && [ $((now - t)) -le 600 ] && [ $((t - now)) -le 60 ]; then
    printf '%s\n' "Cline guard: active."
    [ "$a" = commands-auto-approve-on ] && printf '%s\n' "Cline's command auto-approve is on, so the guard can only block, never ask: turn off Execute commands in Cline's Auto-approve menu."
  else
    printf '%s\n' "CLINE GUARD DID NOT RUN THIS TASK (last ran: $(cline_last_ran)). Make no commit or push. Tell the owner first: plugins may be off, Cline may have updated, or the plugin failed (Cline output log)."
  fi
  return 0
}
cline_install() {  # installs or updates every guard file; prints the one result line
  local pair src dst new had=0 changed=0
  [ -e "$CL_PLUGIN" ] && had=1
  if cline_switched_off; then
    printf '%s\n' "CLINE GUARD DID NOT RUN THIS TASK (switched off: $(compgen -G "$HOME/.cline/plugins/orcpub-guard*" | head -1) is renamed, so it was not reinstalled). Make no commit or push. Tell the owner first."
    return 1
  fi
  while IFS= read -r pair; do
    src="${pair%%:*}"; dst="${pair#*:}"
    mkdir -p "$(dirname "$dst")" || return 1
    new="$(dirname "$dst")/.$(basename "$dst").new.$$"  # no .js ending: Cline never loads it
    if ! kb_src "$src" >"$new" 2>/dev/null || [ ! -s "$new" ]; then
      rm -f "$new"
      printf '%s\n' "CLINE GUARD DID NOT RUN THIS TASK (not installed: could not read $src from $KB_REF). Make no commit or push. Tell the owner first."
      return 1
    fi
    if [ -f "$dst" ] && cmp -s "$new" "$dst"; then rm -f "$new"
    else mv "$new" "$dst" && changed=1; fi
  done <<<"$CL_FILES"
  if [ $had -eq 0 ]; then
    printf '%s\n' "Cline guard installed; it starts with your next task. Say so in your first reply."
  elif [ $changed -eq 1 ]; then
    printf '%s\n' "Cline guard updated; the new version starts with your next task."
  else
    cline_canary
  fi
}
CLINE_OUT=""
[ $CLINE -eq 1 ] && CLINE_OUT="$(cline_install)"

if [ $SESSION -eq 1 ]; then
  [ $ENTRY_WRITTEN -eq 1 ] && printf '%s\n' "agent-setup: CLAUDE.md in $(pwd) was missing or out of date and has just been written. It was not loaded at session start: read it now (it holds the project's MUST FOLLOW rules)."
  exit 0
fi

# --- verify rather than assume ---------------------------------------------------------
if [ -x scripts/check-docs.sh ] && git ls-files --error-unmatch docs >/dev/null 2>&1; then
  if scripts/check-docs.sh >/dev/null 2>&1; then
    say "  docs check:      CLEAN"
  else
    say "  docs check:      ISSUES -- run scripts/check-docs.sh"
  fi
fi

# --- orientation -----------------------------------------------------------------------
# Pointers only. Everything factual lives in the KB; restating it here would create a
# second copy that drifts.
say ""
say "  Read these before working (no checkout needed):"
say ""
[ -n "$branch" ] && [ $on_kb -eq 0 ] && say "    git show $KB_REF:branches/$branch.md   # this branch's handoff, if it has one"
say "    git show $KB_REF:BRANCH.md                          # project-wide state and plan"
say "    git show $KB_REF:docs/kb/README.md                  # the KB index"
say "    git show $KB_REF:docs/kb/documentation-discipline.md # how findings get recorded"
say "    git ls-tree -r $KB_REF --name-only docs/kb/         # everything available"
say ""
say "  Write findings to $KB (docs/kb/), never to a code branch. Index them in"
say "  docs/kb/README.md or check-docs.sh fails the commit."
say ""
if [ -f scripts/clj-grep.py ]; then
  say "  Grepping Clojure: use scripts/clj-grep.py, not grep. 27 subclasses in"
  say "  classes.cljc are #_ discarded and a plain grep reports them as live."
  say ""
fi
if [ $CHECK_ONLY -eq 1 ]; then
  if [ $ENTRY_OK -eq 1 ]; then echo "Claude entry point: current."
  else echo "Claude entry point: missing or out of date; run scripts/agent-setup.sh."; fi
  if [ ! -e "$CL_PLUGIN" ]; then echo "Cline guard: not installed (run agent-setup.sh --cline if you use Cline)."
  elif ! cline_current; then echo "Cline guard: out of date; run agent-setup.sh --cline."
  elif [ "$(cline_last_ran)" = never ]; then echo "Cline guard: installed, never ran."
  else echo "Cline guard: installed, last ran $(cline_last_ran)."; fi
  [ $ENTRY_OK -eq 1 ] || exit 1
  [ -n "$drift" ] && exit 1
fi
# Last, so it is the line a Cline task reads before anything else it must act on.
[ -n "$CLINE_OUT" ] && printf '%s\n' "$CLINE_OUT"
exit 0
