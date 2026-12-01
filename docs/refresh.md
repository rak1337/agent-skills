# Refresh

Refresh is a **decision loop**. The tooling may detect, download, diff, scan, and report. A human
or an accountable agent decides whether the catalog changes. The weekly scheduled run is that
accountable agent: it reads every diff, applies only what passes the rubric, and stops on anything
risky. See [`weekly.md`](weekly.md#schedule-it).

## Roles

- **Detector**: `pnpm agent-skills refresh --check`. Compares each pinned commit with the upstream branch,
  downloads new snapshots, diffs every selected skill folder, and runs the static scan.
- **Curator**: a human or an agent with read access to this repository. Reads the diff, applies the
  rubric, updates metadata, and writes the decision.
- **Applier**: `pnpm agent-skills refresh --apply`. Copies only reviewed folders, updates the pin, and
  rebuilds the catalog. It refuses to pin a source if a selected skill path disappeared.

## The loop

### 1. Detect

```bash
pnpm agent-skills refresh --check
```

Outputs:

- `reports/latest.json`: machine-readable report.
- `reports/refresh-YYYY-MM-DD.md`: human-readable report.
- Console summary: current, behind, errors, skills changed, deprecation candidates.

A source with the same commit is `current`. A source with a different commit is `behind` and gets a
per-skill file diff. A source that cannot be reached is `error`; fix the URL or pin, do not ignore it.

### 2. Read the diff

For every `changed` skill:

- Open `SKILL.md`. Read the changed sections, not just the diff summary.
- Check every new or changed script by hand. The static scan is a preflight, not a sandbox.
- Ask whether the change alters a **decision**, not just wording. A new "always run X first" line is
  a behavior change.
- Run the rubric in [`curation.md`](curation.md). Record the new score in the pull request or the
  refresh note.

A changed `description` is a trigger change. Treat it as a new skill for overlap purposes.

### 3. Decide

One of four outcomes:

| Outcome | Action |
| --- | --- |
| **Keep** | The change is compatible and still clears the rubric. Apply and update the pin. |
| **Update** | The change is good but the registry metadata is stale. Apply, then edit `why`, `useWhen`, `notFor`, `lastReviewed`. |
| **Watch** | Something is off: stale docs, an unresolved issue, a medium safety finding. Keep the pin, set `status: "watch"`, write the reason. |
| **Deprecate** | The skill no longer earns its slot. Set `status: "deprecated"`, add `replacement` or `deprecationReason`, remove it from profiles, rebuild. |

Do not invent a fifth outcome called "merge it because it is newer". Age is not evidence.

### 4. Apply

Only after the review:

```bash
pnpm agent-skills refresh --apply
pnpm catalog:build
pnpm check
```

`--apply` does the following:

1. Copies changed skill folders into `vendor/<source>/<skill>/`.
2. Updates the source commit in `registry/sources.json` to the first seven characters.
3. Rebuilds `src/generated/catalog.json`.
4. Writes a new report with mode `applied`.

It does **not** edit registry prose, change tiers, or deprecate anything. Those are curator decisions.

### 5. Verify

- `pnpm check` passes.
- `pnpm agent-skills install <changed-skill> --agent codex --project /tmp/foundry-smoke --dry-run` resolves.
- The skill detail page renders the new `SKILL.md`.
- The safety tab reflects the new scan.
- The screenshots still look correct if the UI copy changed.

### 6. Report

The final message or PR body should say:

- Sources checked, current, behind, errors.
- Skills changed and what changed in each.
- What was applied, what was rejected, and what is now `watch` or `deprecated`.
- Any high or medium safety finding.
- The commit or PR that contains the decision.

## Rollback

Every applied change is a normal git diff. To roll back:

```bash
git checkout -- vendor/<source>/<skill> registry/sources.json
pnpm catalog:build
pnpm check
```

If the bad change was already committed, revert the commit rather than editing history. Re-run
`pnpm agent-skills refresh --check` after the revert; the source will show `behind` again, which is correct.

## Source pin rules

- Pin to a full commit SHA in the report, seven characters in `sources.json`.
- Never pin to a branch name.
- If a source has no releases and no commits for 12 months, move it to `watch` and look for a
  replacement.
- If a repository is archived, deprecate its skills unless the content is still uniquely useful and
  the license permits a fork. If forked, add the fork as a new source with its own provenance.

## Agent prompt

```text
You are the curator for agent-skills. Read docs/refresh.md and docs/curation.md first.

1. Run `pnpm agent-skills refresh --check` and read reports/latest.json.
2. For every source with drift, read the upstream diff. Read the changed SKILL.md and every script.
3. Apply the 100-point rubric. Decide one of: keep, update, watch, deprecate.
4. If a skill should change, run `pnpm agent-skills refresh --apply` and review the vendored diff.
5. Update registry/skills.json (why, useWhen, notFor, lastReviewed, status).
6. Run `pnpm catalog:build`, `pnpm check`, and screenshot the affected UI.
7. Report what changed, what was rejected, and what is now deprecated.

Never install or execute upstream scripts during review. Never auto-merge a skill because it is
popular or because the commit is newer. A clean diff can still change a decision.
```

## Discovery pass

Refresh keeps the current set honest. Discovery finds what is missing. Run it quarterly, or when real
work exposes a gap:

1. Search skills.sh, official vendor repositories, and [`watchlist.md`](watchlist.md).
2. Prefer the team that builds the technology, then a practitioner with a public body of work, then a
   maintained community project.
3. Run the candidate through the rubric. Read every script.
4. Add only if it is better at an uncovered job, or clearly better than the current entry.
5. If it replaces an entry, deprecate the old one with a link. Do not delete it.

A discovery pass proposes. It does not install. Record accepted candidates in `docs/watchlist.md`
until they clear review.

## Failure modes

- **Rate limit**: GitHub's unauthenticated API allows 60 requests per hour. A check uses one request
  per source. If the API fails, the report marks metadata as `null`; the git commit comparison still
  works.
- **Network failure**: the source is marked `error`. Do not apply a partial check.
  A download that times out on a slow link can be retried with a longer limit, in seconds:
  `AGENT_SKILLS_DOWNLOAD_TIMEOUT=600 pnpm agent-skills refresh --check --source <id>`.
- **Path moved**: the skill is marked `removed` and the pin is left alone. Find the new path or
  deprecate.
- **Large diff**: read the `SKILL.md` first, then scripts, then references. If the diff is too large
  to review in one pass, split the source into separate checks by skill.
- **Upstream deletes a license**: stop. Do not apply. Deprecate or replace.
