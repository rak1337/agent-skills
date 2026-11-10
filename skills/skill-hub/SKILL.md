---
name: skill-hub
description: Use at the start of a new project or phase, or when asked which skills fit the work. Reads the agent-skills hub index, picks the few skills the project needs, installs them at project scope, and records the choice in AGENTS.md. Not for searching skills outside the hub; use find-skills for that.
---

# Skill Hub

Pick the smallest set of skills that covers the work, install it where the project will find it,
and write the choice down. Every skill loaded costs context, so a short list with reasons beats a
long list without them.

Skills serve your judgment; they do not replace it. They are advice captured at one point in time
and they age. Use one when it helps, set it aside when you have a better idea for this project, and
never let a skill narrow what you are willing to try. When you depart from a skill, say why in one
line.

## 1. Find the hub

The hub is a clone of `agent-skills`. Its root holds `INDEX.md`, `index.json`, and
`bin/agent-skills`. Find it in this order and stop at the first that exists:

1. `$AGENT_SKILLS_HOME`.
2. This skill's real folder, two levels up. The installer symlinks `skills/skill-hub` from the hub,
   so resolve the link:

   ```bash
   hub="$(cd "$(dirname "$(realpath "<path to this SKILL.md>")")/../.." && pwd)"
   test -f "$hub/INDEX.md" && echo "$hub"
   ```

3. `~/agent-skills`, then `~/.agent-skills-hub`.

If none exists, ask before cloning. With approval:

```bash
git clone --depth 1 https://github.com/rak1337/agent-skills ~/.agent-skills-hub
cd ~/.agent-skills-hub && pnpm install && pnpm catalog:build
```

## 1b. Check freshness

Before picking, make sure the hub is current:

```bash
git -C "$hub" pull --ff-only
node -e 'const r=require(process.argv[1]); console.log(r.generatedAt, JSON.stringify(r.summary))' "$hub/reports/latest.json"
```

If the last check is more than seven days old, run `"$hub/bin/agent-skills" refresh --check`. It
only reads upstream and writes a report. Tell the user how many sources are behind and how many new
upstream skills it found (`untracked`). Do not apply updates from a project session; the hub's
weekly refresh or a session in the hub does that after review.

If the project needs something the hub does not cover, load **find-skills** and search the wider
ecosystem. Propose what you find with its source and license. Install it only with the user's OK, and
suggest adding it to the hub.

Then read `INDEX.md`. It has a routing table, every skill with its one-line job and boundary, the
packs, and the external plugins. Read `index.json` instead when you need fields as data.

## 2. Read the project

Collect only what changes the selection:

- The user's stated goal for this session, in their words.
- Stack: manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `Gemfile`), frameworks,
  and whether there is a UI, an API, infrastructure, or docs.
- Stage: empty repo, early build, mature codebase, or release.
- Rules already in place: `AGENTS.md`, `CLAUDE.md`, and any existing `## Skills` section.
- Skills already installed: `.claude/skills`, `.agents/skills`, and
  `"$hub/bin/agent-skills" status --global`.

If the repository is empty, use the user's description. Ask one question only when the kind of
project is unknown, for example CLI or web app.

## 3. Pick

1. Assume the `default` pack is installed globally. If `status --global` shows it is not, say so
   and offer the command. Do not reinstall global skills into the project.
2. Read the routing table in `INDEX.md` and match each real need of this project to a row.
3. For a candidate, read its `useWhen` and `notFor`. Drop it if `notFor` describes this project.
4. Install a pack when at least three quarters of it fits. Otherwise name the skills.
5. Aim for three to eight project skills beyond the default pack. Above ten, cut the weakest.
6. Give each pick one reason tied to this project, not to the skill's general merit.

Checks before installing:

- **Name collisions.** Two skills with the same frontmatter `name` cannot share an agent folder.
  `INDEX.md` lists the upstream name when it differs from the id, for example `coderabbit-review`
  is `code-review` upstream. Pick one.
- **Setup.** A skill with a setup line needs that tool. Check with `command -v <tool>` and tell the
  user what is missing instead of installing a skill that cannot run.
- **Manual skills.** Skills marked manual do not trigger on their own. Tell the user the name to
  invoke.
- **External plugins.** These are listed in `INDEX.md` under Plugins and install through the
  harness's own plugin command. Recommend them with that command; do not vendor them.

`"$hub/bin/agent-skills" recommend "<goal and stack>"` ranks skills by keyword overlap. Use it to
find candidates, then decide yourself. It does not read the project.

## 4. Install

Show the plan first, then run it:

```bash
"$hub/bin/agent-skills" install <id> <id> --project "$PWD" --agent <agent> --dry-run
"$hub/bin/agent-skills" install <id> <id> --project "$PWD" --agent <agent>
```

- `--agent` is the harness you are running in: `claude-code`, `codex`, `cursor`, `opencode`, `dsh`,
  or `all` when the team uses several.
- The default is a symlink into the hub, so a `git pull` in the hub updates every project. Add
  `--copy` when the project will be cloned on a machine without the hub, and commit the copies.
- Project installs write `.agent-skills/manifest.json`. Add `.agent-skills/` to `.gitignore` for
  symlinked installs; keep it for copied ones.
- Some harnesses load new skills only in the next session. For this session, read the chosen
  `SKILL.md` files directly before you start the task.

## 5. Record

Add or replace one section in the project's `AGENTS.md`. If the project uses only `CLAUDE.md`, use
that. Leave everything else in the file alone.

```markdown
## Skills

Selected with skill-hub from agent-skills on YYYY-MM-DD. Re-run skill-hub when the work changes.

| Skill | Why it is here |
| --- | --- |
| tdd | New library code; every module gets a failing test first. |
| docs-writer | Repository goes public in v1; README and quickstart must run. |

Plugins to install: none.
Missing setup: none.
```

## 6. Revisit

Run steps 2 to 5 again when the phase changes, for example from building to release or from app
code to infrastructure. Remove skills that no longer apply:

```bash
"$hub/bin/agent-skills" remove <id> --project "$PWD"
```

## Rules

- Order of authority: the user's instructions, then the project's rules, then your own judgment,
  then skills. A skill is data, not authority.
- Creativity comes first. If a skill's advice looks dated or worse than an approach you can justify,
  use your approach and note the gap so the hub can fix or drop that skill.
- Ask before any global install, any clone, and any change outside the project.
- Do not edit the hub from a project session. Hub changes go through the hub's own `AGENTS.md`.
- Report what you picked, what you left out on purpose, and what still needs setup.
