---
name: one-at-a-time
description: Use before starting lein (any task), a REPL, fig:build or fig:test, or a server, and before finishing a task that started one.
---
Rule: AGENTS.md, "Stop rules and budget": one lein process per worktree. This skill is guidance,
not a lock.

- Before starting: look for a lein or java process in this worktree
  (`ps -eo pid,args | grep -F <worktree>`) and for the port you need (`ss -ltn`: 9000 for the cljs
  REPL, the e2e port). Ports are shared by every worktree; the lein limit is per worktree.
- Already running and not started by you: never stop it. Wait for it to exit, or report BLOCKED
  with its pid and command.
- Prefer commands that exit (`lein test`, `lein fig:test`, the lint command) to REPLs and
  servers. Start a REPL or a server only when the task asks for one.
- Before finishing: stop every process you started, by its pid, unless the task asked for a server
  to stay up; then check again that none of yours is left.
