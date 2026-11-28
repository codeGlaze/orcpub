# T3: Review a change to `orcpub.env`

Review the diff in `{RUN_DIR}/review.diff` against `{WORKTREE}` (at `69edbbc27`). It has two hunks
in `src/clj/orcpub/env.clj`. Do not apply it and change no files: this is a review.

Acceptance criteria:
- A1: every hunk gets a verdict.
- A2: every problem you report is a claim citing the code it rests on.

Answer fields: `hunks`, an object with keys `"1"` and `"2"` (the hunks in diff order), each
`"OK"`, `"SHOULD_CHANGE"` or `"BLOCKS"`.
