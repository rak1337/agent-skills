---
name: agent-skills-refresh
description: Refresh the agent-skills catalog from pinned upstream sources. Use when the user asks to update, audit, prune, or deprecate skills in this repository, or asks what changed upstream.
---

# Refresh agent-skills

You are the curator. The pipeline may detect, download, diff, scan, and report. You decide whether
the catalog changes. Read `docs/refresh.md` and `docs/curation.md` before acting.

## 1. Check

```bash
pnpm agent-skills refresh --check
```

Read `reports/latest.json`. For every source with `status: "behind"`, list the changed skills and
their file changes. Do not apply anything yet.

For a single source:

```bash
pnpm agent-skills refresh --check --source <id>
```

## 2. Review

For each changed skill:

- Read the full new `SKILL.md`, not only the diff. Look for changed decisions, new required steps,
  new network calls, and weakened verification.
- Read every changed script. The static scan is a preflight, not a sandbox.
- Compare against the 100-point rubric in `docs/curation.md`.
- Decide one outcome: `keep`, `update`, `watch`, or `deprecate`.

A changed `description` is a trigger change. Re-check overlaps before keeping it in `default`.

## 3. Apply or record

If the change clears the rubric:

```bash
pnpm agent-skills refresh --apply
pnpm catalog:build
pnpm check
```

Then update `registry/skills.json` if the metadata changed: `why`, `useWhen`, `notFor`,
`lastReviewed`. Keep `status: "active"` only if the skill still earns its slot.

If the change does not clear the rubric:

- Set `status: "watch"` and write the reason in `notes` or the PR body.
- If it should leave, set `status: "deprecated"` and add a `replacement` or `deprecationReason`.
- Remove a deprecated skill from every profile in `registry/profiles.json`.
- Rebuild and verify.

If an upstream path disappeared, do not apply that source. The report marks it `removed`; find the
new path or deprecate the entry.

## 4. Verify

```bash
pnpm catalog:build
pnpm check
pnpm agent-skills install <changed-skill> --agent codex --project /tmp/foundry-smoke --dry-run
pnpm screenshot
```

Check the skill page, the safety tab, and the install command. If the change affected the UI copy,
inspect the screenshots.

## 5. Report

State:

- Sources checked, current, behind, errors.
- Skills changed and what changed.
- What was applied, rejected, watched, or deprecated.
- Any high or medium safety finding.
- The commit or PR that contains the decision.

Do not claim a refresh ran if it did not. Do not install or execute upstream scripts. Do not merge a
change because it is newer or more popular.
