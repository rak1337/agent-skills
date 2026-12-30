# Changelog

## 1.4.0 — 2026-12-30

**The hub is deprecated.** It is no longer maintained, and its catalog site has been taken down. The README says why, and how
to remove what you installed.

### Added
- `evals/`: recurring agent mistakes rebuilt as small cases that run through Claude Code and are graded on what the
  agent left behind, with a baseline and an improved set of agent rules.

### Changed
- skills.rakshak.dev: browsers reuse the site's hashed scripts, styles and fonts for a day instead of
  checking each one on every visit.
- The site's first script no longer carries the text of every SKILL.md. A skill's text loads from
  `/skill-text/<id>.json` when its *SKILL.md* tab opens, with a retry if that fails.
  `src/generated/catalog.json` is unchanged for the CLI and the installer.

## 1.3.1 — 2026-12-21

### Changed
- README reorganised into the standard layout shared by all rakshak.dev projects (quick start, features, usage, how it
  works, development, releases and deployment). No catalog changes.

## 1.3.0 — 2026-12-09

Weekly refresh of 2026-12-09, plus the public catalog site. `archify` is still held.

### Added
- The catalog site deploys to <https://skills.rakshak.dev> on every push to `main`, and shows a
  *Reload* notice when a newer build is live. Pages carry social preview tags, the header links
  back to rakshak.dev, and pull requests get preview builds.

### Changed
- tstack (`file-pr`, `babysit-pr`, `council`, `sol-loop`, `full-send`, `leaving-pr-comments`):
  proof of a fix no longer means a new permanent test. A throwaway test or repro is enough when no
  test clears the repo's bar, and PR bodies say `Tests kept: none`. `file-pr` and
  `leaving-pr-comments` now insist on naming the model; a user or project rule against AI
  attribution wins, and both `notFor` fields say so.
- `code-review` also reviews untracked files and diffs with `git diff --merge-base`.
- `handoff` dates the document and tells the next agent to recheck state before acting.
- `grilling`, `improve-codebase-architecture`, `domain-modeling`, and `prototype`: wording and
  routing only.
- `performance-optimization` also triggers on "why is this slow" questions, even for pasted code.
  It is in no profile, so the default pack is unchanged.
- `documentation-and-adrs`: the doc-staleness check now reports "can't tell" across a shallow
  clone's boundary instead of a false "current".
- `git-workflow-and-versioning`: corrected `git worktree add -b` usage and a new reference on
  machine-readable CLI output.
- `rea`: .NET resource sets, BAML, protobuf descriptors, UniFFI libraries, firmware MMIO and CPU
  candidates, more ROM and image formats, and a read-only path for files no route recognizes.
- emilkowalski, pstack, `agent-browser`, `vercel-labs/skills`, anthropics, and H190K moved to new
  pins with no changes to the vendored skills.

### Held
- `archify` stays on `watch` at `7e45f36`. Upstream is now `f128173`, 246 commits later. Offers
  stay opt-in, but the broader trigger, the `archify.si/llms.txt` update prompt, and the
  code-analysis module that reads `GH_TOKEN`/`GITHUB_TOKEN` are unchanged.


## 1.2.3 — 2026-12-01

Weekly refreshes of 2026-11-30 and 2026-12-01. `archify` is still held.

### Changed
- `domain-modeling` now says to delete a superseded ADR and rely on git, where it used to mark it
  with a status. `documentation-and-adrs` keeps superseded ADRs, and it wins for the ADR life
  cycle. A project's existing convention comes first. The decision is in `docs/curation.md` and in
  `domain-modeling`'s `notFor`.
- `rea` can update itself when you ask, with a setup plan you approve first. Its multi-feature
  workflow is now prose instead of a numbered checklist. Earlier, on 2026-11-30, it added package,
  firmware, and YARA inspection docs.
- On 2026-11-30: `trace-mcp` moved to 2.0.1 with a narrower trigger, and `defuddle` treats
  extracted pages as data.
- pstack, `agent-browser`, `vercel-labs/skills`, and H190K moved to new pins with no changes to
  the vendored skills.
- `refresh` reads `AGENT_SKILLS_DOWNLOAD_TIMEOUT`, in seconds, for slow links. The default stays
  120 seconds.

### Held
- `archify` stays on `watch` at `7e45f36`. Upstream `3dccf81` makes explainer pages opt-in again,
  but it still widens the trigger, puts an update notice with an agent prompt in shared HTML, and
  adds a code-analysis module that reads `GH_TOKEN` for the GitHub API.

## 1.2.2 — 2026-11-25

Weekly refresh of 2026-11-25. Eight sources moved to new pins after review; `archify` is held.

### Changed
- The Obsidian skills moved to `obsidianmd/obsidian-skills`, under `plugins/obsidian/skills/`.
  The commit, license, and content owner are the same. Upstream fixed wikilinks in tables and YAML,
  tag and highlight rules, JSON Canvas escaping, and Obsidian CLI exit codes, and added the
  kanban view to `obsidian-bases`. `defuddle` and `knap` no longer install themselves.
- `addyosmani/agent-skills` now bundles its shared checklists inside each skill, which fixes the
  broken `../../references/` links. `constraint-driven-development`'s floor guard reports
  `file:line` without printing the matched line. `spec-driven-development` adds V1 scoping and
  delta specs, and `documentation-and-adrs` adds a git-based drift check.
