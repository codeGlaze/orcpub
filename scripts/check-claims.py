#!/usr/bin/env python3
"""Claim checker for agent result blocks (docs/kb/plan-agent-harness.md, "Row 5: claim checker").

Run from a repo:  git show origin/agents/develop:scripts/check-claims.py | python3 -I - <args>

  check <file> [--repo DIR] [--rev REV] [--criteria-rerun PASS|FAIL] [--json]
        [--log --model M --task-type T [--review R]]
      Checks the last ```json block in <file> (or a bare JSON file). Prints the JSON report, then a
      table. Exit 0: verification PASS; 1: REVIEW; 2: no parsable block.
  count <path> <pattern> | lines <path> | quote <path> <line> | heading <path>   [--rev REV]
      Counting tool: prints the answer, read from disk, or at REV with --rev.
  --self-test
      Runs one case per checker verdict plus a dirty-tree case in a scratch repo.

Standard library only. Read-only, except --log, which the reviewer (never the task's own model)
uses to append one line to ~/.cline/orcpub-guard/claims.jsonl.
"""

import datetime, json, os, re, subprocess, sys, tempfile

VERDICTS = ["VERIFIED", "NEAR_MATCH", "MISMATCH", "NOT_FOUND", "UNCITED", "NEEDS_REVIEW"]
WORST = {"VERIFIED": 0, "UNCITED": 1, "NEAR_MATCH": 2, "NEEDS_REVIEW": 3, "MISMATCH": 4, "NOT_FOUND": 5}
FACT = {"CONFIRMED", "WRONG", "COULD_NOT_CHECK"}
JUDGEMENT = {"OK", "SHOULD_CHANGE", "BLOCKS"}
LOG = os.path.join(os.path.expanduser("~"), ".cline", "orcpub-guard", "claims.jsonl")


def git(repo, *args):
    """Runs git `args` in `repo`. Returns (exit code, stdout as text)."""
    p = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True)
    return p.returncode, p.stdout


def norm(s):
    """`s` with whitespace runs collapsed to one space and ends trimmed. Returns a string."""
    return re.sub(r"\s+", " ", str(s)).strip()


class Source:
    """Reads files at one git rev of `repo`, or from disk. A missing file reads as None."""

    def __init__(self, repo, rev):
        """`repo` is a directory inside a git work tree; `rev` a commit-ish or None."""
        self.repo, self.rev = repo, rev
        top = git(repo, "rev-parse", "--show-toplevel")[1].strip()
        self.top = os.path.realpath(top) if top else None

    def disk_path(self, path):
        """`path` made absolute against the repo. Returns a string."""
        return path if os.path.isabs(path) else os.path.join(self.repo, path)

    def on_disk(self, check):
        """True when `check` is marked where: worktree, so it reads the disk instead of the rev."""
        return check.get("where") == "worktree"

    def at_rev(self, path):
        """`path` as git names it at the rev: an absolute path inside the repo made repo-relative.
        Returns a string, or None for an absolute path outside the repo."""
        if not os.path.isabs(path):
            return path
        real = os.path.realpath(path)
        if self.top and (real == self.top or real.startswith(self.top + os.sep)):
            return os.path.relpath(real, self.top)
        return None

    def exists(self, check):
        """Whether the check's path exists at its place. Returns a bool."""
        path = str(check.get("path", ""))
        if self.on_disk(check):
            return os.path.exists(self.disk_path(path))
        rel = self.at_rev(path)
        return rel is not None and git(self.repo, "cat-file", "-e", f"{self.rev}:{rel}")[0] == 0

    def read(self, check):
        """The check's file as a list of lines, or None when absent or not a file."""
        path = str(check.get("path", ""))
        if self.on_disk(check):
            p = self.disk_path(path)
            if not os.path.isfile(p):
                return None
            with open(p, encoding="utf-8", errors="replace") as fh:
                return fh.read().splitlines()
        rel = self.at_rev(path)
        if rel is None:
            return None
        code, kind = git(self.repo, "cat-file", "-t", f"{self.rev}:{rel}")
        if code or kind.strip() != "blob":
            return None
        return git(self.repo, "show", f"{self.rev}:{rel}")[1].splitlines()


