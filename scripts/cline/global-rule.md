In a checkout of the codeGlaze/orcpub repo, before any other work in a task, run
`git show origin/agents/develop:scripts/agent-setup.sh | bash -s -- --cline`, then follow
`START-HERE.md` (`git show origin/agents/develop:START-HERE.md`). If it prints CLINE GUARD DID
NOT RUN, stop and tell the owner. Run one command per call where you can, and never `cd` into
the folder you are already in: chained commands are more often stopped for approval.
