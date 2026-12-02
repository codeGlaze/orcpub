---
name: open-pr
description: Use when opening a pull request, asking for a review, or answering review comments.
---
Rules: AGENTS.md, "PRs and releases". Steps: docs/GIT_WORKFLOW.md, "A piece of work, start to
finish" and "CodeRabbit". Read them now.

- Open it only when the owner says. Base: `integration`; a refactor leaf goes into `refactor/main`.
- Before opening: docs/TESTING.md, "Before a PR", including the What's New item for a user-facing
  feature; the heavy-docker skill if the diff touches deployment files.
- The description names the agents/develop commit that carries its docs.
- Ask CodeRabbit once: `@coderabbitai full review`; batch later behaviour changes into one more ask.
- Review fixes: push them in the same turn, then reply on each thread naming the fixing commit.
- Never merge unless the owner says to merge this PR. Never post upstream (Orcpub/orcpub).