def run_check(src, c):
    """Runs one evidence check `c` (a dict) against `src`. Returns (verdict, found_at, note)."""
    if not isinstance(c, dict):
        return "NEEDS_REVIEW", [], "evidence is not a check object"
    kind, path = c.get("check"), c.get("path")
    need = {"quote": ["text"], "lines": ["value"], "count": ["pattern", "value"],
            "heading": ["text"], "exists": ["value"]}
    if kind not in need:
        return "NEEDS_REVIEW", [], f"unknown check {kind!r}"
    missing = [f for f in ["path"] + need[kind] if c.get(f) is None]
    if missing:
        return "NEEDS_REVIEW", [], f"{kind}: missing {', '.join(missing)}"
    if not src.on_disk(c) and src.at_rev(str(path)) is None:
        return "NEEDS_REVIEW", [], f"{path} is outside the repo: mark it where: worktree"
    if kind == "exists":
        got = src.exists(c)
        return ("VERIFIED" if got == bool(c["value"]) else "MISMATCH"), [], f"exists={got}"
    lines = src.read(c)
    if lines is None:
        if src.exists(c):
            return "NEEDS_REVIEW", [], f"{path} is not a file"
        return "NOT_FOUND", [], f"{path} not found"
    if kind == "lines":
        return ("VERIFIED" if len(lines) == c["value"] else "MISMATCH"), [], f"{len(lines)} lines"
    if kind == "count":
        n = sum(1 for l in lines if str(c["pattern"]) in l)
        return ("VERIFIED" if n == c["value"] else "MISMATCH"), [], f"{n} lines match"
    if kind == "heading":
        want = norm(re.sub(r"^#+", "", str(c["text"])))
        at = [i + 1 for i, l in enumerate(lines)
              if l.startswith("#") and norm(re.sub(r"^#+", "", l)) == want]
        return ("VERIFIED" if at else "NOT_FOUND"), at, ""
    return match_quote(lines, c)


def match_quote(lines, c):
    """Matches quote check `c` in `lines` (see "Matching" in the spec). Returns (verdict, found_at, note)."""
    want = norm(c["text"])
    width = max(1, len(str(c["text"]).strip().splitlines()))
    windows = [norm(" ".join(lines[i:i + width])) for i in range(len(lines))]
    at = [i + 1 for i, w in enumerate(windows) if want and want in w]
    line = c.get("line")
    if isinstance(line, int) and line in at:
        return "VERIFIED", [line], ""
    if at:
        return "NEAR_MATCH", at, "quote is elsewhere" if isinstance(line, int) else "no line cited"
    if isinstance(line, int) and 1 <= line <= len(lines):
        words, here = want.split(" "), set(windows[line - 1].split(" "))
        if sum(1 for w in words if w in here) * 2 >= len(words):
            return "MISMATCH", [line], "part of the quote is at the cited line"
    return "NOT_FOUND", [], "quote not in file"


def model_verdict(claim):
    """The claim's model_verdict with any `fact: ` or `judgement: ` prefix dropped. Returns a string."""
    return re.sub(r"^(fact|judgement)\s*:\s*", "", str(claim.get("model_verdict", "")).strip())


