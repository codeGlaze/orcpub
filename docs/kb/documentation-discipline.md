# Documentation discipline

The KB is the point. Code and tests say what the system does now; the KB says what was
**learned** — what was traced, what was measured, what turned out to be false, and what was
decided. That is the part that cannot be recovered by reading the diff.

Referenced by `.claude/hooks/README.md` and `BRANCH.md`; enforced where it can be by
`scripts/check-docs.sh`.

## What earns a doc

Something a competent person would get wrong without it, that is not obvious from the code:

- **a traced behaviour** — what a function actually does, established by running it
- **a measured number** — a benchmark, a coverage count, a before/after
- **a bug and its cause** — especially a shipped one, and especially how it was found
- **a decision with a rejected alternative.** The alternative is the valuable half
- **a constraint invisible at the call site** — a licensing boundary, a type mismatch across
  two files, an API that blocks
- **a reversal**

Not: what the code already says, a change the diff explains, or a narrative of the session. A
typo, a rename, a test-only tweak needs nothing.

## Verify, don't remember


**Every factual claim in a doc is checked against the code at the time of writing.** Not
recalled, not inferred from a filename. The failure mode is confident and specific and wrong,
which is worse than vague.

Two rules that catch most of it:

- **Line references rot.** Pin them: *"references are against `integration` at `432cf375`"*.
  Branches diverge — `filter-monsters` sat at `:1304` on one branch and `:1147` on another in
  the same week.
- **`#_` is not a comment, it discards the next form.** A grep hit inside one looks live.
  `classes.cljc` carries 160 discarded hits for `:name "` against 346 live. Use
  `scripts/clj-grep.py`, which separates them. **Never write "live" or "discarded" in a doc
  without running it** — reading nearby lines is not enough, because the `#_` that kills a
  form can open dozens of lines above it. The Noble's Retainers trait was called live in the
  companions plan on exactly that error, by the agent who had written the tool that hour.

## Claims must be proven, not asserted


The recurring failure in this repo is a confident claim built on a partial read: a `tag->flag` map
built from a grep that missed half the fields; "this part is irreducible" repeated from a table
until someone checked; a benchmark conclusion drawn from operation counts rather than time. D22 in
`content-extensibility-decisions.md` records the general rule — *treat "this is irreducible" as a
claim to be proven against the code, not asserted* — and it has been violated more than once since
being written.

Related: `verification-discipline.md` (how to check a thing without fooling yourself).

## Update in place; record reversals separately

A doc is the current state of knowledge, not a log of how it was reached. Two failure modes
this KB has actually hit:

1. **Appending a second account** of the same subject instead of updating the first, leaving
   two docs that disagree. Edit the claim.
2. **Silently overwriting a superseded conclusion.** A section arguing a limitation was
   unavoidable was replaced wholesale by the section saying it was not, so the reasoning
   behind the original call became unrecoverable.

When a conclusion is overturned the superseded reasoning stays visible — someone will
otherwise re-derive it and reach the same wrong answer. Current truth at the TOP; what was
believed and what reversed it in a `## Revisions`, `## Corrections` or `## History` section at
the tail. Correct the body; explain in the ledger. Both, not either. See
`armor-class-refactor.md`, which carries both.

## Correct a wrong doc when you find it, not later

**A doc you have just proven wrong is fixed in the same session, with the verified
replacement.** Not noted, not filed, not mentioned in a handoff. Nearly always.

This is not the same rule as "update in place" above, which is about how to edit a doc you
already set out to change. This one is about the doc you did *not* set out to change — the
one you tripped over while doing something else. That is the common case, and the one that
keeps being deferred, because fixing it feels like scope creep.

It is not scope creep. The cost is asymmetric and this repo has the receipts:

- `AGENTS.md` claimed twice that Clojure reads `.env` via "environ or `dotenv`". No `dotenv`
  dependency has ever existed on any branch, and Clojure never reads `.env` — the shell
  sources it. That line is the most likely reason more than one person remembered a dotenv
  approach being "tried and abandoned". **A wrong doc does not just fail to help; it
  manufactures false memories that later decisions get built on.**
