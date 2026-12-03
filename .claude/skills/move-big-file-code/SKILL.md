---
name: move-big-file-code
description: Use when adding a feature (a page, a builder panel, a route group), or changing code in views.cljs, events.cljs, styles/core.clj, options.cljc, pdf.clj, character_builder.cljs or routes.clj.
---
Rule: AGENTS.md, "Shrinking the big files". Plans: docs/kb/monolith-decomposition-plan.md,
docs/kb/class-builder-extraction-plan.md.

- A new feature goes in its own namespace; the big file gets only the wiring (a require, a route
  entry, a call).
- Where: a folder that already holds its kind. Server handlers by domain in src/clj/orcpub/routes/,
  client screens in views/<domain>.cljs, events in events/<domain>.cljs. Reuse a namespace that
  already holds the family before adding one; count only new files when weighing a plan.
- A namespace holds a concept family (`inventory`, with kits inside it), not one small concept:
  splitting a monolith into dozens of micro-namespaces trades one problem for another.
- Similar things (forms, routes, rules of one kind) call one higher-order function and pass their
  differences as options. Tests walk that data table, plus one pin test of required rows (a
  table-driven test cannot see a deleted row). Example: docs/kb/auth-abuse-limits.md.
- Reworking a self-contained group in a big file: move it out with the work. A one-line fix does
  not trigger a move. Small (one group, callers updated in the same commit): same branch, its own
  commit, no behaviour change. Anything bigger, or any doubt: ask the owner first, naming a branch;
  a big move left in a long-lived branch races the mainline and dies.
- A fix can stay in place when moving its code out would be a big move of its own.
- Don't move code you are not otherwise touching, code an open PR is changing in the same file, or
  a group tangled with half the file: note it as a candidate in the branch handoff.
- A move changes nothing else: same names, same re-frame event and sub ids, callers updated, tests
  green before and after. A moved function without a docstring gets one in the move commit.
- Data files are exempt: monsters.cljc, spells.cljc, magic_items.cljc, classes.cljc hold SRD data,
  not logic.
- Report what you moved, with the line-count table from
  `git show origin/agents/develop:scripts/line-counts.sh | bash -s -- <base>`; never count by hand.
  Code that could move and did not: ask in Needs you (what it is, where it would go, why).
