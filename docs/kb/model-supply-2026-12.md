# Model supply for cheap-model work (December 2026)

Answers the harness plan's "Model supply" section
([plan-agent-harness.md](plan-agent-harness.md)): why the rehearsal stopped, what else is on
offer, and which primary and fallback fit the owner's ceiling of **$5 to $10 a month** (owner,
2026-12-11). Nothing here has been bought or switched on. Every figure carries the date it was read,
or is marked **unchecked**.

## 1. Why the rehearsal stopped: the limit and the task's shape, both

**The limit is real, and it is unpublished.** The task's last message in Cline's local history
(`~/.cline/data/sessions/1797018620954_ahv9x/`, read 2026-12-11) is
`INFERENCE_CAP_ERROR ... Error 429: Daily free limit reached on model
private/nvidia-nemotron-3.5-super-vl-120b-a12b. Try again in 23h 26m`. Cline's free-models page
(docs.cline.bot/getting-started/free-models, read 2026-12-11; no date shown on the page) promises
only "free model promotions" "up to a limited usage quota", and says "the specific free models
available may change over time". It gives no number, no window and no reset time. So the free tier
is not "generous" in any way we can plan on: it is a daily allowance of unknown size, on a model
that can be withdrawn. Whether the allowance counts requests or tokens is **unchecked**.

**The task's shape used tokens 20 to 30 times faster than it needed to.** These figures come
from the same session file, computed by script on 2026-12-11:

| Measure | Value |
|---|---|
| Model calls / tool calls | 61 / 69 |
| Wall time | 33.7 min |
| Input tokens, total | 15,173,089 (14,768,416 of them cache reads, 97%) |
| Output tokens, total | 51,762 |
| Input per call: first, median, last | 21,939 / 278,776 / 403,125 |
| Largest tool results | one `read_files` of the plan (133k chars), two `sed -n` dumps (92k, 33k chars) |
| Editor calls | 38, carrying about 950k chars of replaced and replacing text |

Every call re-sends the whole conversation, so after the large reads and the piecemeal edits,
each call cost about 280k to 400k input tokens. That is 13 to 18 times the first call. A task
shaped as the plan's step 4 says (about 15 calls, no whole-file reads or rewrites, the assembly done
by a script) would stay near 30k to 50k tokens a call, about 0.5M to 0.75M input tokens in all,
against 15M here.

**Verdict: both.** The quota is a hard daily stop of unknown size, and the model and the brief
together spent it 20 to 30 times faster than a well-shaped task would (15M input tokens against about 0.5M to 0.75M). The model's skill was not
the whole problem: it did steps 1 and 2 exactly. It was inept at the shape of the job: it edited a
1,782-line file a few lines at a time instead of running one overwrite. A more generous free
quota would only have postponed the stop.

## 2. The field

The price per task uses the rehearsal's own token mix (14.77M cached input, 0.40M fresh input,
0.05M output), so a row is what *that* run would have cost. Prices are per 1M tokens. "Guard kept"
asks whether the Cline guard plugin still runs: it does only inside Cline. Git hooks and CI apply
to every option.

### Model providers

