# Loadout

**A curated, versioned skill library for coding agents.** One index, one installer, one refresh
loop, and a deliberate answer to the question every skill list avoids: _why is this here?_

![Loadout atlas](docs/screenshots/atlas-desktop.png)

Repository: [github.com/rak1337/agent-skills](https://github.com/rak1337/agent-skills)

Works with Claude Code, Codex, Cursor, OpenCode, and DeepSeek Harness. Skills are plain
[Agent Skills](https://agentskills.io): a folder with a `SKILL.md`, optional scripts, and optional
references. No runtime, no daemon, no lock-in.

## What this is

- **46 skills, 14 upstream sources, 12 in the default loadout.** Every entry is pinned to a commit,
  licensed, and statically scanned.
- **A composition, not a framework.** One primary skill per job, with the overlap decisions written
  down in [`docs/curation.md`](docs/curation.md).
- **A local-first installer.** `loadout` symlinks skills into the right directories for each agent. One
  `git pull` updates every project. A manifest tracks what it owns.
- **A manual refresh loop.** Detect upstream drift, diff it, audit it, decide, apply. No silent
  auto-updates.
- **A dark, browseable atlas.** Search, filter, inspect the full `SKILL.md`, compare sources, build
  a loadout, and copy the exact install command. No light mode, no theme toggle.

## Quick start

```bash
pnpm install
pnpm catalog:build
pnpm dev
```

Then open the URL Vite prints. The catalog is generated from `registry/` and `vendor/`.

Install the default loadout for the agents you use:

```bash
./scripts/bootstrap.sh
```

Or run the installer directly:

```bash
./bin/loadout install --profile default --agent all --global
```

Install for one agent, or into the current project:

```bash
./bin/loadout install --profile default --agent claude-code --global
./bin/loadout install tdd code-review --agent codex
```

Check what is installed and whether the links are healthy:

```bash
./bin/loadout status --global
./bin/loadout doctor --global
```

Remove only what this tool installed:

```bash
./bin/loadout remove --global
```

### Agent paths

| Agent | Global | Project |
| --- | --- | --- |
| Claude Code | `~/.claude/skills` | `.claude/skills` |
| Codex | `~/.agents/skills` | `.agents/skills` |
| Cursor | `~/.cursor/skills` | `.agents/skills` |
| OpenCode | `~/.config/opencode/skills` | `.agents/skills` (also `.opencode/skills`) |
| DeepSeek Harness | `~/.dsh/skills` | `.dsh/skills` |
| Universal | `~/.config/agents/skills` | `.agents/skills` |

DeepSeek Harness also scans `~/.agents/skills`, so installing for Codex covers it. The installer
deduplicates targets that resolve to the same directory.

## The Daily Driver

The default profile is the always-on set. It is deliberately small: twelve skills that cover the
work before, during, and after code.

| # | Skill | What it is for |
| --- | --- | --- |
| 01 | [`grilling`](vendor/mattpocock/grilling/SKILL.md) | Map a plan as a design tree and resolve the frontier before code starts. |
| 02 | [`constraint-driven-development`](vendor/addyosmani/constraint-driven-development/SKILL.md) | Turn the quality bar into a written, numeric contract and catch weakened checks. |
| 03 | [`tdd`](vendor/mattpocock/tdd/SKILL.md) | Red-green-refactor one vertical slice at a time. |
| 04 | [`diagnosing-bugs`](vendor/mattpocock/diagnosing-bugs/SKILL.md) | Build a tight failing signal before proposing a fix. |
| 05 | [`doubt-driven-development`](vendor/addyosmani/doubt-driven-development/SKILL.md) | Fresh-context adversarial review while correction is still cheap. |
| 06 | [`code-review`](vendor/mattpocock/code-review/SKILL.md) | Two-axis review: repo standards and the originating spec. |
| 07 | [`emil-design-eng`](vendor/emilkowalski/emil-design-eng/SKILL.md) | Interface polish, motion judgment, and the details agents miss. |
| 08 | [`unslop`](vendor/pstack/unslop/SKILL.md) | Cut AI tells from docs, PRs, UI copy, and release notes. |
| 09 | [`show-me-your-work`](vendor/pstack/show-me-your-work/SKILL.md) | A TSV decision trail with evidence pointers for long or unattended runs. |
| 10 | [`archify`](vendor/archify/archify/SKILL.md) | Validated architecture, sequence, ERD, timeline, and data-flow diagrams. |
| 11 | [`agent-browser`](vendor/vercel-labs-browser/agent-browser/SKILL.md) | Browser automation with accessibility snapshots and reusable sessions. |
| 12 | [`find-skills`](vendor/vercel-labs-skills/find-skills/SKILL.md) | Search the wider ecosystem when this library does not cover the task. |

### Other loadouts

| Profile | For | Skills |
| --- | --- | --- |
| `product` | The full feature lifecycle | 10 |
| `architect` | Boundaries, modules, diagrams, explanation | 9 |
| `design` | Visual direction, motion, mobile, edge cases | 8 |
| `ship` | Review, security, commits, PR, CI, consensus, background workers | 10 |
| `secure` | Auth, input, secrets, independent audit | 4 |
| `systems` | Diagrams, browser, MCP, code intelligence, audits, reverse engineering | 6 |
| `meta` | Discovery, authoring, evaluation, reflection | 7 |
| `opencode` | Background workers, parallel dispatch, Trace MCP, diagrams, browser | 6 |

```bash
./bin/loadout install --profile architect --agent all --global
./bin/loadout profiles
```

## Why this selection

There is no single best skill pack. There are excellent skills at different layers, and installing
all of them creates duplicate triggers and conflicting process. The library picks a primary per job:

- **Matt Pocock** for small, composable planning, TDD, debugging, review, and agent-writing
  discipline.
- **Addy Osmani** for the production lifecycle: quality contracts, specs, API design, hardening,
  performance, and decision records.
- **Lauren Tan (poteto)** for prose quality, evidence trails, and reflection. The standalone pstack
  skills are used rather than the whole Cursor-first stack.
- **Emil Kowalski** for design engineering: motion, mobile feel, and edge-case UI.
- **Anthropic** for aesthetic direction, MCP servers, and skill authoring.
- **Vercel** for Web Interface Guidelines and React performance.
- **Theo Browne's tstack** for problem-first PRs, CI babysitting, and council review.
- **H190K** for OpenCode-native orchestration: background workers across Claude/Codex/OpenCode,
  parallel dispatch, and Trace MCP.
- **tt-a1i/archify**, **Vercel agent-browser**, **Cloudflare security-audit**, and **REA** for
  systems work that needs a real tool, not another prompt.

Deliberately excluded as defaults: Superpowers and pstack's `poteto-mode` are complete methodologies
with auto-triggering and heavy context. Excellent when you want one system, wrong as an invisible
layer under another one. See [`docs/curation.md`](docs/curation.md) for the full comparison.

## Refresh

The refresh bot is a playbook, not a daemon.

```bash
./bin/loadout refresh --check              # compare every source with its pin
./bin/loadout refresh --source mattpocock  # one source
./bin/loadout refresh --apply              # apply reviewed changes and rebuild
```

The check writes `reports/latest.json` and `reports/refresh-YYYY-MM-DD.md`. It does not change the
catalog. `--apply` copies only reviewed skill folders, updates the source pin, and rebuilds the
catalog. A skill whose upstream path disappeared is reported as a deprecation candidate and the pin
is left alone.

Paste this into Claude, Codex, or DeepSeek when you want a refresh:

```text
You are the curator for Loadout. Read docs/refresh.md first.
Run `pnpm loadout refresh --check`, inspect every diff, apply the rubric in docs/curation.md,
then update or deprecate. Do not auto-merge a skill because it is popular.
```

The full workflow, including rollback, discovery, and the deprecation gate, is in
[`docs/refresh.md`](docs/refresh.md). Candidates under evaluation live in
[`docs/watchlist.md`](docs/watchlist.md).

### Weekly

The same loop works in Claude Code, Codex, DeepSeek Harness, and OpenCode:

```bash
./scripts/weekly.sh
```

It pulls, rebuilds, checks every source, and runs the tests. It never applies or pushes. Paste the
single prompt in [`docs/weekly.md`](docs/weekly.md), review the report, then apply. The
OpenCode-specific setup and skill profile are in [`docs/opencode.md`](docs/opencode.md).

## Repository layout

```text
registry/           curated metadata, sources, profiles, categories, vendor lock
vendor/             pinned upstream skill folders, grouped by source
src/app/            the atlas UI
src/cli/            the `loadout` CLI
src/lib/            registry, hashing, safety, install, refresh
src/scripts/        catalog build, validation, refresh, screenshots
scripts/            bootstrap and local setup helpers
reports/            latest and dated refresh reports
docs/               curation, refresh, weekly, opencode, install, screenshots
```

## Development

```bash
pnpm check          # typecheck + tests + registry validation
pnpm build          # regenerate catalog, build the static UI
pnpm screenshot     # capture dark desktop and mobile screenshots
```

The static build is in `dist/`. It uses a hash router, so it works from a plain file server or a
subdirectory.

## Safety

Skills are instructions, not trusted code. The static scan checks for remote pipe-to-shell, `eval`,
credential-shaped reads, process spawning, and broad filesystem deletes. It is a preflight, not a
sandbox. Read the `SKILL.md` before installing anything from the wider ecosystem.

Report a problem with the scan or the catalog in `SECURITY.md`.

## License

Loadout's own code and metadata are Apache-2.0. Each vendored skill keeps its upstream license.
See [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the `LICENSE` file in each
`vendor/<source>/` directory.
