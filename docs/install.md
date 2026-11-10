# Install

`agent-skills` installs plain Agent Skills folders into the directories each harness already scans. It does
not patch prompts, start a server, or modify agent configuration.

## Commands

```bash
# default profile, every supported agent, for the current user
./bin/agent-skills install --global

# one profile, one agent
./bin/agent-skills install --profile design --agent cursor --global

# named skills, current project
./bin/agent-skills install tdd code-review --agent codex

# see the plan without writing
./bin/agent-skills install --profile default --agent all --dry-run

# inspect and remove
./bin/agent-skills status --global
./bin/agent-skills doctor --global
./bin/agent-skills remove --global
```

`install` defaults to the `default` profile, the `all` agent set, and the current project. Add
`--global` for the user-level directories.

## Paths

| Agent | Global | Project |
| --- | --- | --- |
| `claude-code` | `~/.claude/skills` | `.claude/skills` |
| `codex` | `~/.agents/skills` | `.agents/skills` |
| `cursor` | `~/.cursor/skills` | `.agents/skills` |
| `opencode` | `~/.config/opencode/skills` | `.agents/skills` (also `.opencode/skills`) |
| `dsh` | `~/.dsh/skills` | `.dsh/skills` |
| `universal` | `~/.config/agents/skills` | `.agents/skills` |

DeepSeek Harness scans both `~/.dsh/skills` and `~/.agents/skills`. Codex, Cursor, OpenCode, and
DeepSeek all read a project-local `.agents/skills`, so the `all` set deduplicates to one project
directory. OpenCode also reads `.opencode/skills` and `~/.claude/skills`; see
[`opencode.md`](opencode.md).

## Symlink or copy

The default is a symlink from the agent directory to `vendor/<source>/<skill>` (or `skills/<skill>`
for skills written here) in this repository.

- One `git pull` updates every project and every agent.
- `--copy` writes a frozen copy for reproducibility or for a machine without this checkout.
- Copied files are hashed. If you edit a copy, `remove` will not delete it without `--force`.

## Manifest

The installer writes:

- `~/.agent-skills/manifest.json` for global installs.
- `<project>/.agent-skills/manifest.json` for project installs.

Each entry records the skill, source, method, install time, tree hash, and agent. `remove` only
touches paths in this manifest. An existing skill that this tool does not own is skipped, never
overwritten.

## Dependencies

`requires` is resolved transitively at install time. Installing `improve-codebase-architecture`
also installs `codebase-design`, `domain-modeling`, and `grilling`. The UI shows the count before
you copy the command.

## Troubleshooting

**The agent does not see the skill.** Check the path for that agent and restart the session. Claude
Code and Codex discover skills at session start. DeepSeek Harness watches its roots and refreshes
without a restart.

**A skill appears twice.** You installed it into both a shared and an agent-specific directory.
Remove one with `agent-skills remove --agent ...` or delete the redundant manifest entry. DeepSeek gives
`~/.dsh/skills` priority over `~/.agents/skills`.

**A symlink is broken.** You moved or cloned the repository. Re-run `./bin/agent-skills install ... --force`
from the new location, or remove and reinstall.

**A copied skill shows as modified.** You edited it. Use `--force` to replace it with the pinned
version, or remove it from the manifest and keep your version.

**A skill needs a CLI.** Some skills are wrappers around a tool:

- `agent-browser`: `npm i -g agent-browser && agent-browser install`.
- `rea`: `npx rea-agents setup`.
- `archify`: bundled Node CLI, no separate install.
- `council`: needs a harness that can run subagents on three providers.

The skill page lists the setup when one is required.

**Windows.** Symlinks may need Developer Mode or an elevated shell. The installer uses a junction for
directories and falls back to `--copy` if symlink creation fails.

## Per project

Let the agent choose with the `skill-hub` skill, or pick by hand:

```bash
./bin/agent-skills recommend "python api with postgres"
./bin/agent-skills install tdd api-and-interface-design --project ~/code/my-api --agent codex
```

Record the selection in the project's `AGENTS.md` so the next session knows what is installed and
why. `skill-hub` writes that section for you.
