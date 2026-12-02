#!/usr/bin/env bash
# Stop hook: at most once an hour per session, asks the agent to record what it learned.
# A session an area of docs/kb/expertise-areas.md covers (the same matching as expertise.sh, which
# it runs) is asked to add to the KB pages that area names; a session no area covers is asked to
# add one. A covered area over LIMIT bytes is named with the graduation steps: several areas can fit
# one session, and past ~9 KB expertise.sh only names them, so new agents miss them.
# See docs/kb/expertise-chats.md, "Graduating a file that has grown".
LIMIT=2560
input=$(cat)
read -r id active cwd < <(printf '%s' "$input" | python3 -c '
import json, sys
d = json.load(sys.stdin)
print(d.get("session_id", ""), d.get("stop_hook_active", False), d.get("cwd", "") or ".")')
[ "$active" = "False" ] && [ -n "$id" ] || exit 0
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p ~/.claude/expertise 2>/dev/null
stamp=~/.claude/expertise/.nudged-$id
[ -n "$(find "$stamp" -mmin -60 2>/dev/null)" ] && exit 0
touch "$stamp"
covered=$(printf '%s' "$input" | bash "$here/expertise.sh" 2>/dev/null)
if [ -n "$covered" ]; then
  echo "Anything from the last hour worth keeping? Add owner corrections, failed approaches and traps to the KB on agents/develop: the area's section of docs/kb/expertise-areas.md if every session here must see it at start, otherwise the KB page the area points to. If nothing, carry on." >&2
  printf '%s' "$input" | EXPERTISE_PATHS=1 bash "$here/expertise.sh" 2>/dev/null | while read -r bytes area; do
    [ "${bytes:-0}" -gt "$LIMIT" ] 2>/dev/null || continue
    echo "The expertise area \"$area\" (docs/kb/expertise-areas.md) is $((bytes / 1024)) KB, over the 2.5 KB an area may use (several load together, and past ~9 KB they are only named, so new agents miss them). Graduate it before you finish: move closed or stable entries WORD FOR WORD into the KB page they belong to on agents/develop, leave a one-line pointer in their place, check every moved line with check-claims.py quote checks, and keep the match lines and live traps. Never summarise. Steps: docs/kb/expertise-chats.md, \"Graduating a file that has grown\"." >&2
  done
else
  branch=$(git -C "$cwd" branch --show-current 2>/dev/null)
  folder=$(basename "$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null || echo "$cwd")")
  echo "No expertise area covers this session (folder $folder, branch ${branch:-none}). If this chat learned anything another agent would need (owner corrections, traps, how an area works), write it into the KB page it concerns on agents/develop, and add an area to docs/kb/expertise-areas.md (branches: or dirs: lines, a few lines of what every session must know, pointers) if sessions here should load it at start. If nothing, carry on." >&2
fi
exit 2
