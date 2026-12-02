#!/usr/bin/env bash
# PreToolUse on Read: refuses reading a screenshot or mockup image back into the chat. Agents check
# shots by measuring the page; the images are for the owner's review. A deliberate look reads a
# thumbnail of at most 600px from a look/ folder (scripts/design/look-thumb.js), which passes.
# Only image paths that name shots, screenshots, mockups, reviews or captures are refused; any other
# image (an owner-supplied asset, an icon) and every non-image Read pass. Skill: screenshots.
in=$(cat)
shopt -s nocasematch
case "$in" in *.png\"*|*.jpg\"*|*.jpeg\"*|*.webp\"*) ;; *) exit 0 ;; esac
f=$(jq -r '.tool_input.file_path // empty' <<<"$in")
lower=${f,,}
case "$lower" in *.png|*.jpg|*.jpeg|*.webp) ;; *) exit 0 ;; esac
case "/$lower" in */look/*) exit 0 ;; esac
[[ "/$lower" =~ /(shots?|screenshots?|mockups?|reviews?|captures?)[^/]*/|/(shot|screenshot|mockup|capture)[^/]*$ ]] || exit 0
jq -n --arg f "$f" '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny",
  permissionDecisionReason: ("Not reading " + $f + " back: a shot read into the chat costs far more than measuring it, and it is re-sent on every later call. Check it by measuring the page (sizes, overlaps, pixel stats, as scripts/design/pdf-options-mockups.js does) and send shots to the owner on a review page. To judge a design by eye on purpose, make a thumbnail of at most 600px with scripts/design/look-thumb.js (it writes into a look/ folder) and read that. Skill: screenshots.")}}'
exit 0
