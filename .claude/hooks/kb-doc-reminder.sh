#!/usr/bin/env bash
# PreToolUse(Bash) — advisory only, never blocks.
#
# Fires on `git push`, finds the repository being pushed, and runs scripts/kb-audit.sh --push
# there from origin/agents/develop (git show, as fetched; code checkouts have no copy of the
# script). The script judges what is ABOUT to be pushed and words the reminder; this hook passes
# it on as additionalContext. Non-obvious findings, reversals and traced behaviour are the whole
# value of this repo's KB; a push with none of that recorded is usually an oversight. A check that
# could not run is said in additionalContext too, never dropped.
#
# Deliberately a reminder and not a gate: plenty of pushes legitimately need no docs (a typo, a
# test-only fix), and a hook that blocks those would just train people to work around it.

input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // ""' 2>/dev/null)

printf '%s' "$cmd" | grep -qE 'git( +-C +[^ ]+)? +push' || exit 0
# Run where the push runs: `git -C DIR push`, or `cd DIR && ... git push`, else the session's cwd.
# GOTCHA: a session works in several worktrees; the session's own checkout is often not the one pushed.
dir=$(printf '%s' "$input" | jq -r '.cwd // ""' 2>/dev/null)
target=$(printf '%s' "$cmd" | sed -nE 's/.*git +-C +"?([^" ]+)"? +push.*/\1/p' | tail -1)
[ -n "$target" ] || target=$(printf '%s' "$cmd" | sed -nE 's/(^|.*[;&|] *)cd +"?([^"; &|]+)"? *(&&|;).*git push.*/\2/p' | tail -1)
if [ -n "$target" ]; then case "$target" in /*) dir="$target" ;; *) dir="$dir/$target" ;; esac; fi
[ -n "$dir" ] && cd "$dir" 2>/dev/null
git rev-parse --git-dir >/dev/null 2>&1 || exit 0

# say text: prints text as this hook's additionalContext JSON; returns 0.
say() { jq -n --arg t "$1" '{hookSpecificOutput: {hookEventName: "PreToolUse", additionalContext: $t}}'; }

script=$(git show origin/agents/develop:scripts/kb-audit.sh 2>/dev/null)
if [ -z "$script" ]; then
  say "KB check skipped: origin/agents/develop:scripts/kb-audit.sh is missing here; run git fetch origin."
  exit 0
fi
err=$(mktemp)
text=$(printf '%s\n' "$script" | bash -s -- --push "$(pwd)" 2>"$err")
rc=$?
msg=$(head -c 300 "$err"); rm -f "$err"
if [ "$rc" -eq 1 ] && [ -n "$text" ]; then
  say "$text"
elif [ "$rc" -ne 0 ]; then
  say "KB check failed (kb-audit.sh --push exit $rc): $msg"
fi
exit 0
