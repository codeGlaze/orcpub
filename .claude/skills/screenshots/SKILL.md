---
name: screenshots
description: Take, check and send screenshots or design mockups of the app or its PDFs. Use before any screenshot, mockup round, design review page or visual check, and when the image-read guard refuses a shot.
---

# Screenshots and mockups

The detail and the traps live in `docs/kb/mockup-review-pages.md` on agents/develop
(`git show origin/agents/develop:docs/kb/mockup-review-pages.md`). Read it before the first shot.

1. **Start from the harness, never a blank script.** Copy the nearest `scripts/design/*-mockups.js`
   (`mastery-mockups.js` is the worked example; `pdf-options-mockups.js` has the measuring helpers)
   and the browser toolbox (`docs/kb/plan-browser-toolbox.md`). Run it from a code worktree on your
   own port: `NODE_PATH=$PWD/scripts/e2e/node_modules SHOTS=<dir> E2E_PORT=<port> ./scripts/e2e/run.sh <script>`.
2. **Check by measuring, never by reading shots back.** Each scene gets PASS/FAIL checks from the
   live page: boxes, overlaps and overflow, contrast, and pixel statistics for textures and marks
   (`bgStats`, `markStats`, `peekCheck`, `popCheck`, `noOverflow`). A check that never failed proves
   nothing: break the thing once and see it fail.
3. **Shots are for the owner.** One review page per area, phone first (true 390px width), built from
   `mockup-review-template.html` or `pdf-review-page.py`, published as one Artifact; republish the same
   page for a new round.
4. **Run it in a subagent** with a tool-call limit, the run's output in a log file, and a short
   report back (checks passed, failed, shot paths). It never reads full shots either.
5. **A deliberate look by eye** (a design can only be judged by looking) reads a thumbnail, never
   the shot: `NODE_PATH=$PWD/scripts/e2e/node_modules node <agents>/scripts/design/look-thumb.js
   [--crop x,y,w,h] <shot>` writes at most 600px into `look/` beside it. The image-read guard
   (`.claude/hooks/image-read-guard.sh`) refuses shot and mockup paths outside `look/`.
