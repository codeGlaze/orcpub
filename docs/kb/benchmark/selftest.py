#!/usr/bin/env python3
"""Proves the scorer: each task's reference passes every check, and each break fails only its checks.

Usage: python3 -I docs/kb/benchmark/selftest.py [--only T2] [--keep]
For every case it runs setup.sh into a throwaway worktree under $TMPDIR, lays the reference
solution on it (reference/files.json, final.json, commands.json), applies the break (task.json
"breaks": set, final_raw, overlay_skip, overlay_extra, commands), scores it with score.py, then
removes the worktree. A break passes when its expect_fail checks do not pass and every other
check does. Exit 1 on any surprise. Breaks skip setup_verify (BENCH_SKIP_VERIFY=1); references run it.
No case adds its worktree to the guard's task roots (BENCH_NO_ROOT=1).
"""

import copy, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TASKS = os.path.join(HERE, "tasks")


def load(path):
    """Parsed JSON at `path`, or None when the file does not exist."""
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def set_path(obj, dotted, value):
    """Sets `value` at dotted path `dotted` in dict `obj`, making dicts on the way."""
    keys = dotted.split(".")
    for k in keys[:-1]:
        obj = obj.setdefault(k, {})
    obj[keys[-1]] = value


def build_case(task_dir, brk, wt, run_dir):
    """Lays the reference, changed by break `brk` (or None), onto worktree `wt` and `run_dir`."""
    ref = os.path.join(task_dir, "reference")
    files = dict(load(os.path.join(ref, "files.json")) or {})
    brk = brk or {}
    for p in brk.get("overlay_skip", []):
        files.pop(p, None)
    files.update(brk.get("overlay_extra", {}))
    for p, body in files.items():
        dst = os.path.join(wt, p)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, "w", encoding="utf-8") as fh:
            fh.write(body)
    final = copy.deepcopy(load(os.path.join(ref, "final.json")))
    for k, v in brk.get("set", {}).items():
        set_path(final, k, v)
    text = brk["final_raw"] if "final_raw" in brk else "Done.\n\n```json\n" + json.dumps(final, indent=1) + "\n```\n"
    with open(os.path.join(run_dir, "final.txt"), "w", encoding="utf-8") as fh:
        fh.write(text)
    calls = load(os.path.join(ref, "commands.json"))
    if "commands" in brk:
        calls = None if brk["commands"] is None else {"calls": [{"command": c} for c in brk["commands"]]}
    if calls is not None:
        with open(os.path.join(run_dir, "commands.json"), "w", encoding="utf-8") as fh:
            json.dump(calls, fh)


def run_case(task_dir, brk, base, n, keep):
    """Sets up, builds and scores one case. Returns (record or None, setup error text or None)."""
    name = os.path.basename(task_dir)
    wt = os.path.join(base, f"orcpub-cline-bench-selftest-{name}-{n}")
    run_dir = os.path.join(base, f"run-{name}-{n}")
    env = dict(os.environ, BENCH_SKIP_VERIFY="1" if brk else "0", BENCH_NO_ROOT="1")
    try:
        p = subprocess.run(["bash", os.path.join(HERE, "setup.sh"), task_dir, wt, run_dir], capture_output=True, text=True, env=env)
        if p.returncode != 0:
            return None, (p.stdout + p.stderr)[-400:]
        build_case(task_dir, brk, wt, run_dir)
        s = subprocess.run([sys.executable, "-I", os.path.join(HERE, "score.py"), task_dir, wt, run_dir], capture_output=True, text=True)
        try:
            return json.loads(s.stdout), None
        except ValueError:
            return None, (s.stdout + s.stderr)[-400:]
    finally:
        if not keep and os.path.exists(wt):
            subprocess.run(["git", "-C", HERE, "worktree", "remove", "--force", wt], capture_output=True)
        if not keep:
            shutil.rmtree(run_dir, ignore_errors=True)


def main():
    """Runs every case of every task (or --only one), prints one line each, exits 1 on a surprise."""
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    keep = "--keep" in sys.argv
    base = tempfile.mkdtemp(prefix="bench-selftest-")
    surprises = 0; cases = 0
    for name in sorted(os.listdir(TASKS)):
        if only and not name.startswith(only):
            continue
        task_dir = os.path.join(TASKS, name)
        task = load(os.path.join(task_dir, "task.json"))
        ids = [c["id"] for c in task["checks"]]
        for n, brk in enumerate([None] + task.get("breaks", [])):
            cases += 1
            label = f"{name} {'reference' if brk is None else 'break: ' + brk['name']}"
            rec, err = run_case(task_dir, brk, base, n, keep)
            if rec is None:
                surprises += 1; print(f"SETUP FAIL {label}: {err}"); continue
            want = set(brk["expect_fail"]) if brk else set()
            got = {c["id"] for c in rec["checks"] if c["status"] != "pass"}
            ok = got == want and want <= set(ids)
            if not ok:
                surprises += 1
                bad = [c for c in rec["checks"] if (c["id"] in got) != (c["id"] in want)]
                print(f"FAIL {label}: expected not-pass {sorted(want)}, got {sorted(got)}; {json.dumps(bad)[:600]}")
            else:
                print(f"ok   {label}: not-pass {sorted(got)}")
    if not keep:
        shutil.rmtree(base, ignore_errors=True)
    print(f"selftest: {cases} cases, {surprises} surprises")
    sys.exit(1 if surprises else 0)


if __name__ == "__main__":
    main()
