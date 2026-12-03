---
name: capture-knowledge
description: Use before ending a chat or writing a handoff, and when a Stop hook asks what is worth keeping.
---
Steps: docs/kb/expertise-chats.md, "Where the knowledge goes" and "Auditing a chat for what the
expertise file missed". Read them now.

- Walk the chat since the last capture and list: the owner's corrections (his words, dated), traps
  and failed approaches (what was tried, what happened), decisions and who made them, measurements
  (a harness row's token use: docs/kb/benchmark/README.md, "Claude token log (per row)").
- Give each one home: the area's section of docs/kb/expertise-areas.md if every session in that
  area must see it before its first step (keep the section under 2.5 KB); otherwise the KB page the
  area points to; a plan row's state to its plan; a branch's state to its handoff.
- Search first (`git grep -n "<term>" origin/agents/develop -- docs/kb`): update an entry in place,
  never add a second account of the same thing.
- Nothing lives only in ~/.claude or in memory: copy a fact found there to its KB home.
- A fold, move or rewrite made in this chat: compare the old text with the new for what it dropped
  before calling it done.
- Write and push with the write-agents-develop skill. Nothing new: say so in one line, carry on.
- A handoff comes after the capture: verified findings, branch and commit state, open decisions,
  the next step, KB pages linked rather than repeated; the prompt goes in the chat as one copy block.
