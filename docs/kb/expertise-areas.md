# Expertise areas: what a session loads at start

`.claude/hooks/expertise.sh` (SessionStart) prints every section below whose match lines fit the
session: `branches:` is a regex on the current git branch, `dirs:` a regex on the worktree folder's
name, `always: yes` fits every session. How it works and how a section graduates:
[expertise-chats.md](expertise-chats.md).

A section holds what every session in that area must know before its first step: owner corrections
still in force and live traps, word for word, then pointers. Detail lives in the KB page the
pointer names. Keep each section under 2.5 KB: several can load together, and past ~9 KB the hook
only names them. These were six files in one machine's `~/.claude/expertise/` until 2026-12-02.
