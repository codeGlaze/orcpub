#!/usr/bin/env bash
# Docs organization check for agents/develop. Enforces docs/DOC-CONVENTIONS.md:
#   1. No dangling relative *.md links in docs/ (targets resolve to a real file).
#      Exempt: docs/kb/rescued/ — verbatim branch snapshots, links point at branch state.
#   2. No orphaned KB docs — every docs/kb/*.md is referenced from at least one
#      other tracked doc (any index: docs/kb/README.md OR docs/README.md, etc.).
#   3. Superset invariant — every doc under docs/ that exists on origin/develop
#      (the released main flow) also exists here. Reads origin/develop via
#      git ls-tree without checking it out; only as fresh as your last fetch.
#
# Runs within one checkout; committed only to agents/develop. Exit 1 on any issue.
root="$(git rev-parse --show-toplevel)"; cd "$root"
status=0
mapfile -t DOCS < <(git ls-files 'docs/**/*.md' 'docs/*.md')

echo "== 1. dangling relative markdown links =="
# docs/kb/rescued/ is exempt: it holds verbatim snapshots of docs taken off branches
# before deletion, and their links point at that branch's tree on purpose. Checking them
# here would either fail forever or pressure someone into editing an archive. The orphan
# check below still applies, so a rescued doc must still be listed in its manifest.
for f in "${DOCS[@]}"; do
  case "$f" in docs/kb/rescued/*) continue;; esac
  dir="$(dirname "$f")"
  grep -oE '\]\(([^)#]+\.md)(#[^)]*)?\)' "$f" 2>/dev/null \
    | sed -E 's/\]\(([^)#]+\.md).*/\1/' | while IFS= read -r target; do
        case "$target" in http*|/*) continue;; esac
        [ -f "$dir/$target" ] || echo "  DANGLING  $f -> $target"
      done
done | tee /tmp/_ck_dl; [ -s /tmp/_ck_dl ] && status=1; rm -f /tmp/_ck_dl

echo "== 2. orphaned KB docs (not referenced from any other doc) =="
for f in $(git ls-files 'docs/kb/*.md'); do
  base="$(basename "$f")"
  [ "$base" = "README.md" ] && continue
  # referenced from any OTHER tracked doc by basename?
  if ! grep -rlF "$base" "${DOCS[@]}" 2>/dev/null | grep -qv "^$f$"; then
    echo "  ORPHAN    $f (linked from no other doc)"; status=1
  fi
done

echo "== 3. superset: docs on origin/develop missing here =="
if git rev-parse --verify -q origin/develop >/dev/null; then
  comm -23 \
    <(git ls-tree -r --name-only origin/develop -- docs/ | sort) \
    <(printf '%s\n' "${DOCS[@]}" | sort) \
  | while IFS= read -r missing; do
      [ -n "$missing" ] && echo "  MISSING   $missing (on origin/develop, not here)"
    done | tee /tmp/_ck_ss; [ -s /tmp/_ck_ss ] && status=1; rm -f /tmp/_ck_ss
else
  echo "  (origin/develop not fetched — skipping superset check)"
fi

echo "== 4. skill citations =="
# Each .claude/skills/*/SKILL.md: every docs/... path it names exists, and every heading quoted
# right after a path (docs/X.md, "Heading" and "Other") equals a '#' heading line in that file.
# Headings are read from origin/agents/develop when the skill says so, else the working tree.
# Spec: docs/kb/plan-agent-harness.md, "Row 7: skills".
python3 -I - <<'PY' | tee /tmp/_ck_sc; [ -s /tmp/_ck_sc ] && status=1; rm -f /tmp/_ck_sc
import glob, os, re, subprocess

def headings(path, from_origin):
    """Returns the set of '#' heading texts in path (origin/agents/develop or the working tree), or None if absent."""
    if from_origin:
        r = subprocess.run(["git", "show", "origin/agents/develop:" + path], capture_output=True, text=True)
        if r.returncode != 0:
            return None
        text = r.stdout
    elif os.path.isfile(path):
        text = open(path, encoding="utf-8").read()
    else:
        return None
    return {m.group(1).strip() for m in re.finditer(r"^#+\s+(.+?)\s*#*\s*$", text, re.M)}

PATH = re.compile(r"(docs/[A-Za-z0-9_./-]*[A-Za-z0-9_/-])")
CITE = re.compile(r'(docs/[A-Za-z0-9_./-]+\.md)`?,\s*((?:"[^"]+"(?:,\s*|\s+and\s+)?)+)')
for skill in sorted(glob.glob(".claude/skills/*/SKILL.md")):
    name = skill.split("/")[2]
    text = open(skill, encoding="utf-8").read()
    flat = re.sub(r"\s*\n\s*", " ", text)
    from_origin = "git show origin/agents/develop:" in text
    for p in sorted(set(PATH.findall(text))):
        if not os.path.exists(p):
            print(f"  SKILL CITE  {name}: {p} (no such path)")
    for m in CITE.finditer(flat):
        path, quoted = m.group(1), m.group(2)
        found = headings(path, from_origin)
        for h in re.findall(r'"([^"]+)"', quoted):
            if found is None or h not in found:
                print(f'  SKILL CITE  {name}: {path}, "{h}"')
PY

echo "== result:$([ $status -eq 0 ] && echo CLEAN || echo ISSUES) =="
exit $status
