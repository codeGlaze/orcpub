#!/usr/bin/env bash
# SessionStart: prints the expertise areas that fit this session into its context.
#
# Reads docs/kb/expertise-areas.md from agents/develop (the working copy on an agents/* branch,
# else origin/agents/develop, else the local agents/develop ref). Each "## " section is an area; it
# fits when one of its match lines matches:
#   - branches: `<regex>`    the current git branch
#   - dirs: `<regex>`        the worktree folder's name
#   - always: yes            every session
# Output past ~9 KB is cut to a short preview by Claude Code, so areas that would overflow it are
# named instead of printed, with the command to read them.
# EXPERTISE_PATHS=1 prints only the fitting areas, one "<bytes> <area>" per line (expertise-nudge.sh).
exec python3 -c '
import json, re, subprocess, sys, os
try:
    inp = json.load(sys.stdin)
except Exception:
    sys.exit(0)
cwd = inp.get("cwd") or os.getcwd()
def git(*a):
    try:
        return subprocess.run(["git", "-C", cwd, *a], capture_output=True, text=True, timeout=3).stdout
    except Exception:
        return ""
branch = git("branch", "--show-current").strip()
toplevel = git("rev-parse", "--show-toplevel").strip()
top = os.path.basename(toplevel or cwd)
PAGE = "docs/kb/expertise-areas.md"
text, where = "", ""
if branch.startswith("agents/") and toplevel and os.path.isfile(os.path.join(toplevel, PAGE)):
    text, where = open(os.path.join(toplevel, PAGE), encoding="utf-8").read(), PAGE
else:
    for ref in ("origin/agents/develop", "agents/develop"):
        text = git("show", ref + ":" + PAGE)
        if text:
            where = "git show " + ref + ":" + PAGE
            break
if not text:
    sys.exit(0)

hits = []
for chunk in re.split(r"(?m)^(?=## )", text)[1:]:
    name = chunk.splitlines()[0][3:].strip()
    why = None
    for line in chunk.splitlines()[1:]:
        m = re.match(r"\s*-\s*(branches|dirs|always):\s*`?(.*?)`?\s*$", line)
        if not m:
            continue
        key, val = m.groups()
        try:
            if key == "branches" and branch and re.search(val, branch):
                why = "branch " + branch
            elif key == "dirs" and re.search(val, top):
                why = "folder " + top
            elif key == "always" and val.lower() in ("yes", "true"):
                why = "always"
        except re.error:
            continue
        if why:
            break
    if why:
        hits.append((name, why, chunk.rstrip() + "\n"))

if os.environ.get("EXPERTISE_PATHS") == "1":
    for name, why, chunk in hits:
        print(len(chunk.encode()), name)
    sys.exit(0)
BUDGET = 9000
rank = {"branch": 0, "folder": 1, "always": 2}
hits.sort(key=lambda h: rank.get(h[1].split(" ")[0], 1))
if hits:
    print("Session is in folder " + top + ", branch " + (branch or "(none)") + ". Expertise from " + where + ":")
    used, skipped = 300, []
    for name, why, chunk in hits:
        if used + len(chunk.encode()) > BUDGET:
            skipped.append((name, why))
            continue
        used += len(chunk.encode()) + 80
        print(f"\n=== Expertise (loaded for {why}) ===\n{chunk}")
    for name, why in skipped:
        print(f"\nAlso fits this session but too long to print here ({why}): read section \"{name}\" with {where}")
'