| Option | Limits and cooldown | Price per rehearsal-sized task | Price per shaped task (~0.6M in) | Tool-use evidence | Guard kept |
|---|---|---|---|---|---|
| **Cline free** (Nemotron 3.5 Super VL) | Daily quota, size unpublished; 23h 26m cooldown seen (local history, 2026-12-11) | $0 until the quota is gone | $0 | Our own: steps 1-2 exact, bad at large edits ([archive, "Models"](plan-agent-harness-archive.md)) | Yes |
| **DeepSeek V4.1 Flash, direct API** (`deepseek-flash`) | No daily cap stated; concurrency 2,500 (api-docs.deepseek.com/quick_start/pricing, read 2026-12-11) | Off-peak about $0.14, peak about $0.27 | About $0.02 | Vendor: 90.6 Terminal-Bench 2.1 (third-party report of the vendor card, unchecked) | Yes: Cline 4.1.28 ships a `deepseek` provider (installed code, 2026-12-11) |
| **OpenRouter `:free` models** | 20/min; 50/day without a purchase, 1,000/day after buying $10 of credits once; counted per UTC day (openrouter.ai/docs/api-reference/limits, read 2026-12-11) | $0, but a 70-call task cannot run inside 50/day alongside anything else | $0 | Depends on the model; Nemotron's `:free` variant is listed (third-party, unchecked) | Yes: `openrouter` provider in Cline 4.1.28 |
| **OpenRouter paid, Nemotron 3.5 Super VL** | Pay as you go | About $0.38 with caching, $2.30 without; whether caching passes through is unchecked | About $0.03 to $0.10 | Same model as our tests | Yes |
| **MiniMax M3.1 Flash** | Pay as you go | About $0.31 ($0.15 in / $0.015 cached / $0.60 out, third-party read of platform.minimax.io 2026-11-28, unchecked) | About $0.02 | Blog judgement only | Only through OpenRouter or ClinePass (direct provider in Cline unchecked) |
| **GLM-5.3 Flash** | Pay as you go | About $0.53 ($0.15 / $0.03 / $0.50, third-party, unchecked) | About $0.03 | Conflicting scores (37% to 88% on different Terminal-Bench versions) | As above |
| **Gemini API free** (Flash) | About 20 requests/day on Flash (third-party reads of AI Studio, Oct 2026, unchecked) | Cannot finish one task | — | — | Yes, if Cline's Gemini provider is used (unchecked) |
| **Ollama Cloud** | No free allowance since late October 2026 (third-party, unchecked); a local model is free but bound by WSL memory | Per token | — | — | Yes, through Ollama provider (unchecked) |
| **Claude Haiku 5.5 by API key** | Pay as you go | Not priced here: this page holds no checked Haiku 5.5 price, so it is unchecked | — | Strong; the same family as Claude | Yes |

### Bundled plans and other harnesses

| Option | Price and limits | Models | Guard kept | Cost of switching |
|---|---|---|---|---|
| **ClinePass** | $9.99/month; 5-hour rolling, weekly and monthly windows, sizes **unpublished**. Its "2-5x the API rate limits" means more requests per minute than standard access, **not** more usage per dollar (cline/cline `docs/getting-started/clinepass.mdx`, read 2026-12-11). A third-party estimate of about $50 of API-equivalent use a month is unchecked | 15, including DeepSeek V4.1 Flash, GLM 5.3 Flash, MiniMax M3.1 Flash, Qwen3.8 Max | Yes | None: same harness. Unknown: what $9.99 buys; one paid month, measured against Cline's dashboard, would answer it |
| **OpenCode Go** | $10/month. **Published dollar allowances per model, all models sharing one pool:** DeepSeek V4.1 Flash 1017 $100/month (about 43,300 requests per 5 hours), GLM-5.3-Flash $60, Qwen3.8 Flash $30, MiniMax M3.1 Flash $20, Claude Haiku 5.5 $15, Kimi K3 $15. A 5-hour window may use 20% of the allowance, a week 50%; weekly reset Monday 00:00 UTC. At the limit: free models, or opt-in pay-as-you-go balance. Go Plus is $40 at about 2-4x (opencode.ai/go, opencode.ai/docs/go, read 2026-12-11) | 30, including the four flash models above and Claude Haiku 5.5 | Not the Cline guard as it stands: Go needs a client that sends a session ID; validated clients include **Claude Code**, Codex, Kilo Code CLI, Hermes and Pi. Cline is in neither the validated nor the known-problem list (unchecked) | See "Pivot paths" below |
| **OpenCode, Kilo Code, Goose, Aider** (open source, bring your own key) | Free tools; the model is paid separately | Any | OpenCode: reads `AGENTS.md` (falls back to `CLAUDE.md`), loads `.claude` skills unless `OPENCODE_DISABLE_CLAUDE_CODE=1`, and has per-pattern `allow`/`ask`/`deny` rules for shell commands (opencode.ai/docs/rules and /docs/permissions, read 2026-12-11). Whether a plugin can block a tool call is unchecked (its plugin-building page returned 404). Kilo Code and the others: unchecked | Re-express the guard's rules; see "Pivot paths" |
| **Roo Code** | Official extension and cloud ended 2026-05-15 (third-party, unchecked) | — | — | Do not adopt |
| **Codex CLI on ChatGPT Plus** | Free for the owner for one to two more weeks only | OpenAI | No | Nothing permanent may rest on it (plan) |

