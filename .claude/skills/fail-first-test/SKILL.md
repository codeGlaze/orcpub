---
name: fail-first-test
description: Use when adding or changing a test, before committing it.
---
Commands: docs/TESTING.md, "Seeing a test fail". Rule: AGENTS.md, "Tests". Read the commands now.

- Commit the code under test first, without the test.
- For each claim, break only the files (or hunk) it depends on, back to the source before that
  commit; for code committed earlier, hand-edit that path.
- Code with no buggy past (a guard, a fallback, defensive hardening): break it with a mistake
  someone could plausibly make there, not by deleting the line the test names. The commit says
  which kind of break it used; for this kind, that the test is defensive and which mistake it
  stands in for.
- Never break a file with uncommitted changes: the restore overwrites it for good.
- See the expected checks fail, and only those. A break that fails nothing means the test is weak:
  strengthen the test, never weaken the break.
- Several claims: one break each, batched into one build and run.
- Restore only the files you broke, never a whole directory; never commit a break. Then run the
  test green.
- The failing output goes in the test's commit message and in the PR, beside the pass.
