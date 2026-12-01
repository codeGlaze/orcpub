#!/usr/bin/env bash
# Stop hook, advisory: when this session's transcript passes a size threshold, hands the agent a
# notice (stderr, exit 2: the VS Code panel does not show systemMessage) to relay to the user to finish the current unit of work and start a fresh chat with a handoff. Never blocks,
# commits or pushes. Threshold: HANDOFF_NUDGE_BYTES (default 1500000); it repeats only after the
# transcript grows by another HANDOFF_NUDGE_STEP bytes (default 500000).
in=$(cat)
t=$(jq -r '.transcript_path // empty' <<<"$in"); id=$(jq -r '.session_id // "x"' <<<"$in")
[ -n "$t" ] && [ -f "$t" ] || exit 0
size=$(stat -c %s "$t"); limit=${HANDOFF_NUDGE_BYTES:-1500000}; step=${HANDOFF_NUDGE_STEP:-500000}
[ "$size" -ge "$limit" ] || exit 0
mark="$HOME/.claude/hooks/.handoff-nudge-$id"; last=$(cat "$mark" 2>/dev/null || echo 0)
[ "$size" -ge $((last + step)) ] || exit 0
echo "$size" > "$mark"
mb=$(awk "BEGIN{printf \"%.1f\", $size/1000000}")
msg="Tell the owner in one line: this chat is long (${mb} MB transcript) and every call re-sends it. Then finish the current unit of work, then ask for a handoff (verified findings, branch and commit state, open decisions, next step; link KB pages instead of repeating them) and continue in a new chat."
echo "$msg" >&2
exit 2
