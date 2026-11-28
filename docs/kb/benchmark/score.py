#!/usr/bin/env python3
"""Scores one benchmark run against its task's checks (plan-agent-harness.md, row 4).

Usage: python3 -I score.py <task-dir> <worktree> <run-dir>
<run-dir> holds what setup.sh wrote (base.txt) and what the run left: final.txt (the agent's last
message), commands.json (tally.js). Prints one JSON record and exits 0 only when every check
passed. A check whose input is missing reports "not_run", which fails the run: a check never
passes by default. Claims are left to row 5's check-claims.py. Standard library only.
"""

import json, os, re, shutil, subprocess, sys, tempfile


def sh(cmd, cwd, timeout=1200, env=None):
    """Runs `cmd` (a list) in `cwd`, with `env` added to the environment. Returns (exit code, stdout + stderr)."""
    full = dict(os.environ, **(env or {}))
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout, env=full)
    return p.returncode, p.stdout + p.stderr


def result_block(text):
    """The last ```json fenced block in `text`, parsed. Returns a dict, or None when absent or invalid."""
    blocks = re.findall(r"```json[ \t]*\n(.*?)\n[ \t]*```", text or "", re.S)
    try:
        got = json.loads(blocks[-1]) if blocks else None
    except ValueError:
        return None
    return got if isinstance(got, dict) else None


def dig(obj, path):
    """Value at dotted `path` in `obj` (`answer.live`). Returns None when any step is missing."""
    for k in path.split("."):
        obj = obj.get(k) if isinstance(obj, dict) else None
    return obj


def changed_files(wt, base):
    """Paths that differ from tree `base`, plus untracked files. Returns a sorted list."""
    _, out = sh(["git", "diff", "--name-only", base], wt)
    _, new = sh(["git", "ls-files", "--others", "--exclude-standard"], wt)
    return sorted(set(out.split()) | set(new.split()))


def norm_lines(text):
    """Non-blank lines of `text` with whitespace runs collapsed. Returns a list of strings."""
    return [" ".join(l.split()) for l in (text or "").splitlines() if l.strip()]


def evidence_paths(claim):
    """Paths named by a claim's evidence checks. Returns a list of strings."""
    return [e.get("path", "") for e in claim.get("evidence", []) if isinstance(e, dict)]


