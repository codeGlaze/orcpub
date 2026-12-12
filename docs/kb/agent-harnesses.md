# Agent harnesses: what each one loads, and how to write for them

What Claude Code, Cline (VS Code extension) and Copilot (VS Code agent mode) read from this repo,
how skills and hooks reach each, and what the evidence says makes instructions get followed.
Checked 2026-11-22 against the live docs linked in each section and `agents/develop` `f732010`;
re-checked after two independent reviews the same day.
A harness's docs describe its latest release: check your installed version when a fact matters.

## Loading map: hub and spoke (step 1, checked 2026-12-12)

Where each tool reads rules, skills and hooks: **hub** is user level (the dotfiles repo's target),
**spoke** is repo level (what `agent-setup.sh` writes). Installed here: Claude Code CLI 2.1.311 and
extension 2.1.340, Cline 4.1.28, Codex (VS Code extension `openai.chatgpt` 26.1204, bundled
`codex-cli 0.176.0-alpha.10`), Copilot Chat 0.78.0 in VS Code 1.140.1; opencode is not installed
(not needed: [plan-agent-harness.md](plan-agent-harness.md), "Next chat starts here"). Each cell
was checked against the tool's current docs, linked below; **installed** means the path string was
also found in the installed client's code, **tested** means a session showed it loading.

| Tool | Rules: hub / spoke | Skills: hub / spoke | Hooks: hub / spoke |
|---|---|---|---|
| Claude Code | `~/.claude/CLAUDE.md`, `~/.claude/rules/` / `CLAUDE.md` (or `.claude/CLAUDE.md`), `CLAUDE.local.md`, `.claude/rules/`; `AGENTS.md` only with no `CLAUDE.md` (tested) | `~/.claude/skills/` / `.claude/skills/` (tested); no `.agents/skills/` | `~/.claude/settings.json` / `.claude/settings.json`, `.claude/settings.local.json`; also plugin `hooks/hooks.json` and skill frontmatter (tested) |
| Cline | `~/Documents/Cline/Rules/*.md` (tested), `~/.agents/AGENTS.md`, `~/.cline/` / root `AGENTS.md` (tested), `.cline/rules/`, `.clinerules/` | `~/.cline/skills/` (tested) / `.claude/skills/` (tested), `.cline/skills/`, `.clinerules/skills/`, `.agents/skills/` (installed) | hook scripts never run (4.1.26, tested); plugins in `~/.cline/plugins/` (tested) / `.cline/plugins/` |
| Codex | `~/.codex/AGENTS.md`, or `AGENTS.override.md` there, first non-empty one only / `AGENTS.override.md`, else `AGENTS.md`, else `project_doc_fallback_filenames`, one per folder from the git root down to the working folder (installed) | `~/.agents/skills/` / `.agents/skills/` in the working folder, its parent and the repo root (installed); admin `/etc/codex/skills/`; OpenAI's own skills sit on disk in `~/.codex/skills/.system/` | `~/.codex/hooks.json` or `[hooks]` in `~/.codex/config.toml` / `.codex/hooks.json`, run only in a trusted project and after `/hooks` review, re-review on every change (installed) |
| Copilot in VS Code | `~/.copilot/copilot-instructions.md` (installed), `~/.copilot/instructions/**/*.instructions.md` / `.github/copilot-instructions.md`, root and nested `AGENTS.md`, `.github/instructions/**/*.instructions.md`; no `CLAUDE.md` | `~/.copilot/skills/` / `.github/skills/` (both installed); `.claude/skills/` is listed for the deprecated Local harness only | `~/.copilot/hooks/`, `~/.copilot/settings.json` / `.github/hooks/*.json`, `.github/copilot/settings.json`; also reads `.claude/settings.json` and `.claude/settings.local.json`; preview, trusted folder |
| opencode | `~/.config/opencode/AGENTS.md`, else `~/.claude/CLAUDE.md` / `AGENTS.md` per folder up to the project root, `CLAUDE.md` where a folder has none; `instructions` in `opencode.jsonc` | `~/.config/opencode/skills/`, `~/.claude/skills/`, `~/.agents/skills/` / `.opencode/skills/`, `.claude/skills/`, `.agents/skills/` | no hooks; plugins in `~/.config/opencode/plugins/` / `.opencode/plugins/` |

Sources, read 2026-12-12: Claude Code [memory](https://code.claude.com/docs/en/memory),
[skills](https://code.claude.com/docs/en/skills), [hooks](https://code.claude.com/docs/en/hooks);
Cline: the sections below; Codex [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
[skills](https://learn.chatgpt.com/docs/build-skills), [hooks](https://learn.chatgpt.com/docs/hooks)
(developers.openai.com/codex now redirects there); Copilot
[instructions](https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference),
[skill locations](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference),
[hooks](https://code.visualstudio.com/docs/copilot/customization/hooks); opencode
[rules](https://opencode.ai/docs/rules/), [skills](https://opencode.ai/docs/skills/),
[plugins](https://opencode.ai/docs/plugins/). The installed strings were read with
`grep -a -o -F` on each client's bundled code.

What step 2 has to wire around:

- **Rules: root `AGENTS.md` reaches every tool but Claude Code, which gets it inlined in `CLAUDE.md`.**
  opencode takes a folder's `AGENTS.md` over its `CLAUDE.md`, so it sees what Cline sees.
- **Codex reads at most `project_doc_max_bytes`, 32 KiB by default, of rules.** `AGENTS.md` is
  34,672 bytes on agents/develop and the generated root copy 51,099 (it carries `BRANCH.md` and the
  handoff), so Codex loses the tail. The spoke has to raise the limit in a trusted project's config
  or trim the file.
- **Skills: no folder is read by all five.** `.claude/skills/` serves Claude Code, Cline and opencode;
  `.agents/skills/` serves Codex, Cline and opencode; Copilot's documented folder is `.github/skills/`.
  A copy or link in `.agents/skills/` and `.github/skills/` covers the rest.
- **Hooks: Claude Code, Codex and Copilot share one deny shape** (`hookSpecificOutput`,
  `permissionDecision: "deny"`, `permissionDecisionReason`; Codex also takes exit 2 with the reason on
  stderr). Copilot already reads `.claude/settings.json`. Cline and opencode need a plugin that
  calls the same guard script.
- **Unchecked:** whether the Copilot harness (not only Local) reads `.claude/skills/` (its bundled
  code holds the string twice); how an opencode plugin refuses a tool call (the docs show only a
  permission deny inside a tool); whether Codex trims the first file that crosses the limit or drops
  it whole; whether Copilot's `.claude/settings.json` reading matches Claude's matcher format.

## Rules files

| Harness | Reads | Does not read |
|---|---|---|
| Claude Code | `CLAUDE.md`; `@path` imports, up to four hops ([memory](https://code.claude.com/docs/en/memory)) | `AGENTS.md` while a `CLAUDE.md` exists, unless imported or the Project instructions setting is `claude-md-and-agents-md`; with no `CLAUDE.md`, v2.1.277+ reads `AGENTS.md` instead (same page) |
| Cline | `.cline/rules/` and the older `.clinerules/`, root `AGENTS.md`, `~/.agents/AGENTS.md`, global rules under `~/.cline/` ([rules](https://docs.cline.bot/customization/cline-rules), [configuration](https://docs.cline.bot/cline-cli/configuration)) | `CLAUDE.md` (not in any listed location); nested `AGENTS.md` files (not on either page, checked 2026-11-25) |
| Copilot | `.github/copilot-instructions.md` or root `AGENTS.md`, plus nested `AGENTS.md` files ([VS Code reference](https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference)); VS Code's deprecated Local harness (removed February 2027) also reads `CLAUDE.md`, with `chat.useAgentsMdFile` (on by default) and `chat.useClaudeMdFile` among its settings | `CLAUDE.md` (Copilot harness) |

- **Claude Code rules folders** ([memory](https://code.claude.com/docs/en/memory), checked
  2026-12-10): every `.md` in `~/.claude/rules/` or `.claude/rules/` loads, recursively; a `paths:`
  frontmatter list loads it only when a matching file is touched. User rules load before project
  rules with no precedence: on a conflict Claude may follow either. A project symlink to outside
  the repo needs a one-time approval and then loads only its rules without `paths`.
- **`AGENTS.md` loads in Cline even when `.clinerules/` exists**, and each rule can be toggled in
  the Rules panel. Unconditional rules load on every request.
- **On a code branch, Claude gets everything; from the repo, the others get only `AGENTS.md`** (Cline also loads its global rules). `agent-setup.sh`
  builds `CLAUDE.md` by reading `agents/develop:CLAUDE.md` line by line: `@BRANCH.md` becomes
  `BRANCH.md` plus the branch handoff, any other whole-line `@path` is inlined, and every other
  line passes through (`scripts/agent-setup.sh:119-145`). It also writes gitignored copies at the root:
  `AGENTS.md` with `BRANCH.md` and the branch handoff appended, and a plain `BRANCH.md`
  (`scripts/agent-setup.sh:185-196`). So every tool that reads the root `AGENTS.md` gets the plan
  and the handoff too.
- **Claude-only text belongs in `CLAUDE.md` below its imports:** it already reaches code branches
  through the pass-through above, with no script change.
- **Size:** Claude Code's guidance is under 200 lines per `CLAUDE.md`; "longer files consume more
  context and reduce adherence". A code-branch `CLAUDE.md` is about 795 lines (`AGENTS.md` 459,
  `BRANCH.md` 296, `CLAUDE.md` 37, plus the handoff; counted 2026-11-24).

## Skills

A skill is a folder with a `SKILL.md`: the harness shows the agent each skill's name and
description, and loads the body only when the task matches or the skill is invoked. Open standard,
adopted by Copilot and VS Code among others ([Anthropic](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation)).

| Harness | Project skill folders | Mid-session additions |
|---|---|---|
| Claude Code | `.claude/skills/` | picked up within the session; `/reload-skills` if a new one does not appear ([skills](https://code.claude.com/docs/en/skills)) |
| Cline | `.cline/skills/`, `.clinerules/skills/`, `.claude/skills/` ([skills](https://docs.cline.bot/customization/skills)); the CLI also lists `.agents/skills/` | unchecked: the list is shown "when you send a message" |
| Copilot | `.github/skills/`; the page lists one location per harness, "not every directory it recognizes" ([VS Code](https://code.visualstudio.com/docs/copilot/customization/agent-skills)) | unchecked |

- **One copy in `.claude/skills/` on `agents/develop` serves Claude Code and Cline.**
  `agent-setup.sh` already copies `.claude/` into every worktree, gitignored or listed in
  `info/exclude` (`agent-hooks.md`). Copilot would need a copy in `.github/skills/` plus an exclude
  entry, since code branches track `.github/`.
- **Cline:** an older copy of its skills page said skills need Settings → Features → Enable
  Skills; the current page does not. Unchecked.
- **A skill is chosen by its description, so use is not guaranteed.** Write the description as a
  trigger ("Use before running `git merge integration`"); for a step that matters, add a hook on
  the command (below).
- **Checking the skill list with headless `claude -p` did not work** (2026-12-02, three runs).
  `--disallowedTools` takes several values, so a prompt after it is read as tool names: send the
  prompt on stdin. With the prompt sent that way, the reply was a Stop-hook KB note saying "no
  skills listed", not a list. Check with `/skills` in an interactive session instead.

## Hooks

**Cline 4.1.26 lists hook scripts but never runs them; its plugins do run** (tested: "Cline in VS
Code, tested", below). The Cline column and the two Cline bullets under the table record what an
earlier version of its docs described, for a release that runs hook scripts again. Its hooks page
now only links to [SDK Plugins](https://docs.cline.bot/sdk/plugins.md). Current project configuration lives in `.cline/` (`rules/`, `workflows/`,
`skills/`, `hooks/`, `agents/`, `plugins/`), with `.clinerules/` read as "the older layout"; global
configuration is `~/.cline/`, shared by the IDE, CLI and SDK
([configuration](https://docs.cline.bot/cline-cli/configuration)). The configuration page does not
give hook file names or format.

| | Claude Code ([hooks](https://code.claude.com/docs/en/hooks)) | Cline ([hooks](https://docs.cline.bot/customization/hooks)) |
|---|---|---|
| Where | `.claude/settings.json` | `.cline/hooks/` (current layout) or `.clinerules/hooks/` (older); earlier docs: file named after the hook, extensionless, `chmod +x`, Settings → Features → Enable Hooks |
| Events | SessionStart, PreToolUse, Stop, … | TaskStart, TaskResume, TaskCancel, TaskComplete, PreToolUse, PostToolUse, UserPromptSubmit, PreCompact |
| Block a call | stdout `{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"…"}}` | stdout `{"cancel":true,"errorMessage":"…"}` |
| Add context | `additionalContext` in `hookSpecificOutput` | `contextModification`; reaches the next request, not the current tool call |
| Match a command | `"if": "Bash(git merge *)"`; best-effort, not for hard rules | read `preToolUse.parameters` from stdin |

- Cline stdout must hold only the JSON; debug output goes to stderr. Global hooks run before
  workspace ones, and either can cancel.
- **Cline's TaskComplete fires after the task finished;** the docs give no way for it to block
  completion. Enforce in `.githooks/` and CI; use TaskComplete to remind.

## Cline in VS Code, tested

Cline 4.1.26 in WSL, 2026-11-23. Re-test after a Cline update that mentions hooks, plugins, rules or skills.

- Hook scripts (`.cline/hooks/`, `~/.cline/hooks/`, ...) are listed in the Hooks tab but never run:
  tasks run on the SDK runtime, which does not call them.
- Plugins run, although the plugins page says they do not apply to VS Code yet. A file in
  `~/.cline/plugins/` exporting `{name, manifest: {capabilities: ["hooks"]}, hooks}` gets `beforeRun`,
  `beforeTool` (context keys `snapshot`, `tool`, `toolCall`, `input`) and `afterRun`.
  `{skip: true, reason}` from `beforeTool` refuses the call and the model sees the reason.
- Rules load: the root `AGENTS.md` (also the gitignored copy) and `~/Documents/Cline/Rules/*.md`.
- Skills load from `.claude/skills/` (shared with Claude Code) and `~/.cline/skills/`. The free
  model used a skill only when the task named it.
- Tool names: `run_commands` (`input.commands` is a list), `search_codebase`, `read_files`, `editor`.
- Cline has no command allowlist: auto-approve is per kind of action, and "safe commands" is the
  model's judgement. Switching a planned task to Act mode runs the plan without asking.
- A task's working folder is the VS Code window's folder: open the worktree the task belongs to.
- Read the vendor's docs to the end and grep the installed code before claiming coverage
  (`~/.vscode-server/extensions/saoudrizwan.claude-dev-<version>/dist/extension.js`).

## Cline plugin payloads

Read from Cline 4.1.28's installed code (`dist/plugin-runtime/node_modules/@cline/`), 2026-11-27;
the approval and blocking results were run on 4.1.26 the same day. The guard
(`scripts/cline/orcpub-guard.js`) is built on these; re-read them after a Cline update.

**Read the types, not the bundle.** The extension ships `@cline/*` minified with no `.d.ts` or
source maps, but the npm release of the same version keeps them, with doc comments: take the
version from the bundled `package.json`, then
`curl -sSL https://registry.npmjs.org/@cline/agents/-/agents-<v>.tgz | tar xz` into an empty
scratch folder (read only; nothing is run) and read `package/dist/*.d.ts` (hook result types are
in `@cline/shared`). Source: github.com/cline/cline. Checked 2026-12-05 on 0.2.2: the npm
`index.js` is not byte-identical to the bundled one (170.0k vs 170.3k), so confirm a behaviour in
the bundle with one grep. `agent-runtime.d.ts` documents `appendContext`: beforeRun fills it
before the run's first model request; beforeTool and afterTool during tool execution, flushed as
one user message after the tool results. Grepping the bundle for this took a Cline run 80 minutes.

- **Approval is per command.** `beforeTool` returning `{policy: {autoApprove: true}}` runs that
  call with no dialog; returning nothing shows Cline's Approve dialog, for that call only. Cline
  approves when `policy.autoApprove === true` or the global auto-approve setting covers the tool
  kind, so with global command auto-approve on, a plugin cannot make Cline ask.
- **Context:** `{snapshot, tool, toolCall, input}`. The tool name is `tool.name`
  (`toolCall.name` is empty). A returned `input` replaces the call's input.
- **No folder in the context:** `snapshot` holds `conversationId` (`conv_<n>_<x>`), not a cwd, and
  it is not the session folder's id (`<n>_<x>` under `~/.cline/data/sessions/`), so a session-file
  lookup by it finds nothing. A plugin may export `setup(api, {workspaceInfo})`: its `rootPath` was
  the window's folder in the demo (2026-11-27), and the guard used it.
- **The command auto-approve switch is `actions.executeSafeCommands`** in
  `~/.cline/data/globalState.json` (Cline's approval check reads only that one for commands);
  `executeAllCommands` can stay `true` while the "Execute commands" box is off.
- **Cline's settings file** (`~/.cline/data/globalState.json`) is rewritten from memory while VS Code
  runs: edits are lost.
- **Plugins load at the first task after a restart:** a file added or removed later is not seen
  until VS Code restarts (a removed one fails "Unknown sandbox plugin id").
- **`git log` hangs in Cline's terminal:** it is a terminal, so git starts its pager and waits;
  after 300 seconds Cline proceeds and leaves it running. `git --no-pager`, or `GIT_PAGER=cat` in
  the shell when `CLINE_ACTIVE` is set, avoids it.
- **"Proceed While Running"** belongs to a command already running (state
  `foreground_command_running`): it lets Cline continue without that command's output. It is not a
  tool call, so plugins never see it.
- **Tools that run or write:** `run_commands` (input a string, a list, or `{commands}`), `bash`
  (`{command}`), `editor` (`{path, ...}`), `edit`, `write`, and `apply_patch` (file names inside
  the patch text: `*** Update File: <path>`). Edit auto-approve covers the four write tools.
- **Cline chains commands:** 105 of 118 commands in 10 review tasks were chained, 63 began with
  `cd`. The guard's replay of them (`scripts/cline/replay-commands.json`) asks on 27 (22.9%); the
  rest are loops, `$VAR`, subshells and here-docs, which it does not parse.

## Models

What each model is good and bad at here, from tests and the claim log. Rules for every agent stay
in AGENTS.md; nothing here loosens them.

- **Nemotron 3.5 Super VL** (Cline, free). Uses a skill only when the task names it. Follows a
  fixed JSON result format (one trial). Its quotes and line numbers hold up, a few lines off at
  worst; its counts and totals do not: every count must come from a check (`count-and-compare`).
  Reads evidence right more often than it concludes right: its verdicts that change something
  are reviewed.
  Its "done" is not evidence: on row 2 (2026-11-26) it reported a word-for-word copy met when the
  file was 7 lines off, copied by line numbers read before the plan changed under it. Never edit a
  file a Cline task is reading; check its output with a script, not its report.

## Writing instructions that get followed

- **Every always-loaded line costs attention on every task:** keep only what the agent could not
  work out from the repo ([best practices](https://code.claude.com/docs/en/best-practices)).
- **Give the reason in a clause;** the model generalizes from it
  ([prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/be-clear-and-direct)).
- **Say what to do,** not what to avoid (same page).
- **Plain wording.** Stacked emphasis (IMPORTANT, capitals) makes current models over-apply a
  rule; a rule with no exceptions belongs in a hook or a deny rule (best practices).
- **Tier labels are not emphasis.** `MUST FOLLOW` / `SHOULD FOLLOW` tell the reader which tier a
  rule is in; no source tested section labels, so they stay.

## Corrections made on the way (2026-11-22)

- "Code branches lack `AGENTS.md`": wrong. `agent-setup.sh` copies it to the root of every
  set-up worktree.
- "Moving Claude-only text into `CLAUDE.md` needs an `agent-setup.sh` change": wrong; see Rules
  files.
- Cline's native `AGENTS.md` support was called "unverified" while its docs answered it in two
  searches. The rule that came out of it: check before you plan, and a dismissal needs a source as
  much as a confirmation does.

## Related

- [agent-hooks.md](agent-hooks.md): the git hooks and the one way to arm them
- [copilot-agents.md](copilot-agents.md): running a Copilot agent here
- [verification-discipline.md](verification-discipline.md): the bar for claims about code

## Notes folded from the PDF export and player-UI work (2026-11)

- (2026-11-27) a session restart kills background subagents mid-step (step 5 left an unpushed code commit + uncommitted tests). Record the stopping point in the branch handoff before a long subagent step, and check git status/log in its worktree after any restart before assuming anything landed.

## Harness traps

Moved word for word from `expertise-areas.md` (2026-12-03).
- Moved word for word from `expertise-areas.md` (2026-12-11):
  - **Never say "row N" bare** (owner, 2026-12-02): give its meaning every time, e.g. "row 7 (write the 13 skill files)". Handoff prompts open with the row's plain summary.
  - New harness ideas go INTO the plan's rows, never beside them (owner + reviewer, 2026-11-30: I proposed three skills as a side project; srd-data was already row 7). Skills only work with row 8's index and row 11's reminders: Nemotron ignores a skill unless it is named.
  - Install kits myself; UI toggles are the owner's. Claude launches Cline tasks itself, unattended (owner, 2026-12-07: "the point of these tests is to work out the kinks in claude launching and handling cline - you do it"); how: "Harness traps" in agent-harnesses.md. Never ask for a new VS Code window: Cline moves itself with `cd <wt> && `.

- Plan versions are major.minor.revision; a revision only corrects or rewords.
- Row 6 (2026-12-02): never `git stash` in orcpub-agents to "check HEAD state" (it reverted my uncommitted rewrite; `stash pop` saved it). Use `git show HEAD:<path>` instead.
- Never send Cline a `vscode://` task link while it is working: a link task replaces the running task (`initTask` calls `clearTask()`). From WSL, `xdg-open` opens a new folder-less window outside the guard. Detail: plan-agent-harness.md, "Several agents at once".
- Cline guard live check (2026-12-07):
  - Launch prompts for `code --openExternal "vscode://saoudrizwan.claude-dev/task?prompt=..."` must contain no `&`. An encoded `&&` (`%26%26`) was decoded on the way, and Cline got only the text before it. It then improvised, re-checking old briefs, and the owner approved commands for nothing.
  - A launch that returns 0 may start the task somewhere else. The link goes to whichever VS Code window is in front, including a Windows-side window on another project. That window's Cline has no guard, keeps its data under `/mnt/c/Users/<user>/.cline/`, and runs PowerShell. Aim it: add `&windowId=<N>` to the link (VS Code's URL router sends it to window N, `mainImpl.js` `URLHandlerRouter#routeCall`). N is the `window<N>` folder under `/mnt/c/Users/<user>/AppData/Roaming/Code/logs/<newest session>/` whose logs show `wsl+` and `projects/orcpub`; look it up each launch, since restarts renumber. Within a minute, check that `~/.cline/orcpub-guard/capture.log` has a new `beforeRun` line. Worked 2026-12-07 (window 1). A wait keyed on the log going quiet sat the full 60 minutes on a task that never reached WSL.
  - Cline picks up a newly copied `~/.cline/plugins/orcpub-guard.js` without a VS Code restart. The evidence: the canary's inode changed on the next tool call, and only the new atomic writer replaces the file.
  - A live check meant to run unattended uses only commands the guard runs. Check each one first with `require("~/.cline/plugins/orcpub-guard.js")._test.decide(cmd, makeEnv(root))`. `git commit --dry-run`, `git merge`, `rm` and `lein` all ask. The owner wants to walk away from a Cline run (2026-12-07).
- Moved word for word from `expertise-areas.md` (2026-12-07):
  A replay or self-test that copies the tool into its own test repo cannot show whether the tool reaches real checkouts: Cline's KB hook wrappers (row 10) passed theirs and would have gone silent on every code branch. Run one case from a real code checkout.
- Testing an unpushed `agent-setup.sh` (row 12, 2026-12-07): it reads `origin/agents/develop`, so run a copy with its `if git rev-parse --verify -q "origin/$KB"` line changed to `if false` (it then reads the local `agents/develop`, where the work is committed). Run the Cline canary cases with `HOME=<scratch>`, with `.cache` and `.m2` symlinked in, so the real `~/.cline` is untouched.
- A live Cline check of unpushed setup changes cannot run unattended: the guard runs only `git show origin/agents/develop:scripts/agent-setup.sh | bash ...` unasked (its `SETUP` pattern); `bash <copy>` and `scripts/agent-setup.sh` both ask. Push first, then launch.
- The guard runs the setup command unasked only bare: `cd <wt> && git show origin/agents/develop:scripts/agent-setup.sh | bash -s -- --cline` asks ("pipe into bash"), since its `SETUP` pattern is anchored to the whole command (checked with `_test.decide`, 2026-12-07). A Cline task in a worktree other than its window's folder therefore needs the owner's click for setup. Resolved 2026-12-09: the owner said yes, and the pattern now takes one leading `cd <absolute path> && ` (`5cdfa566c`).
- 2026-12-07, 16:38: `code --openExternal "vscode://...&windowId=1"` hung over 2 minutes and reached nothing: no `beforeRun` in `capture.log`, no new file under the VS Code logs or `/mnt/c/Users/<user>/.cline/`. Window 1 had worked earlier that day. Cause unchecked; run `code --openExternal` with `timeout 60`.
- Moved word for word from `expertise-areas.md` (2026-12-11, second move):
- Tooling agents need now (review-link fetching; again the same day, the claim checker in Cline's guard: "just add the py permissions needed now -_-") is not deferred to a later row just because the plan bundled it there: build it now and record it in the plan (owner, 2026-12-02).
- 2026-12-12: deleting "my backup refs" with a loop over `git for-each-ref refs/backup` also deleted
  three backup refs left by earlier sessions (`locale-safety-dirty`, `locale-safety-trailers-2`,
  `summer-fixes-dirty`). Refs are shared by every worktree of a repo, and nothing recorded their
  tips. Delete a ref by its exact name (`git update-ref -d refs/backup/<name>`), never by namespace.
  Recovery: `git fsck --no-reflogs --dangling`, matched by subject against the branch; the 16
  candidates sit under `refs/recovered/` in the orcpub-agents repo.
- 2026-12-12, owner corrections on the hub-and-spoke overhaul (dotfiles as the hub, each repo a spoke):
  - orcpub is the spoke that matters ("the most major with the most complex code and most
    requirements"). No second repo is touched until orcpub runs well on the hub; an example repo
    named in a question got picked up by a reviewer as if it were the plan.
  - Cheap paid models do the mechanical work and Claude directs and reviews. Doing everything on
    Claude spent most of a week's usage on talk about agent file setups.
  - Model choice per task is part of the overhaul: tiers named once in the hub, mapped to tasks in
    the repo's routing table. It is not a separate project.
  - A harness question once answered stays answered: no extra install is needed when the paid
    models already run in Claude Code and Cline. Reopening it cost a turn.