def check_item(src, item, is_claim):
    """Checks one claim or criterion dict. Returns its report row (a dict)."""
    ev = item.get("evidence") or []
    ev = ev if isinstance(ev, list) else [ev]
    rows = [run_check(src, c) for c in ev]
    verdict = max((r[0] for r in rows), key=WORST.get) if rows else "UNCITED"
    row = {"id": item.get("id")}
    notes = [r[2] for r in rows if r[2] and r[0] != "VERIFIED"]
    if is_claim:
        mv, kind = model_verdict(item), item.get("kind")
        row["model_verdict"] = mv
        if (kind == "fact" and mv not in FACT) or (kind == "judgement" and mv not in JUDGEMENT) \
                or kind not in ("fact", "judgement"):
            notes.append(f"kind {kind!r} with model_verdict {mv!r} is not a valid pair")
            verdict = max(verdict, "NEEDS_REVIEW", key=WORST.get)
        elif mv == "WRONG" or (kind == "judgement" and mv != "OK"):
            verdict = max(verdict, "NEEDS_REVIEW", key=WORST.get)
            notes.append("needs judgement")
    else:
        row["met"] = item.get("met")
    row.update({"checker_verdict": verdict, "found_at": sorted({n for r in rows for n in r[1]}),
                "worktree": any(isinstance(c, dict) and src.on_disk(c) for c in ev)})
    if notes:
        row["notes"] = notes
    return row


def fails(row):
    """True when claim `row` stops verification passing. UNCITED fails unless COULD_NOT_CHECK."""
    v = row["checker_verdict"]
    return v in ("MISMATCH", "NOT_FOUND", "NEEDS_REVIEW") or (
        v == "UNCITED" and row.get("model_verdict") != "COULD_NOT_CHECK")


def result_block(text):
    """The last ```json fenced block in `text`, or the whole text as JSON. Returns a dict or None."""
    blocks = re.findall(r"```json[ \t]*\n(.*?)\n[ \t]*```", text, re.S)
    try:
        got = json.loads(blocks[-1] if blocks else text)
    except ValueError:
        return None
    return got if isinstance(got, dict) else None


def check_block(block, repo, rev=None, criteria_rerun="NOT_RUN"):
    """Checks result `block` (a dict) against `repo` at `rev` (default: the block's rev). Returns the report."""
    rev = rev or str(block.get("rev") or "HEAD")
    code, full = git(repo, "rev-parse", "--verify", "--quiet", f"{rev}^{{commit}}")
    status = git(repo, "status", "--porcelain")[1].splitlines()
    report = {"rev": full.strip() if code == 0 else rev, "rev_found": code == 0,
              "dirty": bool(status), "uncommitted": [s[3:] for s in status]}
    src = Source(repo, rev if code == 0 else "0" * 40)
    claims = [check_item(src, c, True) for c in block.get("claims") or [] if isinstance(c, dict)]
    criteria = [check_item(src, c, False) for c in block.get("criteria") or [] if isinstance(c, dict)]
    report["verification"] = "REVIEW" if any(fails(r) for r in claims) or not claims else "PASS"
    report["task"] = f"{block.get('outcome', 'MISSING')} + criteria_rerun: {criteria_rerun}"
    report["claims"], report["criteria"] = claims, criteria
    report["totals"] = {v: sum(1 for r in claims if r["checker_verdict"] == v) for v in VERDICTS}
    return report


def table(report):
    """A short plain-text table of `report` for people. Returns a string."""
    out = [f"rev {report['rev'][:12]}  dirty={report['dirty']}  verification {report['verification']}"
           f"  task {report['task']}"]
    for label, rows in (("claim", report["claims"]), ("criterion", report["criteria"])):
        for r in rows:
            first = r.get("model_verdict", f"met={r.get('met')}")
            tail = f" at {r['found_at']}" if r["found_at"] else ""
            wt = " (worktree)" if r["worktree"] else ""
            out.append(f"  {label:9} {str(r['id']):5} {first:16} {r['checker_verdict']}{tail}{wt}"
                       + (f"  - {'; '.join(r['notes'])}" if r.get("notes") else ""))
    out.append("  totals " + " ".join(f"{k}={v}" for k, v in report["totals"].items() if v))
    return "\n".join(out)


def append_log(report, block, model, task_type, review):
    """Appends one run's line to the claims log (LOG). Returns the line written (a dict)."""
    line = {"date": datetime.date.today().isoformat(), "model": model, "task_type": task_type,
            "totals": report["totals"], "outcome": block.get("outcome"),
            "verification": report["verification"], "review": review}
    os.makedirs(os.path.dirname(LOG), exist_ok=True)
    with open(LOG, "a", encoding="utf-8") as fh:
        fh.write(json.dumps(line) + "\n")
    return line


