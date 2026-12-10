# Keeping a long chat's expertise cheaply

Long chats do better than new agents with handoffs, but reopening one is expensive: 642k tokens of
cache writes in the chat this was worked out in, and about 70% of that context was tool traffic. A
handoff records state; the value is the owner's corrections, failed approaches and traps.

## Where the knowledge goes

- **How to work with the owner** (corrections that apply to every task): `AGENTS.md`, "Working with
  the owner". Every agent loads it, including cloud sessions, which have no user-level hooks.
- **An area's knowledge** (release and DMV, say): its section of
  [expertise-areas.md](expertise-areas.md), under 2.5 KB, pointing at KB pages for detail. Until
  2026-12-02 these were files in one machine's `~/.claude/expertise/`; harness row 15 folded them
  into the KB, so every machine and harness sees them.
- **Everything else stays searchable:** transcripts remain in `~/.claude/projects/`, and
  `~/.claude/hooks/chat-search.py 'REGEX'` searches them, tool output included. Search before
  re-asking the owner.

## Loading by area, not by chat (2026-11-08)

`.claude/hooks/expertise.sh` (SessionStart, registered in `.claude/settings.json` on agents/develop)
prints every section of [expertise-areas.md](expertise-areas.md) whose match lines fit the session,
read from agents/develop (`git show`, so it works on any branch):

| Line | Loads in |
|------|----------|
| `branches: <regex>` | any chat on a matching branch |
| `dirs: <regex>` | any chat in a matching worktree folder |
| `always: yes` | every chat |

When an area matches, it also prints the session's folder and branch; when none does it prints
nothing, so silence does not mean the hook failed. A chat started in the main checkout (detached,
no branch) matches by folder name (`orcpub`) and `always:` only, whatever worktree it then works in. **Hook output is cut to a short preview somewhere
near 10 KB** (measured once, 2026-11), so the hook prints matches up to about 9 KB, most specific
first, and names the rest with a `git show` command instead of letting them be cut silently. Before
2026-11-08 it matched `session:` only, so a new chat in the same area started with nothing; that is
why long chats kept being resumed.

## Auditing a chat for what the expertise file missed

The writer of an expertise file chooses what is worth keeping, so audit it against the transcript.
`scripts/trim_transcript.py` shrinks a transcript first: it drops subagent side-chains, hook and
meta entries, compaction summaries and system reminders, cuts pasted logs, and redacts tokens, keys
and passwords.

```bash
python3 scripts/trim_transcript.py ~/.claude/projects/*/<session>.jsonl --text --flagged --since <date> > talk.txt
```

`--owner` keeps only the owner's messages; `--flagged` adds Claude's messages that read like a
correction, trap, decision or open item. Measured on the release chat's last week: plain `--talk`
gave 13 MB; `--flagged` with the noise dropped gave 1,628 lines, which one Sonnet chat audited in
full and found 16 gaps and 4 stale entries. Ask the auditor to list everything not covered, without
judging importance; the owner prunes. The first audit (owner's messages only, four months, before
this script) cost 215k tokens.

## Graduating a file that has grown (2026-12-02)

`expertise.sh` prints fitting files only while their total stays under about 9 KB; past that a
file is named with "read it now with cat", and an agent that skips the `cat` starts without it.
So a covered file over 8 KB makes the hourly nudge add a second message naming it. The agent that
gets it (it has the context; a cold summariser would not know what is load-bearing):

1. Picks entries that are closed or stable: finished rows, settled decisions, traps that belong to
   one tool or page.
2. Moves each **word for word** into the KB page it belongs to on agents/develop (a new page only
   when none fits, linked from `docs/kb/README.md`), and leaves a one-line pointer in the file.
3. Checks the move with `scripts/check-claims.py`: one `quote` check per moved line at the pushed
   commit, all VERIFIED.
4. Keeps in the file: the header lines, "Start here", owner corrections still in force, live traps.

Never summarise: each trap cost a round, and a summary drops the detail that made it one.

- For check-claims quotes over moved text, quote the target file's own link form (`](docs/kb/` at
  root, `](` inside docs/kb/), or the quote reads MISMATCH.
Graduated knowledge is also seen by every agent and harness; the expertise file is on one machine.

## What keeps it working

- `expertise.sh` (above) and `expertise-nudge.sh` (Stop, at most once an hour per session). The
  nudge runs `expertise.sh` to decide, so "covered" means the same in both: a covered session is
  asked to add to its file, an uncovered one to start a file for its area. Both live in
  `.claude/hooks/` on agents/develop with `handoff-nudge.sh` (Stop: past 150k tokens added since the
  chat's first reply, asks for a handoff and a fresh chat), registered in `.claude/settings.json`, so `agent-setup.sh`
  puts them in every worktree. No agent has to choose to use them, and none installs them by hand.
- Transcript size is not context size (2026-12-01): a 3.6 MB transcript carried 97k tokens after a
  summary; the file never shrinks, so a byte nudge nags forever. Measure the last reply's
  `usage` (input + cache_read + cache_creation; jq is installed). `handoff-nudge.sh` counts tokens
  (it was bytes until 2026-12-01). Measure whether chats get handed off sooner before changing it.
- `handoff-nudge.sh` uses stderr + exit 2: VS Code never shows systemMessage.
- **The memory index** (`~/.claude/projects/<project>/memory/MEMORY.md`) loads into every session,
  and Claude Code stops loading it at about 24 KB (2026-12-02: 27 KB, 17 lines cut). The nudge
  warns once per session from 22 KB (bytes) or 180 lines. It never edits the index: shortening is
  by hand, every entry kept, one line each under ~120 characters, detail in the file it points to.
- **Until 2026-11-10 the nudge fired only for sessions already named in a file** (`session:`
  lines), so a chat in an area with no file was never asked to start one: a day of homebrew and
  reference-list work went unrecorded until the owner noticed. That is why it now asks uncovered
  sessions too.
- A tool an agent must remember goes unused here: what must happen needs a hook or a failing test;
  what should happen needs a `CLAUDE.md` line naming the moment.
- Compact before leaving a large chat: idle gaps and model switches force a full cache rewrite.
- Not built yet: running the trim and audit automatically at `PreCompact`.
