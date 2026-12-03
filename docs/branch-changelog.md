<!-- Branch changelog. Copy this file to docs/branch-changelog.md at the start of a branch, fill it
     in as work lands, and fold it into CHANGELOG.md at merge-to-integration with
     `scripts/fold-branch-changelog.sh "<release>"`. The fold moves each line into the same heading of
     the release and drops "Why this branch exists" and "Highlights". Undated by design. -->

# Branch changelog — `fix/item-stable-identity`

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

Renaming a custom magic item saved to an account dropped it from every character that had it,
because its key was worked out from its current name. The server now freezes the name an item's
keys come from, the first time it saves the item. Plan: `docs/kb/plan-item-stable-identity.md` on
agents/develop.

## Added

## Changed

- **Site:** above phone widths the footer's Help, Support and Legal links are three columns side by side, each label above its links, instead of one group per line below 1100px.
- **PDF Options:** the options sit in fixed columns that read left to right, four on wide screens; the footer says why Create PDF is off until a sheet style is chosen; Other PDFs moves into the footer (to the end of the options on phones); the panel has a soft gradient.
- **Magic items:** a custom magic item's name is limited to the site's text field length (255 characters unless the site changes it); an item saved earlier with a longer name keeps it until renamed.

## Fixed

- **Magic items:** renaming a custom magic item no longer removes it from the characters that have it.

## Security
