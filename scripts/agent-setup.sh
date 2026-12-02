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
# --check       verify only, change nothing. Exits 1 when ~/.claude/settings.json registers a
#               hook that runs this repo's tooling (tested locally, not promoted).
# --hooks-only  arm the git hooks from the local copy of agents/develop and stop: no fetch,
#               no tooling, no output beyond one line. What setup-hooks.sh calls.
# --session     everything but the fetch, silently: tooling, CLAUDE.md and the git hooks from
#               the local agents/develop ref. What the SessionStart hook calls. Prints one line
#               telling the agent to read CLAUDE.md when it had to create or refresh it.

set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1

CHECK_ONLY=0
HOOKS_ONLY=0
SESSION=0
case "${1:-}" in
  --check) CHECK_ONLY=1 ;;
  --hooks-only) HOOKS_ONLY=1 ;;
  --session) SESSION=1 ;;
esac
ENTRY_WRITTEN=0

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
entry_point() {
  printf '%s\n' "$GEN_MARK"
  git show "$KB_REF:CLAUDE.md" | while IFS= read -r line; do
    if [ "$line" = "@BRANCH.md" ]; then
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
  say "  entry point:     already on $KB, CLAUDE.md is tracked here"
elif ! git check-ignore -q CLAUDE.md 2>/dev/null; then
  say "  entry point:     SKIPPED -- this branch does not gitignore /CLAUDE.md."
  say "                   Copying it here would leave a file 'git add -A' can commit."
  say "                   Add '/CLAUDE.md' to .gitignore on this branch, then re-run."
elif [ -f CLAUDE.md ] && ! head -1 CLAUDE.md | grep -qF "$GEN_MARK"; then
  say "  entry point:     CLAUDE.md here was not made by this script, left alone"
  say "                   (delete it and re-run to get the generated one)"
elif [ -f CLAUDE.md ] && entry_point 2>/dev/null | cmp -s - CLAUDE.md; then
  say "  entry point:     CLAUDE.md current (AGENTS.md, BRANCH.md and the branch handoff inlined)"
elif [ $CHECK_ONLY -eq 1 ]; then
  say "  entry point:     $([ -f CLAUDE.md ] && echo 'STALE' || echo 'MISSING') -- run without --check"
elif entry_point > CLAUDE.md.new 2>/dev/null && [ -s CLAUDE.md.new ]; then
  mv CLAUDE.md.new CLAUDE.md
  ENTRY_WRITTEN=1
  say "  entry point:     CLAUDE.md from $KB_REF, imports inlined ($(wc -l < CLAUDE.md | tr -d ' ') lines, gitignored)"
else
  rm -f CLAUDE.md.new
  say "  entry point:     FAILED to build CLAUDE.md from $KB_REF"
fi

# --- AGENTS.md and BRANCH.md, for agents that read those rather than CLAUDE.md ----------
# Plain gitignored copies (CLAUDE.md already inlines both). A tracked or hand-made one is left alone.
if [ $on_kb -eq 0 ]; then
  for f in AGENTS.md BRANCH.md; do
    if ! local_ignore "/$f" "$f"; then
      say "  $(printf '%-16s' "$f:") tracked on this branch, left alone"
    elif [ -f "$f" ] && ! head -1 "$f" | grep -qF "$GEN_MARK"; then
      say "  $(printf '%-16s' "$f:") not made by this script, left alone"
    elif [ -f "$f" ] && { printf '%s\n' "$GEN_MARK"; git show "$KB_REF:$f"; } | cmp -s - "$f"; then
      say "  $(printf '%-16s' "$f:") copy current (gitignored)"
    elif [ $CHECK_ONLY -eq 1 ]; then
      say "  $(printf '%-16s' "$f:") copy $([ -f "$f" ] && echo STALE || echo MISSING) -- run without --check"
    elif { printf '%s\n' "$GEN_MARK"; git show "$KB_REF:$f"; } > "$f.new" 2>/dev/null && [ -s "$f.new" ]; then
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
[ $CHECK_ONLY -eq 1 ] && [ -n "$drift" ] && exit 1
exit 0
