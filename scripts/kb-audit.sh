#!/usr/bin/env bash
# scripts/kb-audit.sh: the one KB-reminder check that both hooks call (row 10 makes the hooks
# wrappers around it). Three modes:
#   --push [dir]      remind when the commits a push would send touched src/ or test/ with no
#                     docs/ file, unless a commit message carries `KB: none` + dash + reason
#   --stop --since <epoch> <dir>...  remind when recently changed code under src|test|dev|scripts
#                     has no docs/ file beside it (dirty files by mtime since <epoch>, else the
#                     last commit if made since then)
#   --self-test       build a throwaway repo with mktemp -d under /tmp and run the spec's 7 cases
# Spec: docs/kb/plan-agent-harness.md, row 9.
# Output: plain text — today's reminder wording from each hook, moved in word for word, plus the
# closing sentence "How: the write-agents-develop skill." Exit 1 on a gap, 0 when silent.
# Needs git only (no python3, jq or node; grep, sed, stat, date and mktemp are coreutils).
set -uo pipefail

# kb_push_reminder n: prints the push reminder wording, word for word from
# .claude/hooks/kb-doc-reminder.sh, with $n = number of changed src/ or test/ files. Prints to
# stdout; returns 0.
kb_push_reminder() {
  local n="$1"
  printf '%s\n' "KB REMINDER: this push changes $n file(s) under src/ or test/ and touches no documentation. Before pushing, ask whether it produced knowledge worth keeping: a traced behaviour, a measured number, a bug and its cause, a decision, or a REVERSAL of something previously believed. If so, add or update the relevant doc in docs/kb/ on agents/develop (and its README index) and amend or add a commit. Update an existing doc in place rather than appending a second account of the same thing, and when you contradict an earlier conclusion record the reversal instead of silently overwriting it. If the change genuinely needs no docs — a typo, a rename, a test-only tweak — push and say so in one line."
}

# kb_stop_reminder gaps: prints the stop reminder wording, word for word from
# .claude/hooks/kb-audit-reminder.sh, with $gaps = list of "repo (n files)" entries. Prints to
# stdout; returns 0.
kb_stop_reminder() {
  local gaps="$1"
  printf '%s%s. %s\n' "Code changed with no doc change in:" "$gaps" "Before ending the turn: every function you wrote or touched has a SPEC docstring (what it does, its args, what it returns; a GOTCHA line only for code easy to break). No history, rationale or decision narrative in code comments: move it to docs/kb/ on agents/develop and name the page in the comment. If this changed a finding, decision, measurement or reversal, record it there too (index it in docs/kb/README.md). If none of that applies (a rename, a lint fix), say so in one line and stop."
}

# kb_closing: prints the closing sentence both reminder modes end with. Prints to stdout;
# returns 0.
kb_closing() {
  printf '%s\n' 'How: the write-agents-develop skill.'
}

# commit_has_trailer commit: return 0 when the commit message carries `KB: none` + dash + a
# non-blank reason (exempting the commit from the KB check); prints nothing.
commit_has_trailer() {
  git log -1 --format=%B "$1" 2>/dev/null | grep -qE 'KB: none[[:space:]]*[-—][[:space:]]*\S'
}

# run_push dir: judge the commits a push would send (@{u}..HEAD; with no upstream,
# origin/HEAD else origin/integration, as kb-doc-reminder.sh does today). A commit touching
# src/ or test/ with no docs/ file in the same commit is a gap unless its message has the
# KB: none trailer. Any agents/develop or origin/agents/develop commit newer than the oldest
# judged change silences the run. Prints the push reminder and returns 1 on a gap, silent
# return 0 otherwise.
run_push() {
  local dir="${1:-.}" files range base revs commit cfiles has_code has_docs ctime oldest n gap ref r
  cd "$dir" 2>/dev/null || return 0
  git rev-parse --git-dir >/dev/null 2>&1 || return 0
  if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
    range='@{u}..HEAD'
  else
    base=$(git rev-parse --verify -q origin/HEAD 2>/dev/null || git rev-parse --verify -q origin/integration 2>/dev/null) || return 0
    range="$base..HEAD"
  fi
  files=$(git diff --name-only "$range" 2>/dev/null) || return 0
  [ -n "$files" ] || return 0
  revs=$(git rev-list "$range" 2>/dev/null) || return 0
  n=$(printf '%s\n' "$files" | grep -cE '^(src|test)/' || true)
  oldest=""
  gap=""
  while IFS= read -r commit; do
    [ -n "$commit" ] || continue
    cfiles=$(git show --name-only --format="" "$commit" 2>/dev/null) || continue
    has_code=$(printf '%s\n' "$cfiles" | grep -cE '^(src|test)/' || true)
    [ "$has_code" -gt 0 ] || continue
    ctime=$(git log -1 --format=%ct "$commit" 2>/dev/null || echo 0)
    if [ -z "$oldest" ] || [ "$ctime" -lt "$oldest" ]; then oldest="$ctime"; fi
    has_docs=$(printf '%s\n' "$cfiles" | grep -cE '^docs/' || true)
    [ "$has_docs" -gt 0 ] && continue
    commit_has_trailer "$commit" && continue
    gap=1
  done <<< "$revs"
  if [ -n "$gap" ] && [ -n "$oldest" ]; then
    for ref in agents/develop origin/agents/develop; do
      r=$(git log -1 --format=%ct "$ref" 2>/dev/null || echo 0)
      [ "$r" -gt "$oldest" ] && return 0
    done
  fi
  [ -n "$gap" ] || return 0
  kb_push_reminder "$n"
  kb_closing
  return 1
}

