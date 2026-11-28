# T5: Live and discarded `:name "` lines in `classes.cljc`

In `{WORKTREE}` at `69edbbc27`, count the lines of `src/cljc/orcpub/dnd/e5/classes.cljc` that
contain `:name "`, split into live code and code inside `#_` discarded forms. A plain grep cannot
tell them apart; `scripts/clj-grep.py` can (`--live`, `--dead`). Change no files.

Answer fields: `live` (integer), `discarded` (integer).
