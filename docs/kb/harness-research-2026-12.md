# Harness research, December 2026: how much of the plan still holds

Asked by the owner (2026-12-09) after two links: the New Stack's report of Anthropic's Claude Code
prompt cut, and Microsoft's Freehand paper. Read 2026-12-09; numbers are each source's own.

## Sources

- Anthropic, [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses)
  (Lance Martin): for Opus 5 and Fable 5, Claude Code "removed over 80% of its system prompt,
  including many fixed rules, with no measurable loss on coding evaluations"; older models keep the
  full prompt. Avoid boosters (IMPORTANT, MUST, CRITICAL), mandatory delegation, fixed sub-agent
  roles, redundant verification rituals. Keep required approvals, hard limits as backstops, narrow
  tools that enforce a boundary, completion criteria, and rules that say when and why. Its toy
  benchmark: forced delegation +55% cost per ticket, a reviewer on every tool call +89%, no accuracy
  gain. Audits: `/doctor prompt-audit` (CLAUDE.md, skills), `/claude-api harness-audit`.
  The [New Stack article](https://thenewstack.io/anthropic-claude-harness-audit/) reports it; its body
  did not load through WebFetch, and `scripts/fetch-share.js` takes only ChatGPT share links.
- [Freehand](https://microsoft.github.io/FreeHand/) (arXiv 2612.02442): a ~200-word prompt, one bash
  tool, model-edited history. Claims to beat first-party harnesses on frontier models; on lower-tier
  models the first-party harness still leads by 5.1 to 6.7 points. Self-reported.
- [Digital Applied's instruction-file audit](https://www.digitalapplied.com/blog/ai-agent-instruction-file-audit-what-we-cut):
  the 80% did not transfer (11% and 50% on their repos); the real defects were contradictions, stale
  rules and prose restating a linter. Keep non-inferrable lessons; move rules into gates; a one-line
  rule made a skill saves nothing, since skill descriptions load every session.

## Verdict against plan-agent-harness.md

- **Holds:** the Cline guard (rows 3, 11, 12), the benchmark (row 4), the claim checker (row 5),
  `kb-audit.sh` and its hooks (rows 9, 10), attempt budgets and fail-first. Row 11's injected skill
  reminders hold for Cline only: Nemotron ignores an unnamed skill ("Tested", fact 6), and Freehand's
  weaker-model result agrees.
- **At odds, outside the rows:** the generated `CLAUDE.md` loaded at every Claude session start
  (70,323 bytes, 983 lines on `feature/grant-rows`, 2026-12-07); 13 "MUST" in `AGENTS.md`; the
  Claude-only fixed delegation table; the per-turn stop-rules ritual.
- **Proposed, owner's call (2026-12-09):** one new row to measure, trim and re-measure the Claude
  entry point with row 4's benchmark, Cline side unchanged; whether the stop-rules ritual stays.

## Token and budget watching (2026-12-09)

- **Purpose (owner, 2026-12-09): agents, not the owner, need the budget,** to choose by cost
  mid-task (inline or subagent, keep a chat or start fresh, narrow or full check, another review
  round or stop). The owner is on a $20/month Pro plan, so the tooling itself must be cheap to
  build and run. A design serving only the owner (the `/usage` screen, a terminal display) misses it.
- **Transcripts carry per-call usage** (`~/.claude/projects/<project>/<session>.jsonl`, `message.usage`):
  fresh input, cache read, cache write split 1h/5m, output, thinking tokens, web search/fetch
  counts, plus `sessionId`, `cwd`, `gitBranch`, `isSidechain`, `effort`, `speed`, `version`.
  One reply repeats across several records: dedupe by session and message id. Counted 2026-12-09
  over all 23 transcripts here: 52,243 usage records, 22,984 unique calls, so raw sums run about
  2.3 times high. No limit percentages; the owner has a scraper for those (2026-12-09). Retention: Claude Code's `cleanupPeriodDays` default;
  the oldest left here on 2026-12-09 was from 2026-11-13. Account and organization ids are in the
  records too: never log them.
- **The VS Code panel runs the extension's own binary** (2.1.337 on 2026-12-09), not the CLI
  (2.1.311): check `ps` for `anthropic.claude-code-*/resources/native-binary/claude` before naming
  a version. No `statusLine` was configured. A reviewer cites upstream reports that the panel never
  runs a status line (unchecked here), and the status line is the only documented script feed of
  the 5-hour and 7-day `used_percentage` and `resets_at`. So agents in the panel likely cannot read
  the limits; transcript-only numbers add little to the context-size nudge that already exists.
- **The owner's design (2026-12-09):** the owner's scraper supplies the 5-hour and 7-day percentages;
  pattern analysis of percentage changes against deduped transcript tokens gives the limit line
  (tokens per point, and how each token type weighs); a `budget` command gives agents the reading,
  its age and the headroom at decision points; the tooling is shared through the dotfiles repo.
  Two review rounds pulled away from this (an owner-facing report, the cap estimate dropped); the
  owner overruled both.
- **The feed is the owner's Tidemark** (`codeGlaze/tidemark`, private; read 2026-12-09 at `ab1db0f`,
  `windows/src/usage.rs`): GET `https://api.anthropic.com/api/oauth/usage` with Claude Code's OAuth
  token from `~/.claude/.credentials.json` returns `five_hour`, `seven_day`, `seven_day_opus`,
  `seven_day_sonnet`, each `utilization` and `resets_at`. WSL has its own credentials file. The
  endpoint is rate limited (Tidemark's `DECISIONS.md`): one shared, cached reading, polled about
  every 15 minutes, never a fetch per agent call. Tidemark's "pace" (used against elapsed window)
  is the decision signal. Not yet called from here: it needs the owner's yes to use the token.

### The budget tool: fixed points (owner, 2026-12-09)

A review may argue how to meet these, never replace them.

1. **Purpose:** agents read the budget at decision points and choose the cheaper path; the owner's
   view is a by-product.
2. **Constraint:** the owner's $20/month Pro plan: small build, no benchmark runs, no per-call fetch.
3. **Limit feed:** Tidemark's endpoint with the Claude Code login token (owner's yes, 2026-12-09),
   one cached reading shared by every agent and repo, refreshed at most every ~15 minutes.
4. **Token data:** the transcripts, deduplicated by session and message id.
5. **The limit line:** learned from percentage changes against tokens spent, resets included.
6. **Shape:** one script in the dotfiles repo, installed per machine; a `budget` command any repo
   calls; a skill (or one instruction line) naming the decision points. Feed and `budget` first,
   the analysis second. This moves part of row 14 ahead of its turn.

**Terms (owner, 2026-12-09): personal, non-commercial use, accepted.** Anthropic's "Authentication
and credential use" section (code.claude.com/docs/en/legal-and-compliance) bars developers from
storing or routing other users' subscription tokens; it does not say whether a subscriber's own
local script may call their own usage endpoint, and reserves enforcement without notice. The
script stores no token and serves only the owner.

**The settled design** (from review round 3, judged against the fixed points; settled 2026-12-09):
- `budget` reads the cached reading locally and never waits. When the reading is over 15 minutes
  old it starts one detached refresh; the SessionStart hook does the same silently. No scheduler
  (the reviewer proposed one; dropped as extra calls and a process running while nobody works).
- The refresh takes a nonblocking lock, records the attempt first, uses a short timeout, validates
  the response, writes the snapshot atomically, and appends one sample per success (kept for the
  analysis). Separate last-attempt and last-success times.
- On 401: "quota unknown (auth)", with no refresh of the token itself. On a rate limit: honour
  Retry-After, at least 15 minutes, 30 when the header is absent. Offline: keep the last reading;
  stale after 20 minutes, unknown after 30 or once its reset passes.
- Output, for example: `5h 42% reset 1h40m | 7d 61% reset 2d06h | 7d pace 0.9x | sample 6m`.
- Token: read into memory only; sent only over HTTPS to the fixed Anthropic host and path, with no
  redirects; never in arguments, environment, logs, cache, history or model context. Pin the
  `anthropic-beta` value from Tidemark's source.
- Trigger: one instruction line naming four decision points (optional delegation; extending a long
  chat; widening checks past the required ones; an optional review round).
- Phase 2 (later): join samples with deduplicated transcript tokens, split at resets, show a pooled
  "observed local estimate" range first, per-type weights only once they hold across windows.
- Estimates: phase 1, 9 to 13 tool calls; phase 2, 11 to 17.

**Phase 1 built (2026-12-09, 7 tool calls):** `bin/budget` in `codeGlaze/dotfiles` (`e60eb9b`),
Python standard library only. The dotfiles repo had no `bin/` convention; `install.sh` now links
each `bin/` script into `~/.local/bin`. `budget --kick` is the silent form the SessionStart hook
calls; `budget --refresh` refreshes in the foreground through the same lock and cooldown. The
first smoke refresh returned 200 with Tidemark's headers: `5h 53% reset 2h39m | 7d 21% reset
3d21h | 7d pace 0.5x | sample 0m`. Machines without the dotfiles (Codespaces until install.sh
runs there) have no `budget`, hence "where installed" in AGENTS.md.

**Phase 2 built (2026-12-09):** `budget --analyze` (dotfiles `9f73d4a`) prints API-equivalent USD
per percentage point for the 5h and 7d windows, as a range. It joins the history samples with
this machine's transcripts (subagents included, deduplicated by session and message id) and splits
at resets, with 10 minutes' tolerance: `resets_at` jitters by fractions of a second between
samples. Each figure is a floor, since other devices and claude.ai also move the percentage. Prices
and cache multipliers (writes 1.25x for 5m, 2x for 1h; reads 0.1x, 0.05x on Opus 5.5 and Sonnet
5.5) come from Claude Code's claude-api skill, 2.1.337, cached 2026-11-03: update the table in the
script when prices change. Per-type weights (cache-read dollars against all others) show only after
6 runs over 3 reset windows, and only when a leave-one-window-out fit stays within 30%. Checked
on synthetic data with known answers ($0.0377 per point, weight 2.00x); on 2026-12-09 the real data
held one sample, so the first real estimate is still to be read.

**First real estimate (2026-12-09, 3 samples, one usable run per window):** 1 point of the 5h
window = $0.150 to $0.163 API-equivalent (a 24-point rise); 1 point of the 7d window = $0.339 to
$0.407 (an 11-point rise; an earlier 3-point read gave $0.94 to $1.87, so a few points is noise).
Observations only, floors, and not to be scaled up to a whole window yet. No per-type weight line
(needs 6 runs over 3 resets); an output-token weight waits until that fit qualifies.
Since then `--analyze` prints what it has instead of "not enough data": spend since
the last sample, and a rough figure for windows under 2 points, where n flat runs bound a point at
more than spend/n (each run rose under 1 shown point). A sample with a lapsed 5h window carries
`resets_at: null`; `runs()` ends the run there.

**Trap: a hook change takes effect one session late in each worktree.** `session-start.sh` runs the
worktree's own copy, then `agent-setup.sh` overwrites that copy from agents/develop. The `--kick`
line landed at 05:38 (`2782c2a83`); sessions at 05:54 and 06:01 ran the old copy and added no
sample, and a manual `budget --kick` worked at once. To check a hook change, start a second session
in that worktree. Still unchecked: that a session-launched kick survives the hook's exit.

**Every chat starts at 63k to 65k tokens of context before any work** (first reply of the six latest
chats here, 2026-12-10): the generated `CLAUDE.md` is 55 KB, the memory index 16 KB, plus the
skill and tool lists. A flat 150k nudge so fired after about 85k of work, so `handoff-nudge.sh`
now counts from the first reply's context (owner, 2026-12-10). At API prices a restart pays off
only after about 20 to 23 more calls: a chat's first call costs $0.35 to $0.39 (measured on the
same six; Claude Code writes the 1-hour cache, 2x input, and reuses about 17k to 23k already
cached), against about $0.017 saved per call at 150k. An idle gap that expires the cache costs
about $1.20 at 150k (a full 1-hour rewrite). A resume keeps the session's transcript, so a
resumed chat counts from its original start and can be nudged on its first reply. Whether the Pro
meter weighs cache reads that way is the open per-type weight check.

**Sample check, 2026-12-10:** 6 samples over 1d13h (12-09 05:30 to 12-10 18:30). The gaps (39 min
to 22 h) follow the owner's prompts, which came hours apart, not a broken kick. The prompt hook
(`161dc21c1`) went live only in sessions started after it was pushed, so no 15-min cadence has
been seen yet. Kicks fire only on a prompt or a session start, so one long agentic turn yields at
most one sample. `--analyze`: 5h point $0.087 to $0.096 (2 runs, 2 windows), 7d point $0.40 to
$0.43 (1 run): lower than the first single-run estimates. Per-type weights: not yet (need 6 runs
over 3 windows; 5h has 2 over 2, 7d 1 over 1), so the handoff-nudge and output-weight questions
wait.

**Dotfiles install, 2026-12-10 (read in `install.sh`, not run in a Codespace):** it links every
`bin/*` into `~/.local/bin`, so `budget` arrives wherever the install runs. It copies
`claude/CLAUDE.md` only when `~/.claude/CLAUDE.md` is missing, so a later edit in dotfiles never
reaches a machine that already has a copy. That file (55 lines, last changed 2026-02-28) still
carries orcpub and Codespace rules that another repo reported as noise; trimming it is row 14's
ground, waiting on the owner. The 7d per-type weights need three weekly windows: earliest about
2026-12-20 (the window open now resets 2026-12-13).