def opt(args, name, default=None):
    """Removes `--name VALUE` from `args` (a list). Returns VALUE, or `default` when absent."""
    if name in args:
        i = args.index(name)
        val = args[i + 1] if i + 1 < len(args) else default
        del args[i:i + 2]
        return val
    return default


def tool(cmd, args, rev):
    """The counting tool: prints the answer to `cmd` (count, lines, quote, heading). Returns an exit code."""
    src = Source(os.getcwd(), rev)
    c = {"path": args[0]} if args else {}
    if not rev:
        c["where"] = "worktree"
    lines = src.read(c) if args else None
    if lines is None:
        print(f"not found: {args[0] if args else '(no path)'}", file=sys.stderr)
        return 2
    if cmd == "lines":
        print(len(lines))
    elif cmd == "count":
        print(sum(1 for l in lines if args[1] in l))
    elif cmd == "quote":
        n = int(args[1])
        print(lines[n - 1] if 1 <= n <= len(lines) else "")
    else:
        for i, l in enumerate(lines):
            if l.startswith("#"):
                print(f"{i + 1}: {l}")
    return 0


def main(argv):
    """Command-line entry: see the module docstring. Returns an exit code."""
    args = list(argv)
    if args[:1] == ["--self-test"]:
        return self_test()
    rev = opt(args, "--rev")
    if args[:1] in (["count"], ["lines"], ["quote"], ["heading"]):
        return tool(args[0], args[1:], rev)
    if args[:1] != ["check"] or len(args) < 2:
        print(__doc__, file=sys.stderr)
        return 2
    repo = opt(args, "--repo", os.getcwd())
    rerun = opt(args, "--criteria-rerun", "NOT_RUN")
    model, ttype, review = opt(args, "--model"), opt(args, "--task-type"), opt(args, "--review")
    as_json, log = "--json" in args, "--log" in args
    with open(args[1], encoding="utf-8", errors="replace") as fh:
        block = result_block(fh.read())
    if block is None:
        print("no parsable ```json result block", file=sys.stderr)
        return 2
    report = check_block(block, repo, rev, rerun)
    print(json.dumps(report, indent=1))
    if not as_json:
        print(table(report))
    if log:
        if not (model and ttype):
            print("--log needs --model and --task-type", file=sys.stderr)
            return 2
        append_log(report, block, model, ttype, review)
    return 0 if report["verification"] == "PASS" else 1


