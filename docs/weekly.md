# Weekly refresh

One loop. The same commands and the same prompt work in Claude Code, Codex, DeepSeek Harness, and
OpenCode. No agent gets a special path.

## The only prompt

Paste this into any of them, from the repository root:

```text
Read AGENTS.md, docs/weekly.md, docs/refresh.md, and docs/curation.md.
Run ./scripts/weekly.sh.
If reports/latest.json shows drift, review every changed SKILL.md and script before applying.
Do not auto-merge. Do not execute upstream scripts. Update the registry metadata, run pnpm check,
then commit with "chore: weekly skill refresh YYYY-MM-DD" and push.
If there is no drift, report that and stop.
```

That is the whole contract. The agent does not decide what is popular. It runs the script, reads the
report, and applies the written rubric.

## What the script does

```bash
./scripts/weekly.sh
```

1. Pulls `origin` if one exists, fast-forward only.
2. Installs dependencies.
3. Rebuilds the catalog.
4. Runs `./bin/agent-skills refresh --check`.
5. Runs `pnpm check`.
6. Prints the report path.

It never applies a change and never pushes.

## Read the report

Open `reports/latest.json`. The fields that matter:

- `summary.current`: sources whose pinned commit is still upstream.
- `summary.behind`: sources with a newer commit.
- `summary.errors`: unreachable sources. Fix these before applying anything.
- `skills[].status`: `unchanged`, `changed`, or `removed`.
- `skills[].files`: added, removed, and modified files.
- `skills[].safety`: `low`, `review`, or `high`.

If `behind` is `0`, the week is done. Report `14/14` (or the current source count) and stop.

## Decide

Use the 100-point rubric in [`curation.md`](curation.md). For every changed skill:

| Outcome | What it means |
| --- | --- |
| Keep | The change is compatible and still clears the rubric. Apply and pin. |
| Update | The change is good, but `why`, `useWhen`, or `notFor` is stale. Apply, then edit metadata. |
| Watch | Something is weak: stale docs, an open issue, a medium finding. Set `status: "watch"` and write why. |
| Deprecate | The skill no longer earns a slot. Set `status: "deprecated"`, add a reason or replacement, remove it from profiles. |

A changed `description` is a trigger change. Recheck overlaps before keeping it in `default`.

## Apply

```bash
./bin/agent-skills refresh --apply
pnpm catalog:build
pnpm check
```

Then update `registry/skills.json` (`why`, `useWhen`, `notFor`, `lastReviewed`, `status`) and run
`pnpm check` again. If a skill was deprecated, remove it from every profile in
`registry/profiles.json`.

## Commit and push

```bash
git add -A
git commit -m "chore: weekly skill refresh $(date +%F)"
git push
```

Use the actual date, not the literal `$(date +%F)` if your shell does not expand it.

## The report the agent must return

```text
Checked: <n> sources, <n> current, <n> behind, <n> errors.
Changed: <skill> (<files>, safety <level>).
Decision: keep | update | watch | deprecate, with the reason.
Applied: <yes/no>.
Verified: pnpm check <pass/fail>, catalog <rebuilt/not>.
Commit: <sha>.
```

If `pnpm check` fails, do not push. If an upstream path disappeared, do not apply that source. If a
high-risk pattern appears, stop and report it.

## If you only have five minutes

Run `./scripts/weekly.sh`, read `summary.behind`, and stop. A check without an apply is a successful
week. The point is to keep the pin honest, not to ship a change every week.
