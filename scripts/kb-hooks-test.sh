#!/usr/bin/env bash
# scripts/kb-hooks-test.sh: replays the two Claude KB hooks (.claude/hooks/kb-doc-reminder.sh,
# kb-audit-reminder.sh) on throwaway repos shaped like a code checkout: no scripts/kb-audit.sh in
# the working tree, the script only on origin/agents/develop. Spec: docs/kb/plan-agent-harness.md,
# "Row 10: Claude wrappers".
#   --record [hooks-dir]  print each case's input and output, paths shown as $T, for diffing two
#                         versions of the hooks (default hooks dir: this checkout's .claude/hooks)
#   --check               assert the wrappers' behaviour, including the cases only they handle;
#                         prints one line per case and exits 1 on any failure
# kb-audit.sh comes from this checkout's scripts/. Needs git, jq and coreutils.
set -uo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
KBAUDIT="$ROOT/scripts/kb-audit.sh"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
OLD=1200000000

# git_at epoch repo args...: runs git in repo with author and committer dates fixed to epoch.
git_at() { local e="$1" r="$2"; shift 2; GIT_AUTHOR_DATE="$e +0000" GIT_COMMITTER_DATE="$e +0000" git -C "$r" "$@"; }

# new_repo path: makes a repo with one empty base commit and an origin/agents/develop ref holding
# only scripts/kb-audit.sh (dated long ago, so it never silences a check); prints nothing.
new_repo() {
  local r="$1" blob tree sub c
  git init -q "$r"
  git -C "$r" config user.email test@example.com; git -C "$r" config user.name test
  git -C "$r" config commit.gpgsign false
  git_at $OLD "$r" commit -q --allow-empty -m base
  blob=$(git -C "$r" hash-object -w "$KBAUDIT")
  sub=$(printf '100644 blob %s\tkb-audit.sh\n' "$blob" | git -C "$r" mktree)
  tree=$(printf '040000 tree %s\tscripts\n' "$sub" | git -C "$r" mktree)
  c=$(GIT_AUTHOR_DATE="$OLD +0000" GIT_COMMITTER_DATE="$OLD +0000" git -C "$r" commit-tree "$tree" -m kb)
  git -C "$r" update-ref refs/remotes/origin/agents/develop "$c"
}

# push_repo path kind: a feature branch tracking integration with one commit adding src/a.txt, plus
# docs/d.txt when kind is docs; prints nothing.
push_repo() {
  new_repo "$1"
  git -C "$1" branch -q integration
  git -C "$1" checkout -q -b feature
  git -C "$1" branch -q -u integration
  mkdir -p "$1/src"; printf 'x\n' > "$1/src/a.txt"
  [ "$2" = docs ] && { mkdir -p "$1/docs"; printf 'd\n' > "$1/docs/d.txt"; }
  git -C "$1" add src docs 2>/dev/null; git -C "$1" add src
  git_at $((OLD + 1)) "$1" commit -q -m "add code"
}

# stop_repo path kind: a repo with an old commit; kind dirty adds an uncommitted src/late.txt.
stop_repo() {
  new_repo "$1"
  [ "$2" = dirty ] && { mkdir -p "$1/src"; printf 'late\n' > "$1/src/late.txt"; }
  return 0
}

# run hook input [project-dir]: runs the hook from HOOKS with input on stdin (and
# CLAUDE_PROJECT_DIR when given), from $T/elsewhere; prints its stdout with $T for the temp path.
run() {
  mkdir -p "$T/elsewhere"
  (cd "$T/elsewhere" && if [ -n "${3:-}" ]; then CLAUDE_PROJECT_DIR="$3" "$HOOKS/$1"; else "$HOOKS/$1"; fi) < <(printf '%s' "$2") 2>&1 | sed "s#$T#\$T#g"
}

push_in() { printf '{"tool_name":"Bash","tool_input":{"command":"%s"},"cwd":"%s"}' "$1" "$2"; }
STOP_IN='{"stop_hook_active":false,"transcript_path":""}'

push_repo "$T/r1" code; push_repo "$T/r2" docs
stop_repo "$T/r3" dirty; stop_repo "$T/r4" clean

case "${1:-}" in
  --record)
    HOOKS="${2:-$ROOT/.claude/hooks}"
    for c in "1|push with a code-only commit|kb-doc-reminder.sh|$(push_in 'git push' "$T/r1")|" \
             "2|push with docs|kb-doc-reminder.sh|$(push_in 'git push' "$T/r2")|" \
             "3|Stop with a dirty src/ file|kb-audit-reminder.sh|$STOP_IN|$T/r3" \
             "4|Stop with a clean tree|kb-audit-reminder.sh|$STOP_IN|$T/r4"; do
      IFS='|' read -r n name hook inp proj <<< "$c"
      printf '=== case %s: %s (%s)\n' "$n" "$name" "$hook"
      run "$hook" "$inp" "$proj"; echo
    done
    ;;
  --check)
    HOOKS="${HOOKS:-$ROOT/.claude/hooks}"
    fail=0
    # expect n name pattern output: pattern "" means the output must be empty.
    expect() {
      if { [ -z "$3" ] && [ -z "$4" ]; } || { [ -n "$3" ] && printf '%s' "$4" | grep -qF -- "$3"; }; then
        echo "PASS $1 $2"; else echo "FAIL $1 $2: got: ${4:0:200}"; fail=1; fi
    }
    expect 1 "push, code only: reminds, ends with the skill" 'How: the write-agents-develop skill.' "$(run kb-doc-reminder.sh "$(push_in 'git push' "$T/r1")")"
    expect 2 "push with docs: silent" "" "$(run kb-doc-reminder.sh "$(push_in 'git push' "$T/r2")")"
    expect 3 "Stop, dirty src/: blocks" '"decision": "block"' "$(run kb-audit-reminder.sh "$STOP_IN" "$T/r3")"
    expect 4 "Stop, clean tree: silent" "" "$(run kb-audit-reminder.sh "$STOP_IN" "$T/r4")"
    expect 5 "push via git -C from another folder: audits the pushed repo" 'KB REMINDER' "$(run kb-doc-reminder.sh "$(push_in "git -C $T/r1 push" "$T/elsewhere")")"
    git -C "$T/r1" update-ref -d refs/remotes/origin/agents/develop
    git -C "$T/r3" update-ref -d refs/remotes/origin/agents/develop
    expect 6 "push, no agents/develop ref: says so" 'KB check skipped' "$(run kb-doc-reminder.sh "$(push_in 'git push' "$T/r1")")"
    expect 7 "Stop, no agents/develop ref: says so" 'KB check skipped' "$(run kb-audit-reminder.sh "$STOP_IN" "$T/r3")"
    exit $fail
    ;;
  *) echo "usage: kb-hooks-test.sh --record [hooks-dir] | --check" >&2; exit 2 ;;
esac
