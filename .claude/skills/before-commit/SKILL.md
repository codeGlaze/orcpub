---
name: before-commit
description: Use before every commit on a code branch.
---
Steps: docs/TESTING.md, "Before committing". Read its table now.

- Pick the rows from the files you changed (`git diff --name-only --cached`); run each once.
- Lint only the changed Clojure files while working; the full `lein lint` before a merge commit,
  a PR, or marking a draft ready.
- Never two lein processes in one worktree. Stop a running server first.
- A check fails: do not commit. Find why; report it in Needs you if it is not yours to fix.
- A test you added or changed: the fail-first-test skill first.