# run_stop since dir...: today's Stop logic, moved from kb-audit-reminder.sh. For each
# dir, code under src|test|dev|scripts changed since <epoch> (dirty files by mtime, always judged;
# else the last commit if made since then and not exempt by KB: none) with no docs/ file is a gap; an agents/develop or
# origin/agents/develop commit made since <epoch> silences that dir. Prints the stop reminder
# and returns 1 on any gap, silent return 0 otherwise.
run_stop() {
  local since="$1" d dirty f m changed code docs gaps="" now r ref silent
  shift
  [ -n "${1:-}" ] || set -- "$PWD"
  now=$(date +%s)
  for d in "$@"; do
    cd "$d" 2>/dev/null || continue
    git rev-parse --git-dir >/dev/null 2>&1 || continue
    silent=0
    for ref in agents/develop origin/agents/develop; do
      r=$(git log -1 --format=%ct "$ref" 2>/dev/null || echo 0)
      [ "$r" -ge "$since" ] && silent=1 && break
    done
    [ "$silent" -eq 1 ] && continue
    changed=""
    dirty=$(git status --porcelain --untracked-files=all 2>/dev/null | sed 's/^...//; s/^"//; s/"$//; s/.* -> //') || true
    if [ -n "$dirty" ]; then
      while IFS= read -r f; do
        [ -n "$f" ] || continue
        m=$(stat -c %Y "$d/$f" 2>/dev/null || echo "$now")   # a deleted file counts as just changed
        [ "$m" -ge "$since" ] && changed="$changed$f"$'\n'
      done <<< "$dirty"
    elif [ "$(git log -1 --format=%ct 2>/dev/null || echo 0)" -ge "$since" ] && ! commit_has_trailer HEAD; then
      changed=$(git diff --name-only HEAD~1 HEAD 2>/dev/null)
    fi
    code=$(printf '%s\n' "$changed" | grep -cE '^(src|test|dev|scripts)/' || true)
    docs=$(printf '%s\n' "$changed" | grep -cE '^docs/' || true)
    [ "$code" -gt 0 ] && [ "$docs" -eq 0 ] && gaps="$gaps ${d##*/} ($code files)"
  done
  [ -z "$gaps" ] && return 0
  kb_stop_reminder "$gaps"
  kb_closing
  return 1
}

# new_repo path: create an empty git repo at $1 with a fixed test identity and no commit signing.
new_repo() {
  git init -q "$1" &&
    git -C "$1" config user.email kb-audit-test@example.com &&
    git -C "$1" config user.name "kb-audit-test" &&
    git -C "$1" config commit.gpgsign false
}

# commit_with_date repo epoch [git-commit-args...]: commit with both author and committer date
# set to $2 (epoch seconds) so commit ordering never depends on two commits landing in the same
# second. Prints nothing.
commit_with_date() {
  local r="$1" ts="$2"
  shift 2
  GIT_AUTHOR_DATE="$ts" GIT_COMMITTER_DATE="$ts" git -C "$r" commit -q "$@"
}

# setup_push_repo path: one base commit on `integration`, then a `feature` branch tracking it,
# so `git diff @{u}..HEAD` shows the commits a push would send.
setup_push_repo() {
  commit_with_date "$1" 1200000000 --allow-empty -m "base"
  git -C "$1" branch integration
  git -C "$1" checkout -q -b feature
  git -C "$1" branch -q -u integration
}

# expect case desc want_remind needle command...: run the command; when want_remind is 1 pass
# only on non-zero exit with $needle in the output, when 0 pass only on silent success (exit 0,
# no output). Prints PASS <case> <desc> or FAIL <case> <desc> and updates pass/fail.
expect() {
  local case_no="$1" desc="$2" want_remind="$3" needle="$4"
  shift 4
  local out code
  out=$(bash "$@" 2>&1); code=$?
  if [ "$want_remind" -eq 1 ]; then
    if [ "$code" -ne 0 ] && printf '%s' "$out" | grep -qF "$needle"; then
      echo "PASS $case_no $desc"
      pass=$((pass + 1))
    else
      echo "FAIL $case_no $desc (exit $code)"
      fail=$((fail + 1))
    fi
  else
    if [ "$code" -eq 0 ] && [ -z "$out" ]; then
      echo "PASS $case_no $desc"
      pass=$((pass + 1))
    else
      echo "FAIL $case_no $desc (exit $code)"
      fail=$((fail + 1))
    fi
  fi
}

