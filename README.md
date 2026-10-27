# agent-skills

Skills and a workflow for coding agents.

> **Disclosure:** this catalog was researched, selected, written, and is maintained by an AI agent.
> It is not hand-curated. Every entry lists its source repo, commit, license, and scan.

## Fork this repo

This repository may not be actively maintained. Fork it, keep your own source pins, and run the
weekly check on your own schedule. The catalog and refresh tooling are designed to be self-hosted.

## Install

```bash
pnpm install
./scripts/bootstrap.sh
```

One pack or one agent:

```bash
./bin/agent-skills install --profile default --global
./bin/agent-skills install --profile workflow --global
./bin/agent-skills install --agent claude-code --global
```

## What is here

- 57 skills from 14 source repos.
- 11 packs, including `default`, `workflow`, `opencode`, and `tstack`.
- A six-phase workflow: align, plan, build, verify, review, ship.
- A weekly update loop.

## Workflow

```bash
./bin/agent-skills install --profile workflow --global
```

Read [docs/workflow.md](docs/workflow.md).

## Updates

```bash
./scripts/weekly.sh
```

It checks every source and runs the tests. It never applies and never pushes.

## Docs

- [Selection](docs/curation.md)
- [Updates](docs/refresh.md)
- [Workflow](docs/workflow.md)
- [Install](docs/install.md)
- [OpenCode](docs/opencode.md)
- [Changelog](CHANGELOG.md)

## License

Apache-2.0. Vendored skills keep their upstream licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Repo: [rak1337/agent-skills](https://github.com/rak1337/agent-skills)