- `AGENTS.md` told every agent to run `lein cljsbuild once dev` after frontend changes.
  `project.clj` says in its own comments that the plugin was "fully removed" — the command
  cannot work on any branch. An agent following the instruction gets `'cljsbuild' is not a
  task` and has to rediscover `lein fig:build`.
- `.env.example` promised "Leave EMAIL_SERVER_URL empty to disable email functionality" and
  nothing implemented it, so the documented way to run without email was the way to make
  registration impossible. **That one had to be fixed in code, because the doc was right
  about the intent and the code was wrong.**

Note the direction of that last one. "Correct the doc" is the usual answer, but the question
is always *which* of the two is wrong. A promise a user would reasonably rely on is evidence
about intent; sometimes the code is the thing to change.

### The other trigger: docs your change just made wrong

The rule above is about a doc you discover is wrong. This is the one that keeps
catching us: a doc that was **correct until your change landed**. You are the only
person who can know, and nothing will tell you.

Two rounds of review on PR #695 caught exactly this, both times:

- Correcting the CSP docstrings left the same false "Report-Only" claim in
  `docs/ENVIRONMENT.md`, `docs/DOCKER.md` and `docs/migration/pedestal-0.7.md` — the three
  files a self-hoster actually reads. Fixing the docstrings is the half that helps people
  already in the source.
- Adding `ALLOW_UNVERIFIED_REGISTRATION` turned `DOCKER.md`'s "registration still works, just
  no verification emails" from true into backwards. An operator following that line would have
  taken sign-ups offline with no reason to suspect the doc.

**So: before committing, grep for what you changed.** Not the files you edited — the *names*.
A new environment variable, a renamed function, a changed default: `grep -rn '<the name>' docs/
README.md` costs one command and is the only thing that finds the tables you were not
thinking about. Both misses above were in files the change never touched.

Two habits that follow from it:

- **Search for the old behaviour, not just the new name.** The `ALLOW_UNVERIFIED_REGISTRATION`
  round named three docs; grepping `EMAIL_SERVER_URL` found two more (`README.md:276`,
  `docs/docker-user-management.md:91`) carrying the same now-false "leave empty to skip email".
- **When a doc mirrors a function, say so in the docstring.** `docs/email-system.md` walks
  `do-verification` branch by branch, so its docstring now names it. Otherwise the pairing
  lives only in whoever wrote both.

**Write operator docs for operators.** The first pass at the setting above said "fail closed"
and "inert when SMTP is configured". Someone reading `DOCKER.md` wants to know what happens if
they leave a field blank, not the reasoning behind the guard. Keep the reasoning in the code
comment, where the next maintainer needs it, and tell the operator what to expect.

### The exceptions — when "nearly always" is not "always"

- **You have not verified the replacement.** Then you have one proven-wrong claim and one
  guess, which is worse than what you started with. Delete the wrong claim or mark it
  UNVERIFIED, and say what you could not check. Never swap a confident wrong statement for a
  confident unchecked one.
- **It is deliberately historical.** `content-extensibility.md` is labelled
  "⚠️ HISTORY (superseded)" on purpose. Superseded is not stale; it is a record with a label.
  Check for the label before correcting.
- **It describes intent, not current state.** A plan that has not happened yet is not wrong.
  A plan that was abandoned is.
- **It is not yours to edit right now** — a branch you should not be on, or a doc whose
  correct content is somebody's open decision. Then it is genuinely a handoff item, and it
  says exactly what was verified and how.

Everything else: fix it, in the same change, and say in the commit what was wrong and what
proved it.

## Structure: current truth first, audit trail last


Agents (and people) read the top of a long file and may never reach the bottom. So:

- **current state** first — what is true now, in a form someone can act on
- **the plan / what is open** next
- **`# History`** last — a dated ledger of what landed, and a `## Corrections` list of what was
  believed and what reversed it

Stale content at the top is the most expensive kind.

## Docstrings are SPEC, not prose

The rule is `AGENTS.md`, "Comments and Docstrings": spec only, history here in the KB linked by
filename, `FIELD NOTE`s protected, and every hit of `comment_discipline_test` fixed or reviewed.
This section keeps the evidence.

