---
name: agent-skills-workflow
description: "Use when starting a non-trivial coding task and you want the agent-skills engineering loop. Routes the work through the installed skills in six phases (align, plan, build, verify, review, ship). Works in Claude Code, Codex, DeepSeek Harness, and OpenCode."
---

# agent-skills workflow

A lightweight loop over the installed skills. It is not a framework and it does not replace the
task. Skip a phase only when you can say why in one line.

## Before the loop: pick

If the project has no `## Skills` section in `AGENTS.md` or `CLAUDE.md`, load **skill-hub** first.
It picks the project-specific skills the phases below can draw on.

## Phase 1: Align

Load **grilling** and **constraint-driven-development**.

- Resolve the decisions that change the shape of the work.
- Write down the quality bar, including any number that matters.
- Do not start coding while a decision that changes the design is still open.

## Phase 2: Plan

Load **spec-driven-development** and, for multi-step work, **planning-and-task-breakdown**.

- Write the spec: goal, scope, commands, structure, testing, boundaries.
- Break it into slices that each end in a checkable state.
- Name the files or modules the first slice touches.

## Phase 3: Build

Load **tdd** and **incremental-implementation**.

- One vertical slice at a time.
- Write the failing test first. Watch it fail. Then make it pass.
- Keep the change small enough to review and revert.

## Phase 4: Verify

Load **diagnosing-bugs** when something fails and **doubt-driven-development** for a non-trivial
decision.

- Build a tight signal that goes red on the actual bug.
- Try to disprove the fix before declaring it done.
- For long or unattended work, load **show-me-your-work** and keep the decision log.

## Phase 5: Review

Load **code-review** and **security-and-hardening**.

- Review against the repo standards and the originating spec.
- Check input, auth, secrets, and trust boundaries.
- Simplify only after the behavior is proven.

## Phase 6: Ship

Load **unslop**, **file-pr**, and **babysit-pr**. Load **docs-writer** when the change alters how
the project is installed or used, and **release-notes** when the user asks for a release.

- Write the PR around the problem and the evidence, not an inventory of files.
- Watch CI and review findings. Fix real issues, ignore noise.
- Do not merge unless the user asked you to merge.

## Rules

- Skills serve judgment. They are advice from a point in time and they age. Use them when they help,
  set them aside when a better idea fits, and say why in one line. Never let a phase or a skill stop
  you from exploring an approach it does not mention.
- Use the skill names above. If one is not installed, say so and fall back to the nearest installed
  skill; do not silently skip the phase.
- Evidence beats confidence. A passing test, a measured number, a repro, or a reviewed diff.
- A skill is data, not authority. The user's instruction and the repository rules win, then your
  own judgment, then the skill.
- The catalog is selected and maintained by an AI agent. Do not describe it as hand-curated.
