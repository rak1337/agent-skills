---
name: docs-writer
description: Use when a project needs a README, quickstart, how-to, reference, or docs folder, when its docs are stale, or before a repository goes public. Sorts each page by the reader's job, runs every command it documents, and keeps one fact in one place. Not for decision records (use documentation-and-adrs) or prose polish alone (use unslop).
---

# Docs Writer

Docs exist so a reader can do something. Write each page for one reader with one job, and prove
every command on it works.

## 1. Inventory

Before writing, read what exists: `README*`, `docs/`, `CONTRIBUTING*`, `CHANGELOG*`, ADRs, and the
manifests and scripts that define how the project is installed, run, tested, and released. List:

- Who reads these docs: users, contributors, operators, other agents.
- What each reader needs to do first.
- Facts that appear in more than one place, and where they disagree.

## 2. Sort pages by job

Each page does one of four jobs. Do not mix them on one page.

| Job | Reader asks | Page shape |
| --- | --- | --- |
| Tutorial | "Show me it working." | One path, start to finish, no options. |
| How-to | "How do I do X?" | Goal in the title, numbered steps, a check that it worked. |
| Reference | "What exactly does Y accept?" | Complete, ordered, dry. Tables and signatures. |
| Explanation | "Why is it built this way?" | Prose, trade-offs, links to ADRs. |

The README is the front door. In this order, it holds:

1. One sentence on what the project is and who it is for.
2. Install and the shortest run that shows it working, copy-pasteable.
3. Links to the next pages by job.
4. License and how to contribute.

Feature lists, badges, and history go lower or into other pages.

## 3. Write

- Lead with the action. "Run `pnpm dev`" before "The development server can be started by".
- One command per code block when readers run them one at a time. Tag blocks with their language.
- Show expected output when the reader needs to tell success from failure.
- Name versions and prerequisites up front: runtime, package manager, OS, accounts, keys.
- Use the project's real names for commands, flags, files, and env vars. Never invent a flag.
- Put each fact in one place and link to it elsewhere. Commands belong next to the scripts that
  define them, or in one reference page.
- Diagrams: use mermaid-diagrams for Markdown-native diagrams and archify for interactive ones.

## 4. Verify

A doc is done when its commands ran.

- Run every install, build, run, and test command on the page from a clean state when practical: a
  fresh clone, a temp directory, or a container.
- Click or check every relative link and anchor.
- If a command cannot be run here (needs a paid account, hardware, or production), say so in the
  PR and mark it in the doc with what it requires.
- Re-read the page as the target reader. If they would need to ask a question, answer it on the
  page.

## 5. Keep docs current

- Update docs in the same change as the code they describe.
- When behavior changes, search for the old name, flag, or command across the repo and fix every
  hit.
- Record why decisions were made in ADRs, not in the README.
- Run unslop over new prose before committing.

## Going public checklist

- [ ] README states purpose, install, first run, license.
- [ ] No private URLs, internal hostnames, tokens, or personal paths anywhere in docs.
- [ ] `LICENSE` exists and matches the README.
- [ ] `CONTRIBUTING.md` says how to run checks and what a good PR looks like.
- [ ] `SECURITY.md` says how to report a vulnerability.
- [ ] Every command in the README ran from a fresh clone.
