<!-- Branch changelog. Copy this file to docs/branch-changelog.md at the start of a branch, fill it
     in as work lands, and fold it into CHANGELOG.md at merge-to-integration with
     `scripts/fold-branch-changelog.sh "<release>"`. The fold moves each line into the same heading of
     the release and drops "Why this branch exists" and "Highlights". Undated by design. -->

# Branch changelog — `fix/pre-release-cleanup`

<!-- ─────────────────────────── HOUSE STYLE (read once) ───────────────────────────
Say what the BRANCH did, not the commits it took. A branch that built new sign-in pages and
tightened passwords writes two lines, however many commits got it there:

  - **Accounts:** new sign-up, sign-in and account-recovery pages.
  - **Accounts:** password rules based on length, a live strength meter, and breach screening.

Rules:
  • One line per outcome a user or maintainer would notice. Open it with its area in bold
    (**Homebrew:**, **Characters:**, **Sharing:**, **Accounts:**, **Printing:**, **Site:**, **Server:**).
  • In CHANGELOG.md, lines under each heading are grouped by area, in this order: Characters,
    Builder, Character sheet, Inventory, Spells, Warlock, Magic items, Items, Equipment, Homebrew,
    Sharing, Rules, Orcacle, Reference, Monsters, Content, Printing, Accounts, Site, Server, Docker,
    Docs. The fold appends at the end of a heading: move each folded line into its area's group.
  • Fixed is for bugs that existed before this branch. A fix to something this branch (or the same
    release) built is part of building it: no line of its own.
  • No internal work: tests, CI, refactors, tooling, code moves. They belong in the PR and the KB.
  • Cite the upstream issue (#N) when there is one. No commit hashes.
  • Plain words; no AI-jargon ("seamless / robust / comprehensive / powerful / streamlined / leverage").
  • Security fixes: one plain line under Security, with no detail an attacker could use.
────────────────────────────────────────────────────────────────────────────────── -->

## Why this branch exists

<!-- Reviewer context only. Dropped at fold; never reaches CHANGELOG.md. What problem this branch
     solves and any scope a reviewer needs. Prose is fine here. -->

Small finished work from two orphaned branches, landed before the release PR (#98) so one review
covers it. From `perf/memoize-audit`: `memoized-spell-option` no longer caches (its cache key held
the whole spell library, and a lookup measured ten times the cost of a rebuild:
`docs/kb/memoize-antipattern-scan.md` on agents/develop), and four unreferenced memoized helpers
are deleted. The name stays because the browser profiling probes hook it. Also deleted:
`compute-sorted-items` in `compute.cljc`, which nothing called, with its four tests.

## Added

## Changed

- **Spells:** choosing spells is quicker in a large spell library.

## Fixed

## Security
