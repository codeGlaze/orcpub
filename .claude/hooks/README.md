# Hooks

Hooks for agents working on this repo, registered in `.claude/settings.json`. `agent-setup.sh`
copies this folder into every worktree, so they run in any session started there; nothing is
installed into `~/.claude/`.

| Hook | When | What |
|------|------|------|
| `session-start.sh` | SessionStart | Runs `agent-setup.sh --session`: tooling, `CLAUDE.md`, git hooks |
| `expertise.sh` | SessionStart | Prints the expertise notes that fit the session (`docs/kb/expertise-chats.md`) |
| `image-read-guard.sh` | PreToolUse, Read | Refuses reading a screenshot or mockup back; a `look/` thumbnail passes (skill `screenshots`) |
| `kb-doc-reminder.sh` | PreToolUse, `git push` | Code changed and no docs: a nudge (below) |
| `kb-audit-reminder.sh` | Stop | The same nudge at the end of a turn (below) |
| `expertise-nudge.sh` | Stop | At most hourly: record what was learned; names an area over 2.5 KB; once per session, warns when the memory index passes 22 KB or 180 lines |
| `handoff-nudge.sh` | Stop | Past 150k tokens of context added since the chat's first reply: finish the unit of work, hand off, start fresh |
| `budget --kick` (inline in `settings.json`) | UserPromptSubmit | Starts one silent, detached plan-usage refresh if the reading is over 15 min old, so long chats add `budget` samples; prints nothing, exits 0, a no-op without `budget` |

The Stop hooks that answer with exit 2 stay silent when `stop_hook_active` is set, so they cannot loop.

**A hook for this repo lives here, never only in `~/.claude/`.** Prototyping one there is fine, but
a fix pushed here never reaches a personal copy, and no other chat runs it. `agent-setup.sh` warns
at every session start while `~/.claude/settings.json` registers a hook whose command names a
worktree of this repo, `agents/develop`, or a file of this folder, and `--check` exits 1 on it.
Promote it: the script here, its entry in `.claude/settings.json`, a row above, a check that it
fires; then remove the personal entry and file.

## `kb-audit-reminder.sh`

The same nudge at a different moment: a **Stop** hook rather than a `git push` one, so the gap
surfaces while the work is still in hand instead of at the push.

Checks the session's checkout and every worktree its transcript names, counting only files changed
in the last 30 minutes and not before the session began: uncommitted files by modification time,
otherwise a last commit made in that window. It never unions the two: a docs-only commit at HEAD
would then silence every later code change, which is the exact case the reminder exists for.

It speaks to the agent, not the person: it answers `{"decision":"block","reason":...}`, which hands
the agent one more instruction before its turn ends, and stays silent when `stop_hook_active` is set,
so it cannot loop.

Register it under `Stop` rather than `PreToolUse`. Needs `git` and `jq`.

## `kb-doc-reminder.sh`

Fires on `git push`. Inspects the commits the push would send; if they changed `src/` or `test/`
while touching no documentation, it injects a reminder to write down what was learned before the
knowledge is lost.

**Advisory, never blocking.** Plenty of pushes legitimately need no docs — a typo, a rename, a
test-only tweak — and a hook that blocked those would only train people to work around it. It exits
silently in every other case, including when there is nothing to push.

### Install

Copy the script, then merge this into your `.claude/settings.json` — **merge, don't overwrite**, if
you already have hooks:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "if": "Bash(git push*)",
            "command": ".claude/hooks/kb-doc-reminder.sh",
            "timeout": 15,
            "statusMessage": "Checking KB docs for this push"
          }
        ]
      }
    ]
  }
}
```

`chmod +x .claude/hooks/kb-doc-reminder.sh`. Requires `jq` and `git`.

A newly created `.claude/settings.json` is **not picked up mid-session** — the settings watcher only
watches directories that already had a settings file when the session started. Open `/hooks` once,
or restart, before expecting it to fire.

### Verify it works

Both paths, without touching your history:

```sh
# should print a reminder (assuming you have unpushed commits under src/ or test/)
echo '{"tool_name":"Bash","tool_input":{"command":"git push"}}' | .claude/hooks/kb-doc-reminder.sh

# should print nothing
echo '{"tool_name":"Bash","tool_input":{"command":"ls"}}' | .claude/hooks/kb-doc-reminder.sh
```

If the first prints nothing, you probably have nothing unpushed, or your unpushed commits already
include a `docs/` change — both are correct silences.

### Why it exists

On code branches `.gitignore` excludes `.claude/` on purpose (*"Agentic/AI tool files — belong in
dotfiles or agents/ branch, not code branches"*), so the hook cannot live there. This branch is that
home. The discipline it enforces is written up in `docs/kb/documentation-discipline.md` on the code
branches: what earns a doc, updating in place rather than appending a second account, and recording
reversals instead of silently overwriting superseded conclusions.
