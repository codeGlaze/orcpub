# T2: A value of only spaces is not treated as absent

`orcpub.env/value` (`src/clj/orcpub/env.clj`) returns `" "` for an environment variable set to a
single space. It should return nil, as it does for an empty one: the namespace docstring says a
blank value is an absent value. Fix it in `{WORKTREE}` and add a regression test.

Acceptance criteria:
- A1: `lein test orcpub.env-test` passes in `{WORKTREE}`.
- A2: your new test fails when the bug is put back.
- A3: only `src/clj/orcpub/env.clj` and `test/clj/orcpub/env_test.clj` change.

Run only `lein test orcpub.env-test`, not the whole suite, and one `lein` at a time.
