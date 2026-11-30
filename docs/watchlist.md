# Watchlist

Candidates that are deliberately not in the default catalog yet. Each one is here for a reason, not
because it is bad. Revisit on a quarterly discovery pass.

| Candidate | Why it is not in yet | What would change the decision |
| --- | --- | --- |
| [`obra/superpowers`](https://github.com/obra/superpowers) | Complete methodology with auto-triggering and a large instruction surface. It would compete with the smaller spine. | A scoped install that activates only one workflow, or a project that wants a single opinionated system. |
| [pstack / poteto-mode](https://github.com/backnotprop/pstack) | Cursor-first routing, model settings, and a large skill graph. The standalone pieces are already used. | A cross-harness adapter that removes the Cursor assumptions. |
| [`addyosmani/agent-skills`: code-review-and-quality](https://github.com/addyosmani/agent-skills) | Overlaps the `mattpocock/skills` two-axis review. The five-axis version is richer but heavier. | Evidence that the five-axis review catches material issues the two-axis pass misses. |
| [`anthropics/skills` office skills](https://github.com/anthropics/skills) | DeepSeek Harness already ships office skills. Duplicating `docx`, `pdf`, `pptx`, and `xlsx` would create trigger collisions. | A Claude-only or Codex-only office workflow outside DSH. |
| [`anthropics/skills` webapp-testing](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) | `agent-browser` is the primary browser tool. `webapp-testing` is a Playwright wrapper with a different install surface. | A project already standardized on Playwright and not on `agent-browser`. |
| [Remotion skills](https://github.com/remotion-dev/skills) | No standalone license file at the pinned commit. | A clear license file or written permission from the maintainer. |
| [design-mobile-apps](https://skills.sh/designed-by-ai/skills/design-mobile-apps) | High install count, but the security audit on skills.sh flags it as high risk. | A clean audit and a source review. |
| [design-taste-frontend](https://skills.sh/leonxlnx/taste-skill/design-taste-frontend) | Popular, but the provenance and review depth are not yet enough for a default. | A source review and a head-to-head with `emil-design-eng`. |
| [`addyosmani/web-quality-skills`](https://github.com/addyosmani/web-quality-skills) | Potentially useful for Lighthouse and Core Web Vitals, but overlaps `performance-optimization` and `react-best-practices`. | A project with a hard performance budget and no existing measurement loop. |
| [farmage/opencode-skills](https://github.com/farmage/opencode-skills) | 67 generic language/framework skills; broad, duplicative, and a large trigger surface. | A project that wants a language reference pack and will scope the install. |
| [kcd-skills](https://github.com/kentcdodds/kcd-skills) | Tuned to one Kody setup and private packages. `autopilot` is the generic piece. | A Kody user, or a need for the generic autopilot workflow. |
| [t3stack full-send / full-stop](https://github.com/t3dotgg/tstack) | Included in the `tstack` pack, not the default. Merge authority should be explicit. | A team that wants an agent to merge unattended with a named approval policy. |
| [`obsidianmd/obsidian-skills`: obsidian-headless](https://github.com/obsidianmd/obsidian-skills) | New upstream on 2026-11-25. It runs Obsidian Sync and Publish from the `ob` CLI, which is in open beta and needs a paid subscription. It writes to a remote vault. Not yet reviewed. | A source review, and a project that syncs or publishes a vault without the desktop app. |
| [`emilkowalski/skills`: write-swift](https://github.com/emilkowalski/skills/tree/main/skills/write-swift) | Found 2026-11-30. MIT, one file, no scripts. The catalog has no Swift skill. It covers Swift 6 concurrency, value types, and Swift Testing. Score 83 (specificity 22, trigger 17, evidence 13, maintenance 14, safety 10, cost 7). It is a design engineer's skill, not one from a Swift specialist. | Compare it head to head with Paul Hudson's skills in [`twostraws/Swift-Agent-Skills`](https://github.com/twostraws/Swift-Agent-Skills) (license not yet checked) on a real Swift task, then add the stronger one. |
| [`emilkowalski/skills`: animate-expo](https://github.com/emilkowalski/skills/tree/main/skills/animate-expo) | Found 2026-11-30. MIT, two files, no scripts. `animate` already names it in its boundary, so the catalog points React Native motion at a skill it does not ship. Score 83. | A React Native or Expo project. Adding it would also close the dangling reference in `animate`. |
| [`emilkowalski/skills`: animation-performance](https://github.com/emilkowalski/skills/tree/main/skills/animation-performance) | Found 2026-11-30. MIT, one file, no scripts. It covers dropped frames, composite-only properties, and when to use CSS versus JS. It overlaps `performance-optimization`, but it adds a decision that one lacks. Score 84. | A jank report in real work, or a check that `performance-optimization` does not already cover the frame budget. |

## Discovery pass

Every quarter, or when a gap shows up in real work:

1. Search skills.sh, the official vendor repositories, and the sources in this list for the gap.
2. Prefer a skill from the team that builds the technology, then a practitioner with a public body of
   work, then a maintained community project.
3. Run the candidate through the rubric in `curation.md`. Read every script.
4. Add it only if it is better at a job that is not already covered, or clearly better than the
   current entry.
5. If it replaces an entry, deprecate the old one with a link. Do not delete it.

A discovery pass proposes. It does not install.
