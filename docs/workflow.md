# Workflow

A six-phase loop over the installed skills. It is intentionally smaller than a full methodology: it
tells an agent which skill to reach for, and when to stop.

## Install the pack

```bash
./bin/agent-skills install --profile workflow --global
```

The pack includes the workflow skill and the 14 skills the loop uses. The workflow skill lives at
`skills/agent-skills-workflow/SKILL.md` and is installed like any other skill. Before the loop, the
agent runs `skill-hub` if the project has no recorded skill selection.

## The loop

| Phase | Skills | Done when |
| --- | --- | --- |
| Align | `grilling`, `constraint-driven-development` | The decisions and the quality bar are written down. |
| Plan | `spec-driven-development`, `planning-and-task-breakdown` | The work is sliced into checkable units. |
| Build | `tdd`, `incremental-implementation` | One slice is proven. |
| Verify | `diagnosing-bugs`, `doubt-driven-development` | A failure signal exists and the fix survives an attempt to disprove it. |
| Review | `code-review`, `security-and-hardening` | Standards, spec, and boundaries are checked. |
| Ship | `unslop`, `file-pr`, `babysit-pr` | The PR is clear and CI is understood. |
| Record | `show-me-your-work` | Long runs have an evidence trail. |

`show-me-your-work` spans the loop. Use it for multi-hour or unattended work, not for a one-line fix.

## Run it

Load the skill by name in any harness:

```text
Use the agent-skills workflow for this task.
Read skills/agent-skills-workflow/SKILL.md and follow it.
Do not skip a phase without saying why.
```

Codex, DeepSeek Harness, and OpenCode read `.agents/skills`. Claude Code reads `.claude/skills`.
The file is the same.

## Why a loop

A pile of skills is not a workflow. The loop makes the ordering explicit and makes the agent say
which phase it is in. It also gives a clear stop condition: the evidence is in the PR, not in the
agent's confidence.

## Maintenance

The workflow is selected and maintained by an AI agent, like the rest of the catalog. Review changes
through [`docs/curation.md`](curation.md). The weekly loop is in [`docs/weekly.md`](weekly.md).
