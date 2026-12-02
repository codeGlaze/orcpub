#!/usr/bin/env bash
# Stop hook: at most once an hour per session, asks the agent to record what it learned.
# A session an expertise file covers (the same matching as expertise.sh, which it runs) is asked to
# add to it; a session no file covers is asked to start one. A covered file over LIMIT bytes is
# named with the graduation steps: past ~9 KB expertise.sh only names a file, so new agents miss it.
# See docs/kb/expertise-chats.md, "Graduating a file that has grown".
LIMIT=8192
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
  echo "Anything from the last hour worth keeping? Add owner corrections, failed approaches and traps to the expertise file that covers this area (add your own session: line), shared findings to the KB. If nothing, carry on." >&2
  printf '%s' "$input" | EXPERTISE_PATHS=1 bash "$here/expertise.sh" 2>/dev/null | while read -r bytes path; do
    [ "${bytes:-0}" -gt "$LIMIT" ] 2>/dev/null || continue
    echo "$path is $((bytes / 1024)) KB, over the 8 KB that loads at session start (a bigger file is only named, so new agents miss it). Graduate it before you finish: move closed or stable entries WORD FOR WORD into the KB page they belong to on agents/develop, leave a one-line pointer in their place, check every moved line with check-claims.py quote checks, and keep Start here and live traps. Never summarise. Steps: docs/kb/expertise-chats.md, \"Graduating a file that has grown\"." >&2
  done
else
  branch=$(git -C "$cwd" branch --show-current 2>/dev/null)
  folder=$(basename "$(git -C "$cwd" rev-parse --show-toplevel 2>/dev/null || echo "$cwd")")
  echo "No expertise file covers this area (folder $folder, branch ${branch:-none}). If this chat learned anything another agent would need (owner corrections, traps, how an area works), start ~/.claude/expertise/<area>.md with session:, branches: or dirs: lines (docs/kb/expertise-chats.md). If nothing, carry on." >&2
fi
exit 2