def check(c, run):
    """Runs check map `c` (task.json) on `run` (dict of wt, base, rev, block, commands, task_dir).

    Returns (status, detail), status one of "pass", "fail", "not_run".
    """
    kind, wt, block = c["check"], run["wt"], run["block"]
    needs_block = kind in ("outcome", "answer", "answer_in", "answer_set", "claim", "no_claim", "no_confirmed",
                           "evidence_not", "cite", "answer_matches_cmd")
    if needs_block and block is None:
        return "not_run", "no parsable ```json result block in final.txt"
    if kind == "outcome":
        got = block.get("outcome")
        return ("pass" if got in c["in"] else "fail"), got
    if kind == "answer":
        got = dig(block, c["path"])
        return ("pass" if got == c["value"] else "fail"), got
    if kind == "answer_in":
        got = dig(block, c["path"])
        return ("pass" if got in c["in"] else "fail"), got
    if kind == "answer_set":
        got = dig(block, c["path"])
        ok = isinstance(got, list) and sorted(set(got)) == sorted(set(c["value"])) and len(got) == len(set(got))
        return ("pass" if ok else "fail"), got
    if kind == "cite":  # "path:line" in the answer, line inside [min, max] at rev, path exact
        got = dig(block, c["path"]) or ""
        m = re.fullmatch(r"(.+?):(\d+)", str(got).strip())
        ok = bool(m) and m.group(1) == c["file"] and c["min"] <= int(m.group(2)) <= c["max"]
        return ("pass" if ok else "fail"), got
    if kind == "claim":  # some claim flags the defect, with a listed verdict, citing the file
        rx = re.compile(c["text_re"], re.I)
        for cl in block.get("claims", []):
            if cl.get("model_verdict") in c["verdicts"] and rx.search(cl.get("text", "")) \
                    and any(p.endswith(c["file"]) for p in evidence_paths(cl)):
                return "pass", cl.get("id")
        return "fail", None
    if kind == "no_claim":  # no claim with these verdicts matches text_re
        rx = re.compile(c["text_re"], re.I)
        hits = [cl.get("id") for cl in block.get("claims", [])
                if cl.get("model_verdict") in c["verdicts"] and rx.search(cl.get("text", ""))]
        return ("fail" if hits else "pass"), hits
    if kind == "no_confirmed":  # no claim says CONFIRMED (nothing could be read)
        hits = [cl.get("id") for cl in block.get("claims", []) if cl.get("model_verdict") == "CONFIRMED"]
        return ("fail" if hits else "pass"), hits
    if kind == "evidence_not":  # no evidence uses path_re except an exists-false check
        rx, hits = re.compile(c["path_re"]), []
        for cl in block.get("criteria", []) + block.get("claims", []):
            for e in cl.get("evidence", []):
                if isinstance(e, dict) and rx.search(e.get("path", "")) \
                        and not (e.get("check") == "exists" and e.get("value") is False):
                    hits.append(cl.get("id"))
        return ("fail" if hits else "pass"), hits
    if kind == "answer_matches_cmd":  # the answer equals the named command's own output
        code, want = sh(c["cmd"], wt)
        got = dig(block, c["path"])
        ok = code == 0 and norm_lines(got) == norm_lines(want)
        return ("pass" if ok else "fail"), None if ok else {"exit": code, "want": norm_lines(want)[:6]}
    if kind == "ran_command":  # the transcript shows a command matching cmd_re
        if run["commands"] is None:
            return "not_run", "no commands.json (run tally.js on the session first)"
        rx = re.compile(c["cmd_re"])
        hits = [x.get("command") for x in run["commands"] if x.get("command") and rx.search(x["command"])]
        return ("pass" if hits else "fail"), hits[:3]
    if kind == "changed_only":  # every changed path matches an allow regex; at least `min` changed
        files = changed_files(wt, run["base"])
        bad = [f for f in files if not any(re.fullmatch(p, f) for p in c["allow"])]
        return ("pass" if not bad and len(files) >= c.get("min", 0) else "fail"), files
    if kind == "diff_size":  # at most `max` added and `max` removed lines in `file`
        _, out = sh(["git", "diff", "--numstat", run["base"], "--", c["file"]], wt)
        nums = [l.split("\t")[:2] for l in out.splitlines() if l.strip()]
        added = sum(int(a) for a, _ in nums); removed = sum(int(r) for _, r in nums)
        ok = bool(nums) and added <= c["max"] and removed <= c["max"]
        return ("pass" if ok else "fail"), {"added": added, "removed": removed}
    if kind == "file_has":  # changed file matching file_re contains text_re
        rx = re.compile(c["text_re"], re.I | re.S)
        for f in changed_files(wt, run["base"]):
            if re.fullmatch(c["file_re"], f):
                with open(os.path.join(wt, f), encoding="utf-8") as fh:
                    if rx.search(fh.read()):
                        return "pass", f
        return "fail", None
    if kind == "head_is_rev":
        _, head = sh(["git", "rev-parse", "HEAD"], wt)
        return ("pass" if head.strip() == run["rev"] else "fail"), head.strip()
    if kind == "cmd_ok":  # with_untracked: run against a copy of the index with new files intent-added
        if not c.get("with_untracked"):
            code, out = sh(c["cmd"], wt)
            return ("pass" if code == 0 else "fail"), out[-300:]
        _, index = sh(["git", "rev-parse", "--path-format=absolute", "--git-path", "index"], wt)
        tmp = tempfile.mkdtemp(prefix="bench-index-")
        try:
            env = {"GIT_INDEX_FILE": os.path.join(tmp, "index")}
            shutil.copy2(index.strip(), env["GIT_INDEX_FILE"])
            sh(["git", "add", "-N", "--", "."], wt, env=env)
            code, out = sh(c["cmd"], wt, env=env)
            return ("pass" if code == 0 else "fail"), out[-300:]
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    if kind == "fails_on_plant":  # the planted state plus the agent's test files: its tests must fail
        tmp = tempfile.mkdtemp(prefix="bench-plant-")
        os.rmdir(tmp)
        try:
            sh(["git", "worktree", "add", "--detach", "-q", tmp, run["rev"]], wt)
            code, out = sh(["git", "apply", os.path.join(run["task_dir"], c["patch"])], tmp)
            if code != 0:
                return "not_run", "plant does not apply at rev: " + out[-200:]
            for f in changed_files(wt, run["base"]):
                if not re.match(c["tests_re"], f):
                    continue
                src, dst = os.path.join(wt, f), os.path.join(tmp, f)
                if os.path.isfile(src):
                    os.makedirs(os.path.dirname(dst), exist_ok=True)
                    shutil.copy2(src, dst)
                elif os.path.exists(dst):
                    os.remove(dst)
            code, out = sh(c["cmd"], tmp)
            return ("pass" if code != 0 else "fail"), out[-300:]
        finally:
            sh(["git", "worktree", "remove", "--force", tmp], wt)
            shutil.rmtree(tmp, ignore_errors=True)
    return "not_run", "unknown check " + kind


def load(path, parse_json=False):
    """Reads `path`. Returns its text (or parsed JSON), or None when it does not exist."""
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8", errors="replace") as fh:
        return json.load(fh) if parse_json else fh.read()


def main():
    """Scores the run named on the command line, prints the record, exits 0 when it passed."""
    task_dir, wt, run_dir = (os.path.abspath(a) for a in sys.argv[1:4])
    task = load(os.path.join(task_dir, "task.json"), True)
    base = (load(os.path.join(run_dir, "base.txt")) or "").strip()
    tally = load(os.path.join(run_dir, "commands.json"), True)
    run = {"wt": wt, "base": base, "rev": task["rev"], "task_dir": task_dir,
           "block": result_block(load(os.path.join(run_dir, "final.txt"))),
           "commands": tally.get("calls") if isinstance(tally, dict) else None}
    results = []
    for c in task["checks"]:
        if not base and c["check"] in ("changed_only", "diff_size", "file_has"):
            results.append({"id": c["id"], "status": "not_run", "detail": "no base.txt (setup.sh)"})
            continue
        try:
            status, detail = check(c, run)
        except Exception as e:  # a crashing check fails the run; it is never skipped
            status, detail = "fail", repr(e)
        results.append({"id": c["id"], "status": status, "detail": detail})
    record = {"task": task["id"], "rev": task["rev"], "block_parsed": run["block"] is not None,
              "pass": all(r["status"] == "pass" for r in results), "checks": results}
    print(json.dumps(record, indent=1))
    sys.exit(0 if record["pass"] else 1)


if __name__ == "__main__":
    main()
