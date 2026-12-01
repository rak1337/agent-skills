# Third-party notices

agent-skills vendors the skill folders listed below. Each folder retains its upstream license. The canonical license text is in `vendor/<source>/LICENSE` and, where the upstream provides one, inside the skill folder.

| Source | License | Pin |
| --- | --- | --- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | MIT | `fe3b143` |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | MIT | `e997ac5` |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT | `cdc447a` |
| [backnotprop/pstack](https://github.com/backnotprop/pstack) | MIT | `a9eca6c` |
| [poteto/how](https://github.com/poteto/how) | MIT | `b1ef429` |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT | `5a37a63` |
| [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Apache-2.0 | `f70fe8d` |
| [vercel-labs/skills](https://github.com/vercel-labs/skills) | MIT | `6de9f49` |
| [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | `e4bb5d9` |
| [tt-a1i/archify](https://github.com/tt-a1i/archify) | Apache-2.0 | `7e45f36` |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | MIT | `11e37a7` |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | MIT | `c1c8a8c` |
| [morluto/rea](https://github.com/morluto/rea) | MIT | `54e6bbd` |
| [H190K/agent-skills-hub](https://github.com/H190K/agent-skills-hub) | MIT | `ddbcad9` |
| [ChrisTitusTech/titstack](https://github.com/ChrisTitusTech/titstack) | MIT | `bd3a1db` |
| [shadcn/improve](https://github.com/shadcn/improve) | MIT | `cac56e1` |
| [obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | MIT | `9c9560a` |
| [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills) | MIT | `456d9e0` |

## Notes

- `vercel-labs/agent-skills` declares MIT in its upstream `README`. No standalone `LICENSE` file was present at the pinned commit, so the MIT text from the same organization is included at `vendor/vercel-labs/LICENSE`.
- `anthropics/skills` ships a per-skill `LICENSE.txt` under Apache-2.0. A copy is included at `vendor/anthropic/LICENSE` and inside each vendored `anthropics/skills` skill.
- `backnotprop/pstack` is a standalone mirror of `cursor/plugins/pstack`. It is pinned here for plain Agent Skills compatibility.
- `morluto/rea` is used through its published MCP and skill; review the `morluto/rea` disclaimer before inspecting software you do not own or have authorization to examine.
- `shadcn/improve` ships its license as `LICENSE.md`; the same text is at `vendor/shadcn/LICENSE`.
- `ChrisTitusTech/titstack` folders `code-review` and `autofix` are vendored as `coderabbit-review`
  and `coderabbit-autofix`. Their contents are unchanged.
- `google/elephant-goldfish-model` (Apache-2.0) is referenced as an external plugin and is not
  vendored.
- Skills under `skills/` are written in this repository and are Apache-2.0.
- No upstream material is relicensed by agent-skills. The Apache-2.0 license at the repository root covers only agent-skills' own code and metadata.
- `elayadesign/ai-design-skills` `landing-page-design` adapts parts of `Leonxlnx/taste-skill` (MIT); the upstream credit and license text are kept at the end of its `SKILL.md`.
