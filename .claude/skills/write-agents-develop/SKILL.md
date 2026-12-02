---
name: write-agents-develop
description: Use when writing a KB page, a doc fix or a branch handoff, or moving KB pages off a code branch.
---
Steps: docs/GIT_WORKFLOW.md, "Writing to agents/develop". Read it now.

- From a separate worktree of agents/develop, one per code branch; never switch the code branch's worktree.
- Cline: write findings to docs/kb/inbox/ (its README), not straight into KB pages.
- Index every new page in docs/kb/README.md; run `bash docs/kb/tools/topic-index.sh` before committing.
- A push changing AGENTS.md, CLAUDE.md, .githooks/, scripts/agent-setup.sh or .claude/ needs the
  owner's yes first.