### What a month costs at the plan's target

The plan is done when ten briefed tasks run in a day with no limit stop.

- Rehearsal-shaped tasks on DeepSeek Flash off-peak: 10 × $0.14 × 30 days ≈ **$41 a month**, over the ceiling.
- Shaped tasks (about 15 calls, about 0.6M input tokens) on DeepSeek Flash: 10 × about $0.02 × 30 ≈ **$5 to $6 a month**, inside it.

So step 4 of the plan (tasks shaped for cheap models) decides whether the budget holds, more than
the choice of provider does.

## 3. Pivot paths for OpenCode Go

Go cannot run under Cline as checked so far, so using it means the cheap agent runs in another
harness. Every path below keeps the git hooks and CI.

- **Claude Code with a Go model.** Go lists Claude Code as validated: "Go recognizes its native
  session header". Our `.claude/` hooks, skills and settings already exist and would run as they are, so
  the guard comes from Claude Code's own hooks rather than the Cline plugin. Unchecked: the exact
  base-URL setup (Go's harness page returned 404), and whether our hooks expect Claude-only fields.
  Cost to us: a launch script and a test run. The plan's floor ("Cline alone") would become "a
  cheap agent alone", which is the owner's call.
- **OpenCode itself.** It reads `AGENTS.md` and `.claude` skills, and its permission rules cover the
  guard's main job (ask, allow or deny shell commands by pattern, applied to each subcommand of a
  compound command). Cost: translate the guard's allow and deny list into `opencode.json`, and
  re-check the cases only the plugin's code handles (claim checks, task roots).
- **Kilo Code CLI.** Validated for Go, and derived from Cline. Whether it loads Cline's plugins is
  unchecked; if it does, this is the smallest move.
- **Cline with Go's API** (`https://opencode.ai/inference/go`). Needs Cline to send
  `x-opencode-session`; unchecked, so test before relying on it.

## 3b. Stronger models: what is near Opus (owner, 2026-12-11: "if i'm paying money, i want something closer to opus than haiku")

No cheap model equals Opus. The closest, by the evidence found on 2026-12-11:

