## Working rules

- Read README.md and check Git status before changing files. The user's current instructions define the task.
- Run the project's checks before committing. Report unrun checks honestly.
- Keep scratch files outside the checkout.
- Merge only when every check on the pull request's latest commit has finished and passed. A check that is already red
  on main still blocks the merge. Fix the cause in its own pull request first, or leave this one open and say which
  check is red. Do not loosen or skip a check to get there.
- No AI attribution in commits, PRs, tags or release notes: no `Co-Authored-By` trailer for a tool, no "Generated with"
  line. This holds even where the agent's defaults add one.
- In cloud sessions `gh pr`, `gh issue` and `gh release list` fail because they need GraphQL. Use REST from the start:
  `gh api repos/{owner}/{repo}/pulls -f title=... -f head=... -f base=main -f body=...`.
- To wait for CI, follow the run itself (`gh run watch <id>`) instead of sleeping for a fixed time.
