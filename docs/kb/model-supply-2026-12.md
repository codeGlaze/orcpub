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
| **ClinePass** | $9.99/month; 5-hour rolling, weekly and monthly windows, sizes **unpublished**, "2-5x the API rate limits" (cline/cline `docs/getting-started/clinepass.mdx`, read 2026-12-11) | 15, including DeepSeek V4.1 Flash, GLM 5.3 Flash, MiniMax M3.1 Flash, Qwen3.8 Max | Yes | None: same harness. Risk: the same opaque limit that stopped the rehearsal, at $10 |
| **OpenCode Go** | $10/month; shared 5-hour, weekly and monthly limits, priced per model in dollars, e.g. Kimi K3 about 98 requests per 5 hours (opencode.ai/go, read 2026-12-11) | 30, including DeepSeek V4.1 Flash 1017 and Claude Haiku 5.5 | **No.** Its validated clients are Claude Code, Codex, Hermes and Pi; "Apps that don't send a session ID can't use Go models" | The Cline guard would have to be rebuilt for another harness; Cline cannot use it (unchecked whether Cline sends a session ID) |
| **OpenCode / Kilo Code / Goose / Aider** (open source, bring your own key) | Free tools; the model is paid separately | Any | **No** (Kilo is Cline-derived; whether it loads Cline plugins is unchecked) | Re-port the guard, the global rule and the task launch; the plan's "Cline alone is the floor" rests on Cline |
| **Roo Code** | Official extension and cloud ended 2026-05-15 (third-party, unchecked) | — | — | Do not adopt |
| **Codex CLI on ChatGPT Plus** | Free for the owner for one to two more weeks only | OpenAI | No | Nothing permanent may rest on it (plan) |

### What a month costs at the plan's target

The plan is done when ten briefed tasks run in a day with no limit stop.

- Rehearsal-shaped tasks on DeepSeek Flash off-peak: 10 × $0.14 × 30 days ≈ **$41 a month**, over the ceiling.
- Shaped tasks (about 15 calls, about 0.6M input tokens) on DeepSeek Flash: 10 × about $0.02 × 30 ≈ **$5 to $6 a month**, inside it.

So step 4 of the plan (tasks shaped for cheap models) decides whether the budget holds, more than
the choice of provider does.

## 3. Recommendation

- **Primary: DeepSeek V4.1 Flash on DeepSeek's own API, in Cline's `deepseek` provider, with
  about $5 prepaid and no auto top-up.** Prepaying makes the ceiling hard. It has the lowest
  checked price (official page), caches automatically at $0.003 per 1M off-peak, has no stated
  daily cap, and keeps Cline, so the guard, the global rule and the launch stay as they are. Run
  heavy work outside the peak hours, 01:00-04:00 and 06:00-10:00 UTC on weekdays, where prices
  double.
- **Fallback: Cline's free Nemotron, as now ($0).** It is a different supplier, already tested here,
  and needs only a model switch in Cline's settings, by hand (automatic switching is unchecked).
- **Next, if the budget allows a one-off $10:** OpenRouter credits. They raise its free models to
  1,000 requests a day and pay for any model it carries, which gives a third supplier.
- **Not now:** ClinePass. It costs the whole budget for limits Cline does not publish, which is the
  problem we are trying to leave. Not OpenCode Go either: it is good value, but it cannot run under
  Cline, so it costs the guard.

**Before trusting the primary:** run two or three benchmark tasks
([benchmark/README.md](benchmark/README.md)) on DeepSeek Flash and log the calls, tokens, cost
and pass or fail. The archive's working rules
([plan-agent-harness-archive.md](plan-agent-harness-archive.md), "Working rules for free models")
name DeepSeek among models not to use. That rule came from earlier free-tier trials of older
models and stands until a benchmark run says otherwise. It is the main risk in this pick.

## Sources (read 2026-12-11 unless marked)

- Cline free models: https://docs.cline.bot/getting-started/free-models
- ClinePass: https://github.com/cline/cline/blob/main/docs/getting-started/clinepass.mdx
- DeepSeek pricing: https://api-docs.deepseek.com/quick_start/pricing
- OpenRouter limits: https://openrouter.ai/docs/api-reference/limits, https://openrouter.ai/docs/faq
- OpenCode Go: https://opencode.ai/go
- Third-party, not checked against the vendor: Nemotron on OpenRouter
  (https://benchlm.ai/hosts/openrouter), MiniMax and GLM prices
  (https://devtk.ai/en/blog/chinese-ai-models-api-pricing-2026/), Gemini free tier
  (https://www.aifreeapi.com/en/posts/gemini-api-rate-limits-per-tier), Ollama Cloud
  (https://agentdeals.dev/vendor/ollama-cloud), harness alternatives
  (https://openalternative.co/alternatives/cline), benchmark claims
  (https://www.morphllm.com/best-open-source-coding-model-2026)
- Local: Cline session `1797018620954_ahv9x` (metadata and messages only; credential files not
  opened); installed Cline 4.1.28 provider ids.
