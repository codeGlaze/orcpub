#!/usr/bin/env bash
# Finishes one benchmark run after Cline's task ends: saves the session and the final message,
# tallies and scores the run, checks its claims (claims.json), writes run.json and worktree.diff, then retires the worktree and its
# task-roots line. Prints the score and the asks.
#
# Usage: bash docs/kb/benchmark/finish.sh <task-dir> <worktree> <run-dir> [session-dir]
#   session-dir defaults to the newest folder in ~/.cline/data/sessions; it must mention <worktree>.
set -euo pipefail

task_dir=$(cd "$1" && pwd); wt=$2; run_dir=$3
here=$(cd "$(dirname "$0")" && pwd)
session=${4:-$(ls -td "$HOME"/.cline/data/sessions/*/ | head -1)}
grep -qF "$wt" "$session"/*.messages.json || { echo "finish: $session never mentions $wt; pass the session folder" >&2; exit 1; }
[ -e "$run_dir/score.json" ] && { echo "finish: $run_dir is already scored" >&2; exit 1; }

mkdir -p "$run_dir/session"; cp -r "$session"/. "$run_dir/session/"
python3 -I - "$run_dir/session" "$run_dir/final.txt" <<'PY'
import glob, json, os, sys
f = glob.glob(os.path.join(sys.argv[1], "*.messages.json"))[0]
raw = json.load(open(f)); msgs = raw if isinstance(raw, list) else raw.get("messages", [])
for m in reversed(msgs):
    if m.get("role") == "assistant":
        c = m.get("content")
        t = c if isinstance(c, str) else "\n".join(p.get("text", "") for p in c if p.get("type") == "text")
        if t.strip():
            open(sys.argv[2], "w").write(t); break
PY
node "$here/tally.js" "$run_dir/session" "$run_dir" --from "$wt" >/dev/null
python3 -I "$here/score.py" "$task_dir" "$wt" "$run_dir" > "$run_dir/score.json" || true
# Claims cite the worktree, which is removed below: check them now (row 5, check-claims.py).
python3 -I "$here/../../../scripts/check-claims.py" check "$run_dir/final.txt" --repo "$wt" --json \
  > "$run_dir/claims.json" || true

base=$(cat "$run_dir/base.txt")
{ git -C "$wt" diff "$base"
  git -C "$wt" ls-files --others --exclude-standard -z | xargs -0 -r -I{} git -C "$wt" diff --no-index /dev/null {} || true
} > "$run_dir/worktree.diff"

python3 -I - "$task_dir" "$run_dir" "$wt" "$here" <<'PY'
import json, os, subprocess, sys
task_dir, R, wt, here = sys.argv[1:5]
t = json.load(open(R + "/commands.json")); s = json.load(open(R + "/score.json"))
st = json.load(open(os.path.expanduser("~/.cline/data/globalState.json")))["autoApprovalSettings"]["actions"]
guard = subprocess.run(["git", "-C", here, "log", "-1", "--format=%h", "--", "../../../scripts/cline/orcpub-guard.js"],
                       capture_output=True, text=True).stdout.strip()
run = {"date": t.get("started_at") or "", "task": os.path.basename(task_dir), "model": t["model"], "cline": "4.1.28",
       "guard": guard, "counts_as_baseline": True, "pass": s["pass"],
       "checks_passed": f'{sum(c["status"] == "pass" for c in s["checks"])}/{len(s["checks"])}',
       "asks_replayed": t["totals"]["ask"], "guard_blocked": t["totals"]["guard_blocked"],
       "tool_errors": t["totals"]["tool_errors"], "unanswered": t["totals"]["unanswered"],
       "sleep_polls": sum(1 for c in t["calls"] if (c.get("command") or "").lstrip().startswith("sleep")),
       "cline_session_folder": t["cwd"], "worked_in": wt, "from_message": t.get("from_message", 0),
       "cline_settings": {"editFilesExternally": st.get("editFilesExternally")}}
json.dump(run, open(R + "/run.json", "w"), indent=1); open(R + "/run.json", "a").write("\n")
print(f'{run["task"]}: {"PASS" if run["pass"] else "FAIL"} {run["checks_passed"]}, asks (replayed) {run["asks_replayed"]}, '
      f'guard blocks {run["guard_blocked"]}, tool errors {run["tool_errors"]}, sleeps {run["sleep_polls"]}')
for c in s["checks"]:
    if c["status"] != "pass":
        print(f'  {c["id"]} {c["status"]}: {str(c["detail"])[:160]}')
for c in t["calls"]:
    if c["decision"] == "ask":
        print(f'  ask: {c["reason"]} | {(c.get("command") or "")[:110]}')
PY

git -C "$here" worktree remove --force "$wt"
roots="$HOME/.cline/orcpub-guard/task-roots"; wt_real=$(cd "$(dirname "$wt")" && pwd -P)/$(basename "$wt")
if [ -f "$roots" ]; then grep -vxF "$wt_real" "$roots" > "$roots.new" || true; mv "$roots.new" "$roots"; fi
echo "finish: worktree retired; task roots left: $(grep -c . "$roots" 2>/dev/null || echo 0)"