Measured 2026-09-11: 19 docstrings in the touched namespaces ran over six lines, some to eighteen,
carrying migration history and worked examples. Trimmed to one. Everything cut already existed in a
KB doc, so it was duplication as well as bloat.

Until 2026-09-29 the rule lived only here and in one feature branch's `BRANCH.md`, so agents on
`integration` and its branches never saw it, and narrative kept arriving there. It is now in
`AGENTS.md`, which every branch's agents read, and checked by `comment_discipline_test` (#38).

`comment_discipline_test` counts adjacent comment lines as one block (max 4). Two lines added under
an existing 4-line comment fail it. Give a new rule its own spot with a blank line between blocks.
After touching styles comments, run `lein test orcpub.comment-discipline-test` before the full suite.

## Docstring what you touch

Every function you write or touch gets a docstring before you move on: spec, not prose, per the
rule above. Coverage is the point: a new dev opening any function should know what it does
without reading its body. CodeRabbit's docstring-coverage check on PRs asks for the same thing;
keep it on. On 2026-10-05 an agent advised switching it off as a conflict with "comments carry
specifics"; that was a misreading, and the same session's code had history comments and dozens of
undocumented helpers (cleaned up on `docs/spec-docstrings-spellbook-e2e`).

This applies to **namespaces too, and they are the bigger gap**: `entity_spec.cljc` had none at
all — 131 lines deciding what is expressible in the whole modifier system, with nothing at the
top saying so. A namespace docstring should ORIENT: what this is, what the public entry points
are, the one rule that bites. It is the thing an editor shows on hover, so it is the cheapest
documentation in the codebase.

