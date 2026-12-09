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