- `reflect` is simpler: one pass over the transcript instead of three reviewer subagents, and it
  asks before it edits. Outside Cursor it needs the transcript path from you.
- `unslop` is a shorter rewrite of the same rules with the same rule numbers.
- `web-design-guidelines` ships a pinned copy of its rules instead of fetching them at run time.
- `rea` moved per-tool detail out of `SKILL.md` into its references.
- Minor upstream edits to `domain-modeling`, `show-me-your-work`, `agent-browser`, and `council`.
- `THIRD_PARTY_NOTICES.md` pins now match `registry/sources.json`.

### Held
- `archify` is on `watch` at `7e45f36`. Upstream 3.3.2 changes its trigger, makes explainer pages
  proactive, injects an update notice with an agent prompt into shared HTML, and adds a local
  code-analysis server. The pinned version is unchanged.

### Watchlist
- `obsidian-headless`, new in `obsidianmd/obsidian-skills`, is listed for review.

## 1.2.1 — 2026-11-18

Emil Kowalski's design skills updated to upstream `64eb3de`.

### Changed
- `emil-design-eng`, `animate`, `review-animations`, `mobile-native`, and `break-ui` now match
  upstream, which fixed wrong APIs and contradictions between the skills:
  - The Motion spring example uses `motion/react` and `useTransform`.
  - Modals, drawers, sheets, and toasts are stated exceptions to the 300ms limit.
  - `clip-path` and measured-height accordions are allowed beside `transform` and `opacity`.
  - Examples use the `--ease-out` token, and stagger delays are non-uniform.
- `emil-design-eng` has a new description that says when to use it and defers to narrower skills.
- Some of these skills now link to `choreograph` and `pick-ui-library`, which this hub does not
  include yet. The surrounding text still says what to do.


## 1.2.0 — 2026-11-14

Two design skills from `elayadesign/ai-design-skills`, and a hub that keeps itself current.

### Added
- `landing-page-design`: intake, section order, conversion copy, and a fixed visual system for a
  new landing page. Routed to landing pages only; its own description claims all web UI.
- `figma-designer`: designs in Figma through the Figma MCP with variables, light and dark modes,
  text styles, auto layout, and full component states. Needs Figma's own skills.
- Routes for landing pages and Figma work.
- Judgment-first principle in the README, `AGENTS.md`, `INDEX.md`, `skill-hub`, and the workflow
  skill: skills are dated advice, and the model's own judgment comes before them.
- `skill-hub` checks hub freshness on every new project and runs a read-only upstream check when
  the last one is over a week old.
- `refresh --check` lists untracked skill folders in upstream sources as candidates.
- `docs/weekly.md` documents the scheduled weekly run and the discovery step.

### Changed
- Weekly refresh of 2026-11-10 applied: new upstream pins and reviewed skill changes, recorded in
  `reports/refresh-2026-11-10.md`.


## 1.1.0 — 2026-11-10

The library is now a skill hub: projects point at it, and the agent picks what each one needs.

### Added
- `skill-hub`: reads the index, picks project skills, installs them at project scope, and records
  the selection in the project's `AGENTS.md`. It is in the `default` pack.
- `INDEX.md` and `index.json`, generated on every catalog build: a routing table by need, one row
  per skill with its job and boundary, packs, plugins, and sources.
- `agent-skills recommend "<goal and stack>"`: a keyword shortlist from the routing table and
  skill metadata.
- Skills written in this repository, under `skills/`: `skill-hub`, `docs-writer`,
  `mermaid-diagrams`, `release-notes`, and `agent-skills-workflow` (moved from `.agents/skills`).
- 17 skills from `ChrisTitusTech/titstack`, including `wayfinder`, `pr-readiness`, `bash-scripting`,
  `linux-sysadmin`, `podman-operator`, `hugo`, and `mdbook`. CodeRabbit's `code-review` and
  `autofix` are listed as `coderabbit-review` and `coderabbit-autofix` to avoid name collisions.
- `improve` from `shadcn/improve`: a read-only audit that writes plans for other agents to execute.
- 6 skills from `kepano/obsidian-skills`: Obsidian Markdown, Bases, JSON Canvas, the Obsidian CLI,
  Defuddle, and Knap.
- Google's Elephant-Goldfish Model, listed as an external plugin with install commands. Its skills
  read files from the plugin root, so they are not vendored.
- Packs: `docs`, `ops`, `obsidian`, and `titstack`.
- A Plugins section on the Packs page.

### Changed
- Categories reorganized from 8 to 10. New: Architect and Operate. Communicate is now Document.
  Diagrams, security audits, prototypes, and agent-workflow skills moved to the category of the
  job they do.
- Install commands in the UI use `./bin/agent-skills`.
- The CLI reports the package version.


## 1.0.0 — 2026-10-27

First stable release.

- 57 skills from 14 pinned source repos, each with a license and a static safety scan.
- 11 packs: `default` (12 skills), `workflow`, `product`, `architect`, `design`, `ship`, `secure`, `systems`, `meta`, `opencode`, and `tstack`.
- A six-phase workflow with a portable `agent-skills-workflow` skill.
- Dark-only skills index, skill detail, packs, workflow, updates, and about pages.
- Local installer with symlink/copy modes, manifests, project/global scopes, and dry runs.
- Weekly refresh pipeline with pinned commits, tree diffs, safety reports, and reviewed applies.
- Explicit AI disclosure: the catalog is selected and maintained by an agent, not hand-curated.
- Fork-and-self-maintain notice; no active maintenance guarantee.