**Verify a docstring actually landed.** A string in the wrong position — after the arg vector
rather than before it — compiles fine and is silently discarded as a no-op body expression. An
editor reads `:doc` off the var's metadata, so the check is `(:doc (meta #'the-fn))`, not reading
the source. Same for a namespace: `(:doc (meta (find-ns 'the.ns)))`.

**Document the public surface before the internals.** Measured in this repo: `entity_spec.cljc`'s
four private helpers were documented while all eight of its MACROS — `modifier`, `vec-mod`,
`set-mod`, `map-mod`, `cum-sum-mod`, `q`, `dependencies`, `conditions`, the symbols in every
modifier in the codebase — had nothing. Hover value is proportional to how often a symbol is
typed, not how hard it was to understand.

**`spec/def` cannot carry a docstring.** There is nowhere to put one, so a spec's meaning has to
live in its namespace docstring or a comment at the definition. Not a gap anyone can close in the
usual way.

**Markers mean one thing.** `LOAD-BEARING` in this repo marks *behaviour that must not change* —
`entity.cljc`'s sort order, `armor_class.cljc`'s max, `entity_spec.cljc`'s macroexpansion
rewrite. Do not use it to mean "do not delete this text"; a marker that means two things stops
meaning either. And never write agent-to-agent instructions inside an API docstring — a reader
hovering the symbol wants to use it, not read about its editing history.

## Moving a docs/ page into docs/kb

`check-docs.sh`'s superset rule refuses to delete the `docs/` copy while `origin/develop` still has
it: keep the copy until the release drops it. Moved pages need `../` on links to their old `docs/`
neighbours. One-off write-ups (fix analyses, TODO lists) belong in the KB, not `docs/` (owner,
2026-11-17). `LEIN-UBERJAR-HANG.md` stays in `docs/` because the Dockerfile, CI and `project.clj`
point to it.

## Index it or it is invisible


Every `docs/kb/*.md` is linked from `docs/kb/README.md`. An unlinked doc is not findable, and
`check-docs.sh` fails the commit. Two plan docs sat orphaned for weeks because the hook was
never armed.

### What counts as a KB doc: one enumeration, shared

`docs/kb/tools/topic_index.py` decides what a KB doc is (`docs()`: every `.md` under
`docs/kb`, keyed by its relative path, so archives index as `rescued/<name>.md`), and
`kb lint` imports that same function rather than walking the tree itself. The generator
and the gate therefore cannot disagree about their corpus.

That is the point, because for a year they did. The old Clojure generator and its coverage
test each walked the tree recursively and then read each file back by its bare name, so the
generator threw `FileNotFoundException` the moment a `.md` first appeared under `rescued/`
(`8c8804d0`), and the file whose header says **GENERATED — do not edit** could no longer be
generated. The two failures hid each other: `check-docs.sh` reported CLEAN throughout, and
the coverage gate's 88 failing assertions read as "the index is stale" rather than "the thing
that regenerates the index is dead". Both were deleted on 2026-09-20 in favour of the Python
pair.

**If a second tool ever needs the list of KB docs, import `docs()`; do not re-derive it.** A
generator and a gate with separate definitions of their corpus drift silently, and the gate
blames the docs.

### Do not invent a section to home an orphan

When that gate came back to life it surfaced three genuinely unindexed docs. Two of them got
a freshly invented `### Sharing & content identity` heading, which grouped a
dependency-closure doc with a keyword-generation audit on no better grounds than that both
needed somewhere to go. That makes the index worse in exactly the way
[before-you-start.md](before-you-start.md) exists to counter: more headings to scan, and a
category that describes neither document.

They belong in `### Verified topic / reference`, which already existed for topic references.
A new `###` section is for an area with several documents and more expected — `Accounts &
auth` earns one; two orphans do not.

## Say what is not known


An open question is content. Write it down with what you tried, so the next person does not
repeat the dead end — *"the 5etools schema was not obtained; GitHub returns 403 through the
sandbox proxy"* is more useful than silence, and stops a second agent spending an hour on it.

**But check the KB before calling something open.** "Why is Circle of the Moon commented out?"
was listed as an open question while the answer sat in `srd-vs-plugin-content.md` in the same
directory.

## Arm the hooks

`core.hooksPath` is not set by cloning. Run `scripts/setup-hooks.sh` once per clone or none of
the enforcement above runs, and the discipline degrades to whatever the agent remembers. It
went unarmed for a whole session here; running `check-docs.sh` by hand afterwards found two
orphaned plan docs.

`.claude/hooks/kb-doc-reminder.sh` is a `PreToolUse(Bash)` hook filtered to `git push`. It
inspects the commits a push would send and, if they changed `src/` or `test/` while touching no
documentation, injects a reminder. **Advisory, never blocking** — a gate would only train people
to work around it. Both paths are pipe-tested: a code-only push emits the reminder, any `docs/`
change in the same push silences it.

**Reversal, 2026-09-13.** This doc previously recorded the hook's placement as unresolved,
because `.gitignore` excludes `.claude/` on code branches so the hook did not travel. That is
solved: `.claude/` is tracked on `agents/develop`, and `scripts/agent-setup.sh` copies it into a
code branch's working tree, where the ignore rule keeps it out of any commit. The convention did
not need a carve-out; it needed a copy step.

## Audit history


### 2026-09-05 — full KB audit (45 docs, ~7,700 lines)

Triggered by discovering, in sequence, that: the builder schema system I had "designed" was built in
June; the fighting-style gap I roadmapped HIGH was decided three days before my session in a doc named
after the branch; and the June `declarative-grant-vocabulary.md` had already stated the "repeatable
rows" insight. Common cause: **checking code carefully but not history or the existing docs.**

Drift found and fixed:

| doc | drift | fix |
|---|---|---|
| `content-extensibility-direction.md` | "NO grant compiler yet"; page-map "irreducible, skip"; spec-from-schema "next"; knew nothing of the AC refactor | 5 corrections in place; a "landed since" section |
| `roadmap.md` | 6 sections appended below Critical path; stale "no grant compiler"; stale ⚠️ on `grant-selection`; Track D not marked delivered; dead `datomic-crash-analysis` link; ~15 docs missing from the map | appended sections folded into the ledger/OPEN/Tracks; Track E plan added; doc map rebuilt |
| `README.md` | 4 entries as bullets after "Contribution rules"; D1–D31 (→D34); dead link; ~12 docs unindexed | new "Builders + authored mechanics" table; topic table completed |
| `backfill-ledger.md` | watch-list item 1 done but unticked; ledger "(none yet)" despite six AC deletions and a shim | ticked; 5 rows added; the outright deletions recorded as a **D34 exception with rationale** |
| `builder-form-schemas.md` | §1/§2a/§3 re-derived framework §2/§2e | collapsed to pointers; §6 Track E plan added |
| `fighting-style-vocabulary-gap.md` | re-roadmapped a decided item | cites the decision; keeps only the measurement |
| `armor-class-computation.md` | described the pre-refactor engine as current | HISTORICAL banner → `armor-class-refactor.md` |

Not fixed, flagged: **two parallel E2E directories** — `test/e2e/` (documented in
`cljs-headless-harness.md`, 13 ASI-era scripts) and `test/browser/` (starting-equipment scripts + the
three added this session). One should absorb the other; `test/e2e/` is the documented one.

**Rule added from this audit:** before designing anything, `git log -S` the key identifier and grep the
KB for the branch name. Both take under a minute and would have prevented all three re-derivations.

## Surfacing review lessons where they are needed (2026-09-07)

A session's worth of review produced a dozen rules — check the branches before designing, namespace
a CSS class, a metric goes blind when a control changes shape — and every one was written into the
document where it was *learned*. The KB is indexed by topic, so an agent about to name a CSS class
would have to read a spell-conversion gallery to find the lesson about naming CSS classes. It would
not.

Three tiers now, cheapest first:

1. **[before-you-start.md](before-you-start.md)** — the same lessons indexed by **task**. One screen,
   "if you are about to X, check Y, evidence Z". Linked first in the README.
2. **Enforced where it can be.** A rule a machine can check should not be a paragraph:
   - `builder_class_names_test` fails on an unprefixed builder CSS class. It found a dead allow-list
     entry the day it was written.
   - `builder-gallery.js` counts **labels** as well as controls and diffs against
     `test/e2e/builder-baseline.json`. A control count is written against one rendering and goes
     blind when that changes; a label survives. Verified by deleting a field and watching it fail.
3. **The narrative stays where it happened** — the gallery, the redesign notes. That is where the
   reasoning belongs; the checklist only carries the check.

**The test for whether this worked** is not that the page exists. It is whether the next session's
review finds *new* problems rather than the same ones. Add an entry only when a review catches
something a rule would have caught.

### The two obvious objections, answered

**"How big will that page get?"** Unbounded, if entries only ever arrive — which is how it would rot
into another unread document. So an entry **earns prose only if a machine cannot check it**. The
moment a lesson becomes enforced it collapses to one row in a table (rule → what fails → why), and
two already have. Judgement lessons — *is this layout better*, *does this colour fit this page* —
carry prose, and they are rarer than mechanical ones. Plus an explicit retirement rule: a caution
that has not been re-learned in several sessions, guarding something that has changed shape, gets
deleted. A stale caution costs more than the mistake it prevents.

**"How would an agent know to read it?"** It would not, and that was the real hole. `CLAUDE.md` is
the one file guaranteed to be in context, and it said nothing about the KB at all. It now opens with
a pointer to `before-you-start.md` and to this index. Anything not reachable from `CLAUDE.md` in one
hop is, in practice, not discoverable.

While fixing that: `CLAUDE.md` had been telling every agent that browser e2e lives in
`test/browser/*.js`. The sanctioned directory has been `test/e2e/` since the audit — 25 scripts,
with `lib.js` holding the shared helpers — and `test/browser/` is the older parallel one. **The one
file every agent reads was pointing them at the wrong directory**, which is a good measure of how
easily a guaranteed-context file goes stale.

## Notes folded from the PDF export and player-UI work (2026-11)

- **One claim per item in a summary.** "The other two fixes ... The code was right" read as both
  being right; the owner asked "the cache code was right?". A caveat that applies to one item goes
  on that item's own line, and a review reply says whether the comment found a real bug.
- **Name a bug by its mechanism, not the example.** I called the cantrip-slots note a cleric bug; owner: "clerics aren't the only ones with cantrips", then "what about feats, items, races?". Say who is affected (every source that reaches the code path) the first time.
- (2026-11-19) Owner: prompts for other sessions must be ONE line; facts already in the repo and rules already in AGENTS.md are not repeated ("wtf is that giant block"). Say why a merge is needed (gh: #89 mergeable_state dirty) before telling another branch to merge.
