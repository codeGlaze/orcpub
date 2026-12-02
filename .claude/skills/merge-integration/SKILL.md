---
name: merge-integration
description: Use when merging integration, or any trunk, into a branch, and when a merge stops with conflicts.
---
Steps: docs/GIT_WORKFLOW.md, "Merging integration in". Read it now and follow it.

- Always `git merge --no-commit --no-ff`: a clean merge otherwise commits itself, unchecked.
- `docs/branch-changelog.md` conflicts or changes: keep this branch's file. After the merge,
  check `head -1 docs/branch-changelog.md` is still this branch's.
- On agents/develop, keep the `.gitignore` exception for `.claude/`.
- Before `git commit`: the full `lein lint` and the "Before committing" checks (the before-commit
  skill). One fails: do not commit; report it in Needs you.
- The docstring hook checks only functions new to both sides, and any you write while resolving.