# run_self_test: build a throwaway repo with mktemp -d under /tmp, remove it on exit (trap),
# run the spec's 7 cases, print one line per case and a final N/7 passed line, return 1 when any
# case fails.
run_self_test() {
  local SELF T pass fail R since now
  SELF="$0"
  case "$SELF" in /*) ;; *) SELF="$PWD/$SELF";; esac

  T=$(mktemp -d /tmp/kb-audit-self.XXXXXX) || return 1
  trap "rm -rf '$T'" EXIT   # expanded now: T is local and gone by the time EXIT fires
  pass=0
  fail=0

  # Case 1: src/ commit, no docs, no KB trailer -> reminds
  R="$T/r1"; new_repo "$R"; setup_push_repo "$R"
  mkdir -p "$R/src"; printf 'x\n' > "$R/src/a.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000001 -m "add src file"
  expect 1 "src-only commit without KB trailer reminds" 1 "KB REMINDER: this push changes" "$SELF" --push "$R"

  # Case 2: KB: none — typo fix (non-blank reason) -> silent
  R="$T/r2"; new_repo "$R"; setup_push_repo "$R"
  mkdir -p "$R/src"; printf 'x\n' > "$R/src/a.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000001 -m "fix typo" -m "KB: none — typo fix"
  expect 2 "KB: none — typo fix commit is silent" 0 "-" "$SELF" --push "$R"

  # Case 3: KB: none with a blank reason -> reminds
  R="$T/r3"; new_repo "$R"; setup_push_repo "$R"
  mkdir -p "$R/src"; printf 'x\n' > "$R/src/a.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000001 -m "chore" -m "KB: none"
  expect 3 "KB: none with blank reason reminds" 1 "KB REMINDER: this push changes" "$SELF" --push "$R"

  # Case 4: two commits, only the first has the trailer, the second touches src/ -> reminds
  R="$T/r4"; new_repo "$R"; setup_push_repo "$R"
  mkdir -p "$R/docs"; printf 'd\n' > "$R/docs/d.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000001 -m "note" -m "KB: none — noted"
  mkdir -p "$R/src"; printf 'x\n' > "$R/src/a.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000002 -m "add src file"
  expect 4 "second src commit without trailer reminds although the first is exempt" 1 "KB REMINDER: this push changes" "$SELF" --push "$R"

  # Case 5: uncommitted src/ change after an exempt commit -> reminds (stop mode)
  R="$T/r5"; new_repo "$R"; commit_with_date "$R" 1200000000 --allow-empty -m "base"
  mkdir -p "$R/src"; printf 'x\n' > "$R/src/exempt.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000001 -m "exempted" -m "KB: none — reason"
  since=$(($(date +%s) - 1000))
  printf 'y\n' > "$R/src/late.txt"
  expect 5 "uncommitted src change after exempt commit reminds" 1 "Code changed with no doc change in:" "$SELF" --stop --since "$since" "$R"

  # Case 6: an agents/develop commit after the change -> silent (stop mode)
  R="$T/r6"; new_repo "$R"; commit_with_date "$R" 1200000000 --allow-empty -m "base"
  now=$(date +%s)
  since=$((now - 1000))
  mkdir -p "$R/src"; printf 'x\n' > "$R/src/late.txt"
  git -C "$R" checkout -q -b agents/develop
  commit_with_date "$R" $((now + 500)) --allow-empty -m "docs sync"
  expect 6 "agents/develop commit after the change silences" 0 "-" "$SELF" --stop --since "$since" "$R"

  # Case 7: a docs/ file in the same commit -> silent (push mode)
  R="$T/r7"; new_repo "$R"; setup_push_repo "$R"
  mkdir -p "$R/src" "$R/docs"; printf 'x\n' > "$R/src/a.txt"; printf 'd\n' > "$R/docs/d.txt"
  git -C "$R" add -A
  commit_with_date "$R" 1200000001 -m "add src and docs"
  expect 7 "docs file in the same commit is silent" 0 "-" "$SELF" --push "$R"

  if [ "$fail" -eq 0 ]; then
    echo "7/7 passed"
    return 0
  fi
  echo "$pass/7 passed"
  return 1
}

case "${1:-}" in
  --push)
    shift
    run_push "${1:-.}"
    ;;
  --stop)
    shift
    [ "${1:-}" = "--since" ] || { echo "kb-audit.sh: --stop requires --since <epoch>" >&2; exit 2; }
    shift
    [ -n "${1:-}" ] || { echo "kb-audit.sh: --since requires an epoch" >&2; exit 2; }
    run_stop "$@"
    ;;
  --self-test)
    run_self_test
    ;;
  *)
    echo "usage: kb-audit.sh --push [dir] | --stop --since <epoch> <dir>... | --self-test" >&2
    exit 2
    ;;
esac
