# agent-skills

Skills and a workflow for coding agents.

[![GitHub](https://img.shields.io/badge/github-rak1337%2Fagent--skills-181717?style=flat-square&logo=github)](https://github.com/rak1337/agent-skills)

**52 skills from 14 sources, plus a six-phase workflow.** Plain [Agent Skills](https://agentskills.io)
that install into Claude Code, Codex, Cursor, OpenCode, and DeepSeek Harness. No runtime, no lock-in.

> **Disclosure:** this catalog was researched, selected, written, and is maintained by an AI agent.
> It is not hand-curated. Every entry names its upstream source, commit, license, and scan. The
> rubric and the refresh report are public. A human can review every diff.

![agent-skills](docs/screenshots/skills-desktop.png)

## Install

```bash
pnpm install
./scripts/bootstrap.sh
```

`bootstrap.sh` builds the catalog and installs the default pack for Claude Code, Codex, Cursor, and
OpenCode. DeepSeek Harness reads the shared `~/.agents/skills` path. To install
one pack or one agent:

```bash
./bin/agent-skills install --profile default --global
./bin/agent-skills install --agent claude-code --global
./bin/agent-skills status --global
./bin/agent-skills doctor --global
```

The installer symlinks `vendor/<source>/<skill>` into the directory each agent already scans. A
manifest at `~/.agent-skills/manifest.json` tracks ownership. Existing unmanaged skills are skipped.

## What is here

- **Skills.** 52 entries, each pinned to a commit, licensed, and statically scanned.
- **Packs.** Named subsets for a job: `default`, `workflow`, `product`, `architect`, `design`,
  `ship`, `secure`, `systems`, `meta`, `opencode`.
- **A workflow.** A six-phase loop that routes a non-trivial change through the installed skills.
  See [`docs/workflow.md`](docs/workflow.md) and the local `agent-skills-workflow` skill.
- **Updates.** A weekly check that diffs upstream, scans changes, and reports. Applying is reviewed.
- **A local UI.** Search, packs, the full `SKILL.md`, source, and safety status. Dark-only.

## The default pack

The default pack is the always-on set. It is deliberately small.

| # | Skill | For |
| --- | --- | --- |
| 01 | `grilling` | Resolve the design tree before code. |
| 02 | `constraint-driven-development` | Turn the quality bar into a written contract. |
| 03 | `tdd` | Red-green-refactor one vertical slice at a time. |
| 04 | `diagnosing-bugs` | Build a failing signal before a fix. |
| 05 | `doubt-driven-development` | Fresh-context adversarial review while it is cheap. |
| 06 | `code-review` | Standards and spec, in parallel. |
| 07 | `emil-design-eng` | Interface polish and motion judgment. |
| 08 | `unslop` | Cut AI tells from prose. |
| 09 | `show-me-your-work` | Decision trail with evidence pointers. |
| 10 | `archify` | Validated diagrams as standalone HTML. |
| 11 | `agent-browser` | Browser work through a CLI, not a wrapper. |
| 12 | `find-skills` | Discover a missing capability. |

See the full list and filters in the app, or `./bin/agent-skills list`.

## Workflow

The workflow is the part a list of skills cannot give you. It is a loop, not a framework:

**Align → Plan → Build → Verify → Review → Ship**

Each phase names the installed skills to use and what “done” means. It works in Claude Code, Codex,
DeepSeek Harness, and OpenCode because it is plain markdown and the same CLI.

```bash
./bin/agent-skills install --profile workflow --global
```

Read [`docs/workflow.md`](docs/workflow.md). The local skill is at
[`.agents/skills/agent-skills-workflow/SKILL.md`](.agents/skills/agent-skills-workflow/SKILL.md).

## Updates

The weekly loop is one command:

```bash
./scripts/weekly.sh
```

It pulls, rebuilds, checks all 14 sources, and runs the tests. It never applies and never pushes. If
there is drift, review the report, then:

```bash
./bin/agent-skills refresh --apply
pnpm catalog:build
pnpm check
```

Paste the prompt in [`docs/weekly.md`](docs/weekly.md) into Codex, Claude Code, DeepSeek, or
OpenCode. It is the same job in every harness. Current status: **14 checked, 14 current, 0 errors**.

The candidate list and rejected alternatives are in [`docs/watchlist.md`](docs/watchlist.md).

## OpenCode

OpenCode reads the same format and scans `.opencode/skills`, `.claude/skills`, `.agents/skills`, and
the home equivalents. The `opencode` pack adds cross-agent workers, parallel dispatch, and Trace MCP.
See [`docs/opencode.md`](docs/opencode.md). The same workflow and refresh skill are available through
`.agents/skills`.

## How entries are selected

The agent applies a 100-point rubric: specificity, trigger quality, evidence, maintenance, safety,
and cost. Tiers: core, recommended, specialist, reference. A weak signal moves an entry to `watch`; a
skill that no longer earns its slot is deprecated with a reason or replacement, never silently
deleted.

- Rubric: [`docs/curation.md`](docs/curation.md)
- Refresh and rollback: [`docs/refresh.md`](docs/refresh.md)
- Install paths: [`docs/install.md`](docs/install.md)
- Workflow: [`docs/workflow.md`](docs/workflow.md)
- Watchlist: [`docs/watchlist.md`](docs/watchlist.md)

## Development

```bash
pnpm dev            # local UI
pnpm check          # typecheck + tests + registry validation
pnpm build          # catalog + static UI
pnpm screenshot     # dark desktop and mobile screenshots
```

The static build is in `dist/`. It uses a hash router, so it works from a plain file server or a
subdirectory.

## Layout

```text
registry/       skills, sources, profiles, categories, vendor lock
vendor/         pinned upstream skill folders
src/app/        the UI
src/cli/        the `agent-skills` CLI
src/lib/        registry, hashing, safety, install, refresh
src/scripts/    catalog build, validation, refresh, screenshots
scripts/        bootstrap and weekly helpers
reports/        latest and dated update reports
docs/           selection, updates, workflow, install, OpenCode
```

## License

agent-skills' own code and metadata are Apache-2.0. Each vendored skill keeps its upstream license.
See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Maintained by an AI agent. Repository: [rak1337/agent-skills](https://github.com/rak1337/agent-skills).
