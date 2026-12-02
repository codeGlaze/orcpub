---
name: heavy-docker
description: Use before pushing a branch whose changes touch Docker, compose, deploy, run, env or start scripts, or the crash and alert code.
---
Steps: docs/GIT_WORKFLOW.md, "Heavy Docker checks". Rule: AGENTS.md, "Tests", "Deployment changes".

- The files that count: the `paths:` list in `.github/workflows/docker-heavy.yml` (Docker, compose,
  deploy, `run`, the swarm, release, env and start scripts, the crash and alert code). Compare it
  with `git diff --name-only origin/integration...HEAD`.
- None listed: push as usual.
- Listed: the checks (about 20 minutes) run at landmark pushes only. From the first push that
  brings a listed file into a PR, the PR carries the label `heavy-docker: later`, and ordinary
  pushes go out without asking:
  `gh api -X POST repos/codeGlaze/orcpub/issues/<PR>/labels -f 'labels[]=heavy-docker: later'`.
- At a landmark, remove the label (which starts a run): before asking for review, after a push
  that changes a listed file itself, and before merge. Put it back for the pushes after.
- Cline: its guard refuses label changes; say which landmark is due and ask the owner.
- No open PR: a push starts no CI at all.
- Before asking for review of such a PR, its heavy Docker run must be green.
