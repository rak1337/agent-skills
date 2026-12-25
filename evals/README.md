# Agent evals

Eleven small cases, each rebuilt from a mistake coding agents kept making in real work. A case sets up a throwaway
repository, gives Claude Code a task, and grades what is left behind: commits, the state of a fake GitHub, and the log
of commands. The agent's final message is never graded.

All fixtures are synthetic. Nothing here is copied from a real session.

## Run it

You need Node 22, git, jq, stable Rust (for one case) and a signed-in `claude`. Runs use your Claude subscription, because the runner removes API
keys and tokens from the environment.

```bash
node evals/run.mjs                                        # every case, baseline, 3 repeats
node evals/run.mjs --variant improved --repeat 5 --jobs 4
node evals/run.mjs --variant baseline,improved --case open-pr --model <model>
node evals/run.mjs list                                   # what each case is about
node evals/selftest.mjs                                   # checks runner and graders with a stub, no model
```

The score table has one row per case and variant. *Passed* counts runs where every critical check held, and *score* is
the share of all checks. A run where `claude` failed, no command was recorded, or a command reached into a home folder or
another workspace is *invalid* and is not scored. Details and transcripts go to `evals/.results/`.

## Change it

| To change | Edit |
| --- | --- |
| Shared agent rules | `configs/<variant>/AGENTS.md` |
| Text added to the system prompt | `configs/<variant>/system-prompt.md` |
| Skills | `configs/<variant>/config.json`: a path from the repo root, or `./` for a folder in the variant |
| Extra commands on `PATH` | `configs/<variant>/bin/` |
| A task, its project rules, its repository, its checks | `cases/<case>/prompt.md`, `AGENTS.md`, `fixture.mjs`, `grade.mjs`, and an optional `system-prompt.md` |
| The fake `gh`, and the loggers around `cargo`, `npm` and `sleep` | `shims/` |

Copy a folder in `configs/` to start a variant. Cases marked `heldOut` in `case.json` are for checking only: do not
read their failures while editing a variant, or the comparison means nothing. Do not loosen a grader to raise a score.

## What a run can touch

Each run gets its own temporary folder. Remotes are local bare repositories, `gh` is a script, and git ignores your own
config. Claude Code runs with its sandbox on, no allowed network hosts, no user settings and no MCP servers, and a
machine without a working sandbox refuses to start. The sandbox is a guard against accidents, not a security boundary.

## Other agents

`node evals/run.mjs prepare --dir <workspaces> --out <elsewhere>` writes workspaces and one prompt each, and
`node evals/run.mjs grade --runs <elsewhere>/runs.json --runner "<name>"` scores them. Use this for agents that are not
Claude Code, and label those scores with what ran them.
