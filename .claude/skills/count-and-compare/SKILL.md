---
name: count-and-compare
description: Use whenever an answer contains a number, a total, a line number, or a list compared with another list.
---
Never count, add up or compare lists by reading. Run the check and use its answer.

- How many lines: `check-claims.py lines <path>`. How many lines hold a string:
  `check-claims.py count <path> <string>`. Is a quote at a line: `check-claims.py quote <path> <line> <text>`.
- Run it through git: `git show origin/agents/develop:scripts/check-claims.py | python3 -I - <check> ...`.
- Put the same check in the claim's evidence, with the value it printed.
- A total over several checks: leave it out. The checker adds totals up.
- Two lists to compare: give each as its own claim with its own check; say which items differ.
