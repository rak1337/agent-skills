# agent-skills

A skill hub for coding agents: the agent picks the few skills a project needs, installs them, and writes down what it picked and why.

> [!WARNING]
> **Deprecated in December 2026.** This hub is no longer maintained, and its catalog site has been taken down.
>
> It was built when coding agents needed step-by-step guidance. Newer models do most of this without help, and a general
> skill can now get in the way: it takes up context, and it can pull an agent away from a better answer. What still helps
> is what a model cannot know by itself: a project's own principles, its goals, and evidence from testing an idea.
>
> The code stays here for reference. To remove what you installed, see [Uninstall](#uninstall).

![The catalog as it was: 88 skills from 19 sources, filterable by category](docs/site.png)

> **Disclosure:** this catalog was researched, selected, written, and is maintained by an AI agent.
> It is not hand-curated. Every entry lists its source repo, commit, license, and scan.

## Quick start

Requires Node.js 22.20+ and pnpm.

```bash
git clone https://github.com/rak1337/agent-skills ~/agent-skills
cd ~/agent-skills && ./scripts/bootstrap.sh
```

Then, in a new project, tell your agent:

```text
Use skill-hub to pick skills for this project.
```

The full setup is under [Usage](#usage).

## Uninstall

Skills were installed as links into your copy of this repository. Remove the links **before** you delete that copy.
This lists them; check the list, then run it again with `-delete` in place of `-print`:

```bash
H="$HOME/agent-skills"   # where you cloned this repository
for d in ~/.claude/skills ~/.agents/skills ~/.cursor/skills ~/.config/opencode/skills ~/.dsh/skills ~/.config/agents/skills; do
  [ -d "$d" ] && find "$d/" -mindepth 1 -maxdepth 1 -type l -lname "$H/*" -print
done
```

It only touches links that point into this repository. For skills installed in a project, do the same in the project's
`.claude/skills`, `.agents/skills` and `.dsh/skills`. Skills installed with `--copy` are real folders: they are listed as
`"method": "copy"` in `~/.agent-skills/manifest.json` or the project's `.agent-skills/manifest.json`, and you delete
those by hand. Then remove the `## Skills` section from the project's `AGENTS.md` or `CLAUDE.md`.

## Features

- 88 skills: 83 vendored from 18 pinned upstream repos and 5 written here.
- 10 categories and 15 packs.
- An agent-readable index ([`INDEX.md`](INDEX.md), [`index.json`](index.json)) and a router skill
  ([`skill-hub`](skills/skill-hub/SKILL.md)).
- Works with Claude Code, Codex, Cursor, OpenCode, and DeepSeek Harness. Skills are plain
  `SKILL.md` folders; nothing runs in the background.

| Category | Skills | For |
| --- | --- | --- |
| Think | 7 | Alignment, quality bars, specs, plans |
| Architect | 6 | Boundaries, APIs, domain language, codebase audits |
| Build | 5 | Tests first, thin slices, debugging, prototypes, shell |
| Review | 8 | Code review, adversarial checks, security, performance |
| Craft | 12 | Interface design, motion, React, mobile, images |
| Document | 14 | READMEs, ADRs, diagrams, prose, static sites, Obsidian |
| Ship | 13 | Commits, PRs, CI, review bots, releases |
| Operate | 7 | Linux hosts, containers, homelab, self-hosted forges |
| Systems | 6 | Browser automation, MCP, background agents, reverse engineering |
| Meta | 8 | Picking skills, writing skills, handoffs, evidence logs |

Packs: `default`, `workflow`, `product`, `architect`, `design`, `ship`, `secure`, `systems`, `meta`,
`docs`, `ops`, `opencode`, `obsidian`, `tstack`, and `titstack`. List them with
`./bin/agent-skills profiles`.

Written here, to fill gaps the upstream sources leave:

| Skill | Job |
| --- | --- |
| [`skill-hub`](skills/skill-hub/SKILL.md) | Pick, install, and record the skills a project needs. |
| [`agent-skills-workflow`](skills/agent-skills-workflow/SKILL.md) | Six-phase loop over the installed skills. |
| [`docs-writer`](skills/docs-writer/SKILL.md) | READMEs and guides sorted by reader job, with commands that ran. |
| [`mermaid-diagrams`](skills/mermaid-diagrams/SKILL.md) | Mermaid diagrams that answer one question and render on GitHub. |
| [`release-notes`](skills/release-notes/SKILL.md) | Semver bump from the diff, changelog for users, tag and release. |

## Usage

### Set up once

Requires Node.js 22.20+ and pnpm.

```bash
git clone https://github.com/rak1337/agent-skills ~/agent-skills
```

```bash
cd ~/agent-skills && ./scripts/bootstrap.sh
```

`bootstrap.sh` installs the `default` pack (13 skills, including `skill-hub`) for every supported
agent at user scope. To install for one agent only:

```bash
./bin/agent-skills install --profile default --agent claude-code --global
```

So that every new project starts from the hub, add this line to your global agent instructions
(`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, or your harness's equivalent):

```markdown
At the start of a new project or phase, use the skill-hub skill to pick and install project skills from ~/agent-skills.
```

### Start a project

Tell the agent:

```text
Use skill-hub to pick skills for this project.
```

It reads `INDEX.md`, checks the stack and the goal, shortlists skills, shows you the install plan,
installs them at project scope, and adds a `## Skills` section to the project's `AGENTS.md`.

To do it by hand:

```bash
~/agent-skills/bin/agent-skills recommend "next.js app with stripe and a docs site"
```

```bash
~/agent-skills/bin/agent-skills install react-best-practices security-and-hardening docs-writer --project . --agent claude-code
```

Installs are symlinks into the hub, so `git pull` in `~/agent-skills` updates every project. Use
`--copy` for a frozen copy you can commit.

### For agents

- Read [`INDEX.md`](INDEX.md) first. It has a routing table by need, one row per skill with what it
  does and what it is not for, the packs, and the external plugins.
- Use [`index.json`](index.json) when you need the same data as fields.
- Skill bodies live at `vendor/<source>/<id>/SKILL.md` (upstream) and `skills/<id>/SKILL.md`
  (written here). Each row in the index links to its file.
- Follow [`skills/skill-hub/SKILL.md`](skills/skill-hub/SKILL.md) to select and install.

### Keep it current

Two things keep the hub fresh:

1. **On every new project**, `skill-hub` pulls the hub and, if the last upstream check is older than
   a week, runs a read-only check and tells you what is behind and what new upstream skills exist.
2. **Once a week**, a scheduled run reviews every upstream change, applies the ones that pass the
   rubric, and pushes. It stops and asks on anything risky. It also lists new skills in the tracked
   repos and searches for gaps, and proposes them; it does not add new sources on its own.

To run the check by hand:

```bash
./scripts/weekly.sh
```

The script only checks and tests; it never applies or pushes. To schedule the weekly run, see
[docs/weekly.md](docs/weekly.md#schedule-it).

## How it works

The hub has three parts:

- an index ([`INDEX.md`](INDEX.md), [`index.json`](index.json)) built from pinned upstream repos plus the skills in
  `skills/`;
- a router skill, [`skill-hub`](skills/skill-hub/SKILL.md), that reads the index, shortlists skills for the project and
  records the choice in its `AGENTS.md`;
- a CLI, `bin/agent-skills`, that installs skills as symlinks into each agent's skills folder, so `git pull` in the hub
  updates every project.

## Judgment first

Skills here are advice, not rules. They capture what worked when they were written, and some will be
worse than the model's own idea a few weeks later. Every skill in this hub is meant to be used this
way:

- The order of authority is: your instructions, the project's rules, the model's own judgment, and
  then the skills.
- A skill never limits what the agent considers. It can set one aside when it has a better approach
  for the project, and says why in one line.
- When a skill looks dated, the agent notes it so the weekly refresh can fix, watch, or drop it.

## Docs

- [Index](INDEX.md)
- [Install](docs/install.md)
- [Selection rubric](docs/curation.md)
- [Workflow](docs/workflow.md)
- [Updates](docs/refresh.md)
- [OpenCode](docs/opencode.md)
- [Agent evals](evals/README.md): recurring agent mistakes, rebuilt as cases you can run through Claude Code
- [Changelog](CHANGELOG.md)

## Development

```bash
pnpm install
pnpm dev          # the catalog site locally
pnpm check        # typecheck, tests and registry validation
```

Read [AGENTS.md](AGENTS.md) before changing the catalog.

## Releases and deployment

- The version is in `package.json`; each release is described in [CHANGELOG.md](CHANGELOG.md).
- There will be no more releases. The catalog site has been taken down; `pnpm dev` still runs it locally.

## Contributing

This repository is not maintained. Fork it if any of it is useful to you.

## License

Apache-2.0 for this repository's own code, metadata, and the skills in `skills/`. Vendored skills
keep their upstream licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

Built by [Rakshak D S](https://rakshak.dev). Reuse is welcome under Apache-2.0: keep the [LICENSE](LICENSE) and [NOTICE](NOTICE) with it.