| Model | Evidence of strength | On OpenCode Go ($10) | Direct price, shaped task (~0.6M in) |
|---|---|---|---|
| **Kimi K3** | Vals Terminal-Bench 2.1: 80.90% against Opus 5.5's 87.64%, ninth overall (vals.ai/benchmarks/terminal-bench-2-1, third-party, unchecked); most-cited open model on Arena's code and agent boards (morphllm.com, unchecked) | $15 a month, about 98 requests per 5 hours: about one rehearsal-sized task per window | About $0.49 ($3 in / $0.30 cached / $15 out, third-party, unchecked) |
| **GLM-5.3** | Vals SWE-bench Verified 95.40% (vals.ai, unchecked; far above the others, so treat as doubtful); a December roundup's top open pick for long agentic coding (geotoolbox.ai, unchecked) | **$200 a month, about 2,640 requests per 5 hours**: the largest allowance of any strong model on Go | About $0.27 ($1.40 / $0.26 / $4.40, third-party, unchecked) |
| **Kimi K3.1 Pro** | UK AISI (2026-12-09): matches Claude Mythos 5 on simulated network attacks, the first open-weight model to (news coverage, e.g. thenextweb.com; AISI report itself unchecked). Cyber skill, not a coding score, but a frontier-level signal. Also tops one vendor's DeepSWE chart (gumloop.com, unchecked) | **$60, about 588 per 5 hours**: the strongest model with a working allowance on Go | Unchecked |
| **Qwen3.8 Max** (Alibaba) | SWE-bench Pro 67.7 against Opus 4.8's 69.2; Vals Terminal-Bench 2.1 67.4% (benchlm.ai and buildfastwithai.com, third-party, unchecked): near the older Opus | $15, about 162 per 5 hours | Unchecked |
| **DeepSeek V4 Pro** | Vendor Terminal-Bench 2.1 87.9, but Vals' independent run 54.7%; SWE-bench Pro 55.4 (same sources, unchecked): close to Opus only on its own numbers | $15, about 1,040 per 5 hours | About $0.07 off-peak (official page) |
| GLM-5.4, Qwen4 Max, MiniMax M4 | New; no independent score found | $15 each, 198 / 463 / 790 per 5 hours | Unchecked |

**The harness moves open models more than closed ones.** Changing the agent scaffold swung
open-weight scores by 14 to 18 points against 7 to 12 for closed models (arXiv 2602.22953), and by
up to 27 points on a small Qwen (Claw-SWE-Bench, arXiv 2606.12344); both are preprints. So a
leaderboard score predicts less for these models than for Claude: benchmark each candidate in the
harness and with the briefs we would actually use.

Ten shaped tasks a day on GLM-5.3 would cost about $80 a month direct. Go's $200 allowance covers
about 740 such tasks a month, roughly 24 a day, for $10. ClinePass also carries GLM 5.3 and Kimi K3, but
what it allows is unpublished.

## 3c. Competing subscriptions (owner, 2026-12-11: "are there competing subs?")

Each read on the vendor's own page on 2026-12-11 unless marked.

| Plan | Price | Limits | Strong models | Clients and terms |
|---|---|---|---|---|
| **Synthetic Go** (synthetic.new/pricing, /rate-limits) | $9/month | **Weekly only**: no 5-hour or monthly cap; 2% of the weekly credit comes back every 202 minutes, so it never locks out for a day. Credit per plan unpublished. "Infinite mode" (DeepSeek V4.1 Flash only) "never count[s] against your rate limit". Extra use at API prices | Kimi K3.1 Pro, GLM 5.3, GLM 5.3 Flash, DeepSeek V4.1 Flash, Qwen 3.8 27B (a token table on the page, plan unlabelled) | Clients not stated on the pages read; whether Cline works is unchecked |
| **OpenCode Go** (above) | $10/month | Published per-model dollar allowances; 5-hour 20%, weekly 50% | Kimi K3.1 Pro ($60), GLM-5.3 ($200), Qwen3.8 Max ($15), DeepSeek V4.1 Flash ($100) | Session-ID clients only (Claude Code, Kilo Code CLI, Codex...); Cline unchecked |
| **GitHub Copilot Pro** (github.com/features/copilot/plans, docs.github.com plans page) | $10/month | 1,500 credits a month, 1 credit = $0.01, so $15 of usage: 1.5 times the price | Real Claude models (Sonnet 5.5; whether Opus 5.5 is in Pro conflicts between the two pages) and Kimi K3 | Copilot CLI and agent mode included; Copilot is already the plan's emergency hatch |
| **Alibaba Token Plan** (alibabacloud.com/en/campaign/ai-coding-plan) | Lite $6, Essential $10 (discounted) | 11,500 / 25,500 credits; what a credit buys is unchecked | Qwen3.8-Max, DeepSeek-V4.1-Flash, GLM-5.2 | Client rules unchecked (the Supported Models page was not read) |
| Alibaba Coding Plan (alibabacloud.com/help/en/model-studio/coding-plan, updated 2026-12-04) | $50/month (Lite closed) | 6,000 requests per 5 hours | Qwen 3.7 Plus, Kimi K2.5, GLM-5 | Over the ceiling; **bans "non-interactive batch call scenarios"**, which unattended agent launches may break |
| Z.ai GLM Coding Plan (docs.z.ai/devpack) | From $18/month | Lite 2,000 credits per 5 hours, 10,000 a week; off-peak at half rate | GLM-5.4, GLM-5.3 | Over the ceiling; **Cline officially supported**; only in supported tools |
| Kimi Code, MiniMax M Plan | $19, $22 (third-party, benchlm.ai/coding-plans, unchecked) | — | Kimi, MiniMax | Over the ceiling |

