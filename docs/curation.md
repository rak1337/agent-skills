# Selection

> This process is run by an AI agent. The catalog is not hand-curated. The agent researches,
> scores, writes, pins, and scans each entry; a human can review the diff.

The catalog is an edit, not an archive. Every entry costs context, maintenance, and trust. A skill
has to earn all three.

## The 100-point rubric

| Criterion | Weight | What passes |
| --- | --- | --- |
| Specificity | 25 | Names the decision, the order, and the failure mode. A reader can act without guessing. |
| Trigger quality | 20 | The description says when to use it and when not to. It does not collide with a stronger skill. |
| Evidence | 20 | Requires a test, a measurement, a repro, a citation, or a reviewable artifact. |
| Maintenance | 15 | A real maintainer, public history, a license, and a change in the last six months. |
| Safety | 10 | Readable scripts, no credential exfiltration, no remote pipe-to-shell, no surprise writes. |
| Cost | 10 | Instruction is proportional to the job. Detail loads only when needed. |

Tiers:

- **Core (85+)**: in the default profile and the first twelve installed.
- **Recommended (70+)**: part of at least one named pack, or clearly best at a common job.
- **Specialist (55+)**: install on demand. Valuable, but narrow or tool-dependent.
- **Reference (below 55 or structural)**: a vocabulary or dependency that another skill calls. It
  does not stand alone as a workflow.

A score below 55 does not mean delete. It means **watch**: keep it visible, do not default to it,
and look for a replacement.

## Inclusion checklist

Before a skill is added:

- [ ] The upstream repository has a license. If there is no `LICENSE` file, the README must declare
      one and the source note must say so.
- [ ] The skill is a folder with a valid `SKILL.md` frontmatter (`name`, `description`).
- [ ] The `description` contains a real trigger and a real boundary.
- [ ] The source is pinned to a commit, not a branch.
- [ ] The static scan has no high-severity finding. Medium findings are read by a human.
- [ ] The skill does not duplicate an existing entry. If it overlaps, write down which one wins and
      why in the pull request or the registry note.
- [ ] The `why`, `useWhen`, and `notFor` fields are written from evidence, not from the upstream
      marketing copy.
- [ ] `pairsWith` and `requires` only point at skills in this catalog.
- [ ] `pnpm check` passes and the UI renders the entry.

## Overlap decisions

The catalog deliberately does not install whole frameworks by default.

| Source | Layer | Decision |
| --- | --- | --- |
| `obra/superpowers` | Complete methodology with auto-triggering | Not a default. Use its ideas through smaller skills. |
| pstack / `poteto-mode` | Cursor-first rigorous stack, multi-model routing | Use standalone `unslop`, `show-me-your-work`, `reflect`. |
| `mattpocock/skills` | Small composable planning, TDD, debugging, review | Primary for those jobs. |
| `addyosmani/agent-skills` | Production lifecycle and quality gates | Primary for constraints, specs, API, security, performance, docs. Its ADR rule (keep superseded ADRs) wins over `domain-modeling`, which deletes them. |
| `emilkowalski/skills` | Design engineering | Primary for motion, mobile, and UI polish. |
| `anthropics/skills` `frontend-design` | Aesthetic direction and anti-template discipline | Complements the design-engineering rules; it does not replace them. |
| tstack | PR operations | Primary for PR writing, CI babysitting, council review. |
| H190K | OpenCode-native orchestration | Primary for background workers, parallel dispatch, and Trace MCP. |
| `tt-a1i/archify` | Diagram compiler | Primary for diagrams. It is not a Mermaid theme. |
| `agent-browser` | Browser automation | Primary for browser work. `webapp-testing` is not also installed. |
| `ChrisTitusTech/titstack` | Codex-first ops, planning, and PR gates | Primary for Linux, Podman, homelab, Hugo, and mdBook. `wayfinder` and `ai-project-manager` are specialists beside `planning-and-task-breakdown`. CodeRabbit skills are renamed to avoid colliding with `code-review`. Desktop skills (`dwm-titus`, `quickshell`) stay in the `titstack` pack only. |
| `shadcn/improve` | Read-only audit that writes executor plans | Complements `improve-codebase-architecture`: that one deepens modules interactively, this one ranks the whole backlog and hands it off. |
| `obsidianmd/obsidian-skills` | Obsidian formats and CLI | Primary for Obsidian. `json-canvas` is for canvases; Markdown diagrams use `mermaid-diagrams`. |
| `google/elephant-goldfish-model` | Design-doc drafting and fresh-context review | External plugin. Its skills load reviewer prompts from the plugin root, so vendoring single folders breaks them. |
| `elayadesign/ai-design-skills` | One designer's landing-page and Figma system | Specialists, in no pack. `landing-page-design` claims all web UI in its description; it is routed to landing pages only, and `frontend-design` and `emil-design-eng` stay primary for general UI. `figma-designer` is the only Figma skill and needs Figma's own skills. |
| Written here (`skills/`) | Hub routing, docs, Mermaid, releases | Only where no upstream skill covers the job. `mermaid-diagrams` is for text diagrams in Markdown; `archify` stays primary for interactive diagrams. |

When two skills solve the same job, keep one in the default and put the other in a named pack
only if it adds a distinct decision. A second skill that says the same thing in more words is cost
without leverage.

## Lifecycle

- **Active**: current pin, clear rubric score, installable.
- **Watch**: still useful, but one weak signal: stale upstream, open correctness issue, newer
  alternative, or a safety finding that needs a human read.
- **Deprecated**: do not install by default. A `replacement` or `deprecationReason` is mandatory.
- **Archived**: kept for the record. No install path. The page explains why it left.

A skill is a candidate for deprecation when:

1. The upstream repository is archived, deleted, or has had no substantive change for 12 months.
2. The model now handles the job natively and the skill adds no measurable decision.
3. A stronger skill covers the same trigger with less context.
4. The static scan finds a high-severity issue that the maintainer will not fix.
5. The skill is tied to a harness or tool that is no longer supported.
6. The harness no longer exposes a capability the skill requires, and there is no fallback.

Deprecation is not deletion. Keep the page, the source, and the reason. Remove it from profiles and
from the installer, and link the replacement.

## Source trust

Prefer, in order:

1. The team that builds the technology (`anthropics/skills`, `vercel-labs/agent-skills`, `cloudflare/security-audit-skill`, `neondatabase/agent-skills`, `expo/skills`).
2. A practitioner with a public body of work and a maintained repository.
3. A well-maintained community project with tests and a license (`tt-a1i/archify`, `morluto/rea`).

Be skeptical of:

- Repositories with copied `README` files, no license, or no commit history.
- Skills that ask for broad filesystem access without a named need.
- Skills that install or execute a remote payload in the first step.
- "Awesome" lists that have not read the skill they are listing.
- Install counts alone. Popularity is a signal, not a review.

## Changing an entry

1. Edit `registry/skills.json` (or `sources.json` for a pin).
2. If the skill body changes, run `pnpm agent-skills refresh --check --source <id>`, read the diff, then
   `pnpm agent-skills refresh --apply`.
3. Re-score the rubric. Update `why`, `useWhen`, `notFor`, `lastReviewed`.
4. Run `pnpm catalog:build`, `pnpm check`, and `pnpm screenshot`.
5. In the pull request, state what changed, why it stays, and what would make it leave.
