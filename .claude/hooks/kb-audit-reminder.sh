#!/usr/bin/env bash
# Stop hook: asks the agent to document code it just changed when no doc changed with it.
#
# Finds the window and the worktrees, then runs scripts/kb-audit.sh --stop from
# origin/agents/develop (git show, as fetched; code checkouts have no copy of the script), which
# judges them and words the reminder. Window: the last 30 minutes, and not before the session
# began. Worktrees: the session's own checkout, plus each worktree of this clone whose path
# appears in the session transcript (GOTCHA: naming a path in the chat is enough to include it).
#
# Speaks to the agent, not the person: a gap becomes {"decision":"block","reason":...}, which
# Claude Code hands to the agent as one more instruction before the turn ends; a check that could
# not run becomes a systemMessage the person sees, never silence. Silent when the stop was already
# caused by this hook (stop_hook_active), so it can never loop. See docs/kb/agent-hooks.md.
set -uo pipefail
input=$(cat)
field() { printf '%s' "$input" | jq -r "$1" 2>/dev/null; }
[ "$(field '.stop_hook_active // false')" = "true" ] && exit 0
transcript=$(field '.transcript_path // ""')
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0

now=$(date +%s)
since=$(( now - 1800 ))
if [ -n "$transcript" ] && [ -f "$transcript" ]; then
  first=$(head -c 20000 "$transcript" | grep -m1 -oE '"timestamp":"[^"]+"' | cut -d'"' -f4)
  started=$(date -d "$first" +%s 2>/dev/null || echo 0)
  [ "$started" -gt "$since" ] && since=$started
fi

dirs=$(git rev-parse --show-toplevel)
if [ -n "$transcript" ] && [ -f "$transcript" ]; then
  for w in $(git worktree list --porcelain 2>/dev/null | awk '/^worktree /{print $2}'); do
    [ "$w" = "$dirs" ] && continue
    grep -qE "$(printf '%s' "$w" | sed 's/[.[\*^$]/\\&/g')([/\" ';&|)]|$)" "$transcript" 2>/dev/null || continue
    dirs="$dirs"$'\n'"$w"
  done
fi

mapfile -t dirlist <<< "$dirs"
script=$(git show origin/agents/develop:scripts/kb-audit.sh 2>/dev/null)
if [ -z "$script" ]; then
  jq -n '{systemMessage: "KB check skipped: origin/agents/develop:scripts/kb-audit.sh is missing here; run git fetch origin."}'
  exit 0
fi
err=$(mktemp)
text=$(printf '%s\n' "$script" | bash -s -- --stop --since "$since" "${dirlist[@]}" 2>"$err")
rc=$?
msg=$(head -c 300 "$err"); rm -f "$err"
if [ "$rc" -eq 1 ] && [ -n "$text" ]; then
  jq -n --arg r "$text" '{decision: "block", reason: $r}'
elif [ "$rc" -ne 0 ]; then
  jq -n --arg m "KB check failed (kb-audit.sh --stop exit $rc): $msg" '{systemMessage: $m}'
fi
exit 0