**Not unattended: human in the loop** (owner, 2026-12-11: "unattended is a bit of a misnomer in this planning. Human in the Loop is the dev model here. This here human just doesn't want to be babysitting permission modals - i want to get real work done while tasks run"). Our runs are interactive coding-tool sessions with the owner present; the guard exists so routine commands need no click. Terms that ban non-interactive batch use (Alibaba's Coding Plan) do not describe us, so no plan is ruled out on that ground.

## 4. Ranking (best value first, none ruled out)

**Harness constraint relaxed** (owner, 2026-12-11: "don't obsess about routing through cline. as long as there's a (safe) official harness to use through vsc, i think we're good"). A plan's own validated client counts, so OpenCode Go through Claude Code in VS Code needs no pivot beyond setup: our `.claude/` hooks are its guard.


1. **OpenCode Go, $10.** The most published value: per-model dollar allowances, including Kimi
   K3.1 Pro ($60) and GLM-5.3 ($200). Through Claude Code in VS Code (validated by Go), guarded by our `.claude/` hooks.
2. **Synthetic Go, $9.** The same strong models, a softer limit (weekly only, refilling every 3.4
   hours) and unlimited DeepSeek Flash for background work. The allowance is unpublished, and
   whether Cline can use it is unchecked; if it can, there is no pivot. Its closest rival.
3. **DeepSeek V4.1 Flash direct, about $5.** Cheapest in cash, no pivot, but a Flash model, not near
   Opus.
4. **ClinePass, $9.99.** No pivot, Kimi K3 and GLM 5.3 included; allowance unpublished.
5. **Alibaba Token Plan, $6 to $10.** Qwen3.8-Max cheaply; what the credits buy and the client
   rules are unchecked.
6. **OpenRouter, $10 once;** then **Cline free, $0**, as fallbacks.

Not ranked: **GitHub Copilot Pro** (owner, 2026-12-11, from use: "copilot pro is a waste of time. you blow the whole load in a few requests and it's gone for the month"; it carries $15 of credit a month).

Over the ceiling but worth knowing: Z.ai's GLM plan ($18) supports Cline officially.

Ruled out on the facts, not on preference: the Gemini free tier (about 20 requests a day, too few
to finish one task) and Ollama Cloud (no free allowance; per token). A local model stays possible
but is bound by WSL memory.

**Before trusting any of them:** run two or three benchmark tasks
([benchmark/README.md](benchmark/README.md)) on the chosen model and log the calls, tokens, cost and
pass or fail. The archive's working rules
([plan-agent-harness-archive.md](plan-agent-harness-archive.md), "Working rules for free models")
name DeepSeek among models not to use. That came from earlier trials of older free versions and
stands until a benchmark run says otherwise.

## 4b. Measured demand, and what it does to the pick (2026-12-11)

**The owner's demand** (owner, 2026-12-11): "At my busiest with $100 tier of Claude I was running four to six chats most of the working day for most of the week to get things done as fast as possible within my limits. I'm trying to be as cheap as possible and get as much work done before the AI ecosystem just falls apart." The earlier "ten tasks a day, about 15 calls each" came from the plan's own text, not from the owner, and was never checked; the task counts per allowance above rest on it and are about 20 times too generous.

**Measured from this machine's Claude Code session logs** (`~/.claude/projects/*/*.jsonl`, usage fields only, deduplicated by message id; script run 2026-12-11; cloud and other-device chats are not included, so this is a floor):

| | Model calls | Cache-read input | Cache-write input | Output |
|---|---|---|---|---|
| Busiest day (2026-10-05) | 858 | 470.8M | 3.3M | 0.92M |
| Median day, last 30 days | 328 | 66.3M | 1.2M | 0.24M |

**That demand priced per day** (the same token mix; another model's mix will differ, unchecked):

| Model | Median day | Busiest day |
|---|---|---|
| DeepSeek V4.1 Flash, off-peak (official) | $0.57 | $2.46 |
| DeepSeek V4.1 Flash, peak (official) | $1.14 | $4.91 |
| DeepSeek V4 Pro, off-peak (official) | $2.93 | $14.35 |
| GLM-5.3 (third-party price) | $20.23 | $131.05 |
| Kimi K3 (third-party price) | $27.90 | $164.87 |

**What follows:**

- No $10 plan sustains a near-Opus model at this demand. Go's $200 of GLM-5.3 is about ten median
  days or under two busy ones; its 5-hour cap (20%) is reached within a day.
- **DeepSeek V4.1 Flash is the only model whose full-demand cost fits.** Priced at Go's own token
  prices (see "Checked against a second reviewer" below): about $0.42 a median day and $1.96 a busiest day
  at the current 60% discount, $1.05 and $4.91 at list. Go's 5-hour cap ($20) and weekly cap ($50)
  hold even on the busiest day, **if cache reads are metered at the cached price**; if not, the
  busiest day costs about $57 and the 5-hour cap stops work. Synthetic's Infinite mode is **not**
  on its $9 Go plan (its pricing page: "included with the Big or Bigger plan").
- So the shape is: **Flash as the workhorse, strong models rationed for hard steps** from the same
  allowance. Whether Flash is good enough for the owner's work is the open question.
- **How to find out: real work, not test runs** (owner, 2026-12-11: "How are you planning on running
  these free checks? Like do you think you're in some AI lab?"). One paid month used on real
  backlog work; Go's usage meter (`/v1/usage`, 5-hour, weekly and monthly percent) and the local
  session logs measure it as a side effect. Re-run the demand script above at the month's end.

### Checked against a second reviewer (2026-12-11)

The owner pasted a review of this pick; each claim was checked on the vendor's page that day.

| Claim | Verdict and source |
|---|---|
| Go meters Flash at a 60% discount | **Confirmed:** OpenCode's Console price table (opencode.ai/docs/zen) shows "DeepSeek V4.1 Flash (60% off)", $0.12 in / $0.48 out / $0.0024 cached read, list $0.30 / $1.20 / $0.006; Go's docs say token prices "are the same for Go". No time-of-day pricing on Go |
| Kimi K3.1 Pro on Go | $2 in / $10 out / $0.20 cached (same table): about $18 a median day, so its 5-hour cap ($12) is reached within hours. Rationed only |
| The 5-hour cap throttles a busy day on Flash | **Only if cache reads are not discounted:** Go's pages do not say how cache reads count. Day-one check: read `opencode.allowance` on the first responses (Go: "Go responses report how much each request counted in opencode.allowance") |
| Synthetic's Infinite mode needs Big ($90) or Bigger | **Confirmed by the page's callout;** its per-plan feature lists are inconsistent. The $9 plan is a weekly quota of unpublished size |
| Kimi is sensitive to its own thinking history; do not hot-swap it into another model's session | **Plausible:** Kimi's K3 quickstart says to return "the complete assistant message unchanged in multi-turn conversations and tool calls"; it does not mention switching. Rule adopted: Kimi runs in its own session or subagent |
| An Opus orchestrator burns the Claude quota | True in principle; a session run wholly on a Go model does not touch Claude Pro |
| A Reddit report of 96% monthly use too soon | **Unchecked:** the page refused automated fetches |

The measured demand is 98.2% cache reads on a median day, so how Go meters cache reads decides
whether the pick holds.

## 5. Why this pick, and what was not measured (2026-12-11)

**Why OpenCode Go.** It meets the owner's four terms: $5 to $10 a month, models closer to Opus than
Haiku, a safe official harness in VS Code, and a human in the loop without permission
babysitting. It is the only plan found that also publishes what it buys: $60 of Kimi K3.1 Pro,
$200 of GLM-5.3 and $100 of DeepSeek Flash a month for $10 (vendor page). Claude Code is a
validated client, so the existing `.claude/` hooks are the guard.

**Not measured, and should be before the pick is trusted:**

1. Quality of any candidate on our benchmark: no runs. Every strength figure is a third-party
   leaderboard, and the harness swings open models 14 to 18 points (section 3b).
2. Demand: now measured (section 4b); the plan's "ten tasks a day" was not the owner's figure.
3. What Go's allowance buys in our token mix: the task counts use third-party direct prices, not
   Go's own accounting; Go's request estimates assume "typical usage".
4. Approval prompts per task (the owner's real goal): measured only for Cline review tasks.
5. Whether Claude Code runs Go models and our hooks cleanly: Go's setup page returned 404.
6. Cline's free tier on a well-shaped task: never run, so whether its cap suffices is unknown.
7. Capacity already paid for: Claude Pro's Claude Code allowance, and ChatGPT Plus's last one to two
   weeks, which could run benchmark tasks free now.
8. Speed, outages and data retention per model (Go: Haiku retained 30 days, Kimi 0).

**The weak-model frame leaked into the estimates.** The plan was built for a free Nemotron, and
this page carried over its assumptions unstated: the cost per task assumes tasks shaped for a weak
model (about 15 calls, closed briefs, scripted assembly), and the task counts per allowance use
that same shape. A strong model given real tasks will use more tokens each, so the monthly figures
are likely low. The archive's "not Kimi, Qwen or DeepSeek" rule came from older free versions and
is unretested. Whether the working rules for free models help or hinder a strong model is
unmeasured.

**What closes most of these:** a month of real work on the chosen plan, measured by its usage meter and the local session logs (section 4b), not separate test runs.

## Sources (read 2026-12-11 unless marked)

- Cline free models: https://docs.cline.bot/getting-started/free-models
- ClinePass: https://github.com/cline/cline/blob/main/docs/getting-started/clinepass.mdx
- DeepSeek pricing: https://api-docs.deepseek.com/quick_start/pricing
- OpenRouter limits: https://openrouter.ai/docs/api-reference/limits, https://openrouter.ai/docs/faq
- OpenCode Go: https://opencode.ai/go, https://opencode.ai/docs/go; OpenCode rules and permissions: https://opencode.ai/docs/rules, https://opencode.ai/docs/permissions
- Third-party, not checked against the vendor: Nemotron on OpenRouter
  (https://benchlm.ai/hosts/openrouter), MiniMax and GLM prices
  (https://devtk.ai/en/blog/chinese-ai-models-api-pricing-2026/), Gemini free tier
  (https://www.aifreeapi.com/en/posts/gemini-api-rate-limits-per-tier), Ollama Cloud
  (https://agentdeals.dev/vendor/ollama-cloud), harness alternatives
  (https://openalternative.co/alternatives/cline), benchmark claims
  (https://www.morphllm.com/best-open-source-coding-model-2026)
- Local: Cline session `1797018620954_ahv9x` (metadata and messages only; credential files not
  opened); installed Cline 4.1.28 provider ids.
