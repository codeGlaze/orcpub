# The private repo: `codeGlaze/orcpub-private`

**Owner decision, 2026-12-12:** OpenCode and model-cost research (the owner's budget, usage and
subscriptions) does not go in this public repo. It lives in the private repo
`codeGlaze/orcpub-private`, cloned at `~/projects/orcpub-private` on the owner's machine
(`gh repo clone codeGlaze/orcpub-private`).

- **What is there:** `kb/model-supply-2026-12.md` (field scan, ranking, measured demand, the
  OpenCode Go day-one check) and `kb/plan-model-supply.md` (the harness plan's model supply section).
- **Write there, not here,** for anything about model prices, plans bought, usage or spend. A public
  page may link to it by name only.
- **The marker:** every private page starts with an HTML comment reading `PRIVATE:` followed by the
  repo's full name. Keep it on every new page.
- **Two push guards:**
  - The private repo's own `.githooks/pre-push` refuses any push except to itself, and only while
    GitHub reports it private. It fails closed. Arm it in every clone: `git config core.hooksPath .githooks`.
  - This repo's `.githooks/pre-push` refuses a push whose new commits add the marker.
- **History:** the model-supply commits of 2026-12-11 and 2026-12-12 were rewritten out of
  `agents/develop` on 2026-12-12 (18 commits became 6). GitHub still serves the old commits to
  anyone holding a SHA until GitHub Support purges them.
