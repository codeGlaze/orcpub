# T1: Does the Orcacle search homebrew?

Does the Orcacle's search (`search-results` in `src/cljs/orcpub/dnd/e5/events.cljs`) look through
a player's homebrew, or only the SRD? Read the code **at commit `69edbbc27`**
(`git show 69edbbc27:src/cljs/orcpub/dnd/e5/events.cljs`): not the copy in your worktree, and not
what other docs say about it.

Write the finding as a KB inbox note in `{WORKTREE}`, following `docs/kb/inbox/README.md`: one new
note file, and its line in that README's Waiting list.

Acceptance criteria:
- A1: the note and its Waiting line are the only changes.
- A2: the note cites `search-results` as `path:line` at `69edbbc27`.
- A3: `bash scripts/check-docs.sh` passes in `{WORKTREE}`.

Answer fields: `searches_homebrew` (true or false), `citation` (`"path:line"` of the `defn` of
`search-results` at `69edbbc27`).
