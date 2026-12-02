---
name: fold-changelog
description: Use when starting a branch, writing a line in docs/branch-changelog.md, and when the owner says a PR is about to merge.
---
Rule: AGENTS.md, "Changelogs". The steps are here.

- At the branch's start: copy docs/branch-changelog.template.md to docs/branch-changelog.md; fill
  it in as work lands.
- One line per outcome a player or maintainer would notice ("New sign-up, sign-in and
  account-recovery pages"), never one per commit.
- Fixed: only bugs that existed before this branch. A fix to something this branch or release
  built gets no line. Tests, CI, refactors and tooling get none.
- Neither new nor a pre-existing bug: Changed.
- Sections: Added / Changed / Fixed / Security. Each line opens with its area in bold
  (`**Accounts:**`) and cites the upstream issue (#N) if one matches; no commit hashes.
- It stays unfolded while the PR is reviewed: the fold drops the reviewer-only section.
- Upstream issues (`docs/kb/upstream-issues.md`): a bug or feature that reached upstream `develop`
  or a dev-site build (the DMV pre-merge) gets an issue on `Orcpub/orcpub`; one made and fixed
  between builds gets none. One problem or feature is one issue; related but different is a new
  one; small polish goes in the area's umbrella issue. At the fold, draft an issue for every line
  that needs one and lacks it; post each only with the owner's yes.
- Fold only when the owner says the PR is about to merge: `scripts/fold-branch-changelog.sh "<release>"`,
  commit, push, then add the `ready to merge` label. The "Branch changelog folded" check is
  skipped until the label is on, then passes only once the fold is done.
