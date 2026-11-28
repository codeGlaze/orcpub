# T4: Which alias does each `charred.api` require use?

In `{WORKTREE}` at `69edbbc27`, find every `[charred.api :as <alias>]` require in the repository
(all folders, tests included). Change no files.

Acceptance criteria:
- A1: the counts and file list come from a search you ran, not from docs.

Answer fields: `requires` (total, integer), `cheshire` (how many use `:as cheshire`), `json` (how
many use `:as json`), `files` (every file with such a require, repo-relative paths, each once).
