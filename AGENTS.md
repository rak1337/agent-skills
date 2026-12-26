# AGENTS.md

This repository is a skill hub: a selected skill library that other projects point at, with an
agent-readable index, a router skill, a browser UI, a local installer, and a manual refresh
pipeline. Treat it as a product, not a scrapbook.

## Judgment first

Skills in this hub are advice from a point in time, not rules. The order of authority is the user's
instructions, the project's rules, the model's own judgment, then skills. Write and select skills so
they inform the agent without boxing it in: no "always" or "never" in our own skills unless it
prevents real harm, and every skill says when not to use it. When a skill turns out worse than the
agent's own approach, record that in the weekly report and set the skill to `watch`.

## Commands

```bash
pnpm install
pnpm catalog:build      # regenerate catalog.json, vendor-lock.json, INDEX.md, index.json
pnpm dev                # local UI
pnpm check              # typecheck + vitest + registry validation
pnpm build              # catalog + static UI
pnpm screenshot         # dark desktop and mobile screenshots
./bin/agent-skills list
./bin/agent-skills recommend "<goal and stack>"
./bin/agent-skills doctor --global
```

Run `pnpm check` before claiming a change is done. Run `pnpm build` when the catalog or UI changes.
Run `pnpm screenshot` when a visual change could affect layout.

## Source of truth

- `registry/skills.json`: selected metadata, rationale, profiles, lifecycle state.
- `registry/sources.json`: upstream repositories, pins, licenses.
- `registry/categories.json`, `registry/profiles.json`: navigation and packs.
- `registry/routes.json`: the need-to-skills routing table used by `INDEX.md`, `recommend`, and
  `skill-hub`.
- `registry/plugins.json`: external plugins that only work as a whole and are not vendored.
- `vendor/<source>/<skill>/`: vendored upstream content. Do not hand-edit it.
- `skills/<skill>/`: skills written in this repository (source `agent-skills`, `local: true`).
  Edit these directly. The refresh pipeline never touches them.
- `src/generated/catalog.json`, `INDEX.md`, `index.json`: generated. Do not hand-edit them.
- `reports/latest.json`: last refresh report. Do not fabricate a run.

If metadata and vendor content disagree, the registry wins for display and the vendor wins for the
skill body. Fix the mismatch at the source, never by editing generated output.

## Hard rules

1. **Never auto-update a skill.** Detection, diff, scan, and report are automatic. Applying a change
   is a reviewed decision.
2. **Never execute vendor scripts** while reviewing or testing the catalog. Read them.
3. **Never add a skill without a source, commit, license, and static scan.**
4. **Never delete a deprecated skill.** Set `status`, add a `replacement` or `deprecationReason`, and
   remove it from profiles.
5. **Never overwrite an unmanaged skill** in an agent directory. The installer skips it.
6. **Do not add a dependency for a problem the platform already solves.** This is a local-first tool.
7. **Do not put secrets, tokens, or private repository URLs in the catalog or reports.**
8. **This catalog is AI-generated.** Do not describe it as hand-curated. Keep the disclosure in the README, About page, and footer accurate.
9. **No AI attribution in history.** Commit messages, PR descriptions, tags, and release notes do
   not get `Co-Authored-By` trailers or "Generated with" lines for any AI tool.
10. **One frontmatter name per agent folder.** If an upstream skill's `name` collides with another
    entry, give it a distinct `id`, set `upstreamName`, and say so in `notFor`.

## Adding or changing a skill

1. Add the source to `registry/sources.json` with a full commit and license.
2. Add the entry to `registry/skills.json`. Write `summary`, `why`, `useWhen`, `notFor`, `pairsWith`,
   and the tier from evidence. Do not copy marketing copy.
3. Add the skill folder under `vendor/<source>/<id>/`. For a skill written here, use
   `skills/<id>/` and source `agent-skills`.
4. If the skill answers a common need, add it to a row in `registry/routes.json`.
5. Run `pnpm catalog:build` and `pnpm check`.
6. Add it to a profile only if it belongs in a pack. `tier: "core"` means it is in `default`.
7. If the skill has a setup step, put it in `setup` and show it in the UI.
8. Update the counts in `README.md` and the test in `src/lib/__tests__/registry.test.ts`.

## Refreshing

Read [`docs/refresh.md`](docs/refresh.md) and [`docs/curation.md`](docs/curation.md) before running a
refresh. The short version:

```bash
./bin/agent-skills refresh --check
# read reports/latest.json and the changed SKILL.md files
./bin/agent-skills refresh --apply
pnpm catalog:build
pnpm check
```

Never apply a source where a selected path disappeared. Record the deprecation decision instead.

For a weekly pass, use [`docs/weekly.md`](docs/weekly.md). The same prompt is valid in Claude Code,
Codex, DeepSeek Harness, and OpenCode. Run `./scripts/weekly.sh`; it checks, tests, and reports, but
never applies or pushes.

## UI rules

- The UI is a clean index, not a SaaS dashboard. Use the existing tokens in `src/styles.css`.
- No purple gradient, no generic glass cards, no all-caps eyebrow on every section, no decorative
  emoji, no icon soup.
- Keep the type hierarchy: Inter Tight for display and UI, JetBrains Mono for commands and metadata.
- Every interactive element needs a visible focus state and an accessible name.
- The UI is dark-only. There is no light mode or theme toggle. Feature panels use `--panel`, not `--ink`.
- Animations are short and purposeful. Respect `prefers-reduced-motion`.
- Copy should be plain. Run the `unslop` rules over new prose.

## Tests

- Registry tests: counts, default/core invariant, unique IDs, source and license presence.
- Refresh tests: tree diff added/removed/modified, seed report shape.
- Safety tests: high-risk script detection, clean markdown.
- Install tests: dependency expansion, dry-run, symlink creation and removal in a temp directory.

If a test writes to a real agent directory, it is wrong. Use a temp project.

## Merging and CI

- Merge only when every check on the pull request's latest commit has finished and passed. A check that is already red
  on `main` still blocks the merge. If the cause is a clear bug that you can fix and verify, fix it in its own pull
  request first. If the fix would change design, dependencies or anything else nobody asked for, leave this one open
  and say which check is red and what you would change. Do not loosen or skip a check to get there.
- In cloud sessions `gh pr`, `gh issue` and `gh release list` can fail because they need GraphQL. Use REST:
  `gh api repos/{owner}/{repo}/pulls -f title=... -f head=... -f base=main -f body=...`.
- To wait for CI, follow the run itself (`gh run watch <id>`) instead of sleeping for a fixed time.
