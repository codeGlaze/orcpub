#!/usr/bin/env bash
# Makes one benchmark run's worktree and run folder, and checks the starting state before the
# agent sees it, so a setup failure is never scored as an agent failure.
#
# Usage: bash docs/kb/benchmark/setup.sh <task-dir> <worktree> <run-dir>
#   <worktree>  a new path, named orcpub-cline-bench-<task> (plan, "Several agents at once")
#   <run-dir>   where the brief, base.txt and later the run's outputs go (outside the worktree)
# Makes a detached worktree at the task's pinned rev, applies its plant (uncommitted: no branch,
# no commit), records the planted tree id in base.txt, runs the task's setup_verify commands,
# adds the worktree to the guard's task roots (~/.cline/orcpub-guard/task-roots; BENCH_NO_ROOT=1
# skips it), and renders brief.md + brief-footer.txt into <run-dir>/brief.txt. Exit 1 on any failure.
set -euo pipefail

task_dir=$(cd "$1" && pwd); wt=$2; run_dir=$3
here=$(cd "$(dirname "$0")" && pwd)
repo=$(git -C "$here" rev-parse --path-format=absolute --git-common-dir)
field() { python3 -I -c 'import json,sys; v=json.load(open(sys.argv[1])).get(sys.argv[2]); print(json.dumps(v) if isinstance(v,(list,dict)) else (v or ""))' "$task_dir/task.json" "$1"; }

rev=$(field rev); plant=$(field plant); review=$(field review_diff)
[ -e "$wt" ] && { echo "setup: $wt already exists; remove it or pick a new run name" >&2; exit 1; }
mkdir -p "$run_dir"
[ -z "$(ls -A "$run_dir")" ] || { echo "setup: $run_dir is not empty" >&2; exit 1; }

git --git-dir="$repo" worktree add --detach -q "$wt" "$rev"
[ "$(git -C "$wt" rev-parse HEAD)" = "$rev" ] || { echo "setup: HEAD is not $rev" >&2; exit 1; }
[ -z "$(git -C "$wt" status --porcelain)" ] || { echo "setup: new worktree is not clean" >&2; exit 1; }

if [ -n "$plant" ]; then
  git -C "$wt" apply --check "$task_dir/$plant" && git -C "$wt" apply "$task_dir/$plant"
fi
# The planted state as a tree id, without a commit: the scorer diffs the agent's work against it.
idx=$(mktemp); GIT_INDEX_FILE=$idx git -C "$wt" read-tree HEAD
GIT_INDEX_FILE=$idx git -C "$wt" add -u
GIT_INDEX_FILE=$idx git -C "$wt" write-tree > "$run_dir/base.txt"; rm -f "$idx"

[ -n "$review" ] && cp "$task_dir/$review" "$run_dir/review.diff"

# Each setup_verify entry: {"cmd": [...], "expect": "pass"|"fail"}. BENCH_SKIP_VERIFY=1 is for
# selftest.py's break cases only; a real run always verifies.
[ "${BENCH_SKIP_VERIFY:-0}" = 1 ] || python3 -I - "$task_dir/task.json" "$wt" <<'PY'
import json, subprocess, sys
task, wt = json.load(open(sys.argv[1])), sys.argv[2]
for v in task.get("setup_verify", []):
    code = subprocess.run(v["cmd"], cwd=wt, capture_output=True).returncode
    if (code == 0) != (v["expect"] == "pass"):
        sys.exit(f"setup: verify {v['cmd']} exited {code}, expected {v['expect']}")
PY

# The guard lets runners and edits work in a task root even when Cline's window is on another folder.
if [ "${BENCH_NO_ROOT:-0}" != 1 ]; then
  roots="$HOME/.cline/orcpub-guard/task-roots"; wt_real=$(cd "$wt" && pwd -P)
  mkdir -p "$(dirname "$roots")"
  grep -qxF "$wt_real" "$roots" 2>/dev/null || echo "$wt_real" >> "$roots"
fi

sed -e "s#{WORKTREE}#$wt#g" -e "s#{RUN_DIR}#$run_dir#g" -e "s#{REV}#$rev#g" \
  "$task_dir/brief.md" "$here/brief-footer.txt" > "$run_dir/brief.txt"
echo "setup: $(basename "$task_dir") ready: worktree $wt at ${rev:0:9}, brief $run_dir/brief.txt"
