#!/usr/bin/env bash
# Stop hook, advisory: when this session's context passes a token threshold, hands the agent a
# notice (stderr, exit 2: the VS Code panel does not show systemMessage) to finish the current unit
# of work and start a fresh chat with a handoff. Never blocks, commits or pushes. Context = a reply's
# input + cache_read + cache_creation tokens, so it drops after a summary (file size never does).
# Fires when the last reply's context exceeds the first reply's (the ~64k every chat loads before
# work) by HANDOFF_NUDGE_TOKENS (default 150000); repeats every HANDOFF_NUDGE_STEP (50000).
# Silent when stop_hook_active is set, so it cannot loop with another Stop hook's exit 2.
in=$(cat)
[ "$(jq -r '.stop_hook_active // false' <<<"$in")" = "true" ] && exit 0
t=$(jq -r '.transcript_path // empty' <<<"$in"); id=$(jq -r '.session_id // "x"' <<<"$in")
[ -n "$t" ] && [ -f "$t" ] || exit 0
ctx='.message.usage | (.input_tokens // 0) + (.cache_read_input_tokens // 0) + (.cache_creation_input_tokens // 0)'
tok=$(tac "$t" | grep -m1 '"usage"' | jq -r "$ctx" 2>/dev/null)
start=$(grep -m1 '"usage"' "$t" | jq -r "$ctx" 2>/dev/null)
[[ "$tok" =~ ^[0-9]+$ ]] || exit 0
[[ "$start" =~ ^[0-9]+$ ]] || start=0
tok=$((tok - start))
limit=${HANDOFF_NUDGE_TOKENS:-150000}; step=${HANDOFF_NUDGE_STEP:-50000}
mkdir -p "$HOME/.claude/hooks" 2>/dev/null
mark="$HOME/.claude/hooks/.handoff-nudge-$id"
if [ "$tok" -lt "$limit" ]; then rm -f "$mark"; exit 0; fi
last=$(cat "$mark" 2>/dev/null || echo 0)
[ "$last" -eq 0 ] || [ "$tok" -ge $((last + step)) ] || exit 0
echo "$tok" > "$mark"
k=$((tok / 1000))
echo "Tell the owner in one line: this chat is long (${k}k tokens of context added since it started) and every call re-sends it. Then finish the current unit of work, capture what is worth keeping (the capture-knowledge skill), then ask for a handoff (verified findings, branch and commit state, open decisions, next step; link KB pages instead of repeating them) and continue in a new chat." >&2
exit 2