def self_test():
    """Runs one case per checker verdict plus a dirty-tree case in a scratch repo. Returns an exit code."""
    with tempfile.TemporaryDirectory() as repo:
        def put(name, text):
            """Writes `text` to `name` in the scratch repo."""
            with open(os.path.join(repo, name), "w") as fh:
                fh.write(text)
        for a in (["init", "-q"], ["config", "user.email", "t@t"], ["config", "user.name", "t"]):
            git(repo, *a)
        put("a.md", "# Title\n\nalpha   beta gamma\nsecond line here\n## Part two\nalpha again\n")
        git(repo, "add", "."); git(repo, "commit", "-qm", "base")
        q = lambda line, text: {"check": "quote", "path": "a.md", "line": line, "text": text}
        fact = lambda ev, mv="CONFIRMED": {"id": "C", "text": "t", "kind": "fact", "model_verdict": mv, "evidence": ev}
        cases = [
            ("VERIFIED quote (part of a line, spaces collapsed)", fact([q(3, "alpha beta")]), "VERIFIED"),
            ("VERIFIED multi-line quote", fact([q(3, "gamma\nsecond line")]), "VERIFIED"),
            ("VERIFIED lines/count/heading/exists", fact([
                {"check": "lines", "path": "a.md", "value": 6},
                {"check": "count", "path": "a.md", "pattern": "alpha", "value": 2},
                {"check": "heading", "path": "a.md", "text": "Part two"},
                {"check": "exists", "path": "nope.md", "value": False}]), "VERIFIED"),
            ("VERIFIED with a 'fact: ' prefix", fact([q(4, "second")], "fact: CONFIRMED"), "VERIFIED"),
            ("NEAR_MATCH quote at the wrong line", fact([q(5, "second line")]), "NEAR_MATCH"),
            ("NEAR_MATCH quote with no line", fact([q(None, "second line")]), "NEAR_MATCH"),
            ("MISMATCH wrong count", fact([{"check": "count", "path": "a.md", "pattern": "alpha", "value": 3}]), "MISMATCH"),
            ("MISMATCH part of quote at line", fact([q(3, "alpha beta delta")]), "MISMATCH"),
            ("NOT_FOUND missing path", fact([q(1, "x") | {"path": "gone.md"}]), "NOT_FOUND"),
            ("NOT_FOUND missing heading", fact([{"check": "heading", "path": "a.md", "text": "Part three"}]), "NOT_FOUND"),
            ("UNCITED could-not-check", fact([], "COULD_NOT_CHECK"), "UNCITED"),
            ("NEEDS_REVIEW judgement BLOCKS", {"id": "C", "kind": "judgement", "model_verdict": "BLOCKS",
                                               "evidence": [q(1, "Title")]}, "NEEDS_REVIEW"),
            ("NEEDS_REVIEW fact WRONG", fact([q(1, "Title")], "WRONG"), "NEEDS_REVIEW"),
            ("NEEDS_REVIEW malformed check", fact([{"check": "quote", "path": "a.md"}]), "NEEDS_REVIEW"),
        ]
        bad = 0
        for name, claim, want in cases:
            r = check_block({"rev": "HEAD", "outcome": "DONE", "claims": [claim]}, repo)
            got = r["claims"][0]["checker_verdict"]
            bad += got != want
            print(f"{'ok  ' if got == want else 'FAIL'} {name}: {got}")
        r = check_block({"rev": "HEAD", "claims": [fact([q(3, "alpha beta")])]}, repo)
        want_pass = r["verification"] == "PASS" and r["totals"]["VERIFIED"] == 1
        r = check_block({"rev": "HEAD", "claims": [fact([], "CONFIRMED")]}, repo)
        want_pass &= r["verification"] == "REVIEW"
        print(f"{'ok  ' if want_pass else 'FAIL'} verification PASS / REVIEW (uncited CONFIRMED)")
        bad += not want_pass
        # Dirty tree: the disk differs from HEAD; rev evidence reads the commit (an absolute path inside the
        # repo too), worktree evidence the disk; an absolute path outside the repo needs where: worktree.
        put("a.md", "# Title\n\nchanged on disk\n")
        put("new.md", "fresh\n")
        r = check_block({"rev": "HEAD", "claims": [
            fact([q(3, "alpha beta")]) | {"id": "C1"},
            fact([q(1, "fresh") | {"path": "new.md", "where": "worktree"}]) | {"id": "C2"},
            fact([q(3, "changed on disk")]) | {"id": "C3"},
            fact([q(3, "alpha beta") | {"path": os.path.join(repo, "a.md")}]) | {"id": "C4"},
            fact([q(3, "changed on disk") | {"path": os.path.join(repo, "a.md")}]) | {"id": "C5"},
            fact([q(1, "x") | {"path": "/etc/hostname"}]) | {"id": "C6"}]}, repo)
        v = [c["checker_verdict"] for c in r["claims"]]
        ok = (r["dirty"] and set(r["uncommitted"]) == {"a.md", "new.md"} and r["claims"][1]["worktree"]
              and v == ["VERIFIED", "VERIFIED", "NOT_FOUND", "VERIFIED", "NOT_FOUND", "NEEDS_REVIEW"])
        print(f"{'ok  ' if ok else 'FAIL'} dirty tree: {v} uncommitted={r['uncommitted']}")
        bad += not ok
    print("self-test:", "PASS" if not bad else f"{bad} FAILED")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
