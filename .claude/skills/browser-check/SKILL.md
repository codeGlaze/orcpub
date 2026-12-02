---
name: browser-check
description: Use when adding or running a browser test or probe, or checking a change in the real app.
---
Commands: docs/TESTING.md, "Running the suites and probes". Patterns:
docs/kb/writing-browser-tests.md, "Start from a working test". Read them now.

- Reuse the browser toolbox (docs/kb/plan-browser-toolbox.md, "What it is") and
  scripts/e2e/run.sh. Write a new probe only when the existing tools cannot cover the check,
  and say why in the chat.
- A regression test goes in the lowest layer that can reach the bug: docs/TESTING.md, "The layers".
- Stop the e2e server before any other lein command in the same worktree.
- A new check is seen to fail first: the fail-first-test skill.
