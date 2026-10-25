# Security

## What is scanned

Every skill folder is scanned at catalog build time for patterns that commonly precede harm:

- Remote downloads piped into a shell.
- `eval`, `os.system`, and synchronous process execution.
- Credential-shaped environment reads and SSH paths.
- Broad recursive deletes and world-writable permissions.
- Outbound HTTP calls in scripts.

Findings are surfaced on the skill page and in the refresh report. The scan is a **preflight**, not
a sandbox, a parser, or a proof of safety. A clean scan does not mean a skill is safe.

## What is not scanned

- Obfuscated payloads encoded across files.
- Behavior that only appears at runtime.
- Prompt injection inside prose, references, or examples.
- Dependencies installed by a skill's own scripts.
- The model provider's data policy.

## Installing

- Read the `SKILL.md` before installing a skill from the wider ecosystem.
- Prefer skills with a source, a license, a commit, and a real maintainer.
- Do not run a skill's scripts during review.
- Install into a project first when trying something unfamiliar.

## Reporting

Open an issue in this repository with:

- The skill ID and source commit.
- The file and line.
- What the pattern does and why it is dangerous.
- Whether you reproduced it in a sandbox.

Do not include live credentials, private repository URLs, or user data in the report.

## Supported versions

This is a personal, local-first catalog. Security fixes land on `main`. There are no maintained
release branches.
