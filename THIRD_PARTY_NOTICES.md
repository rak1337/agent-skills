# Third-party notices

agent-skills vendors the skill folders listed below. Each folder retains its upstream license. The canonical license text is in `vendor/<source>/LICENSE` and, where the upstream provides one, inside the skill folder.

| Source | License | Pin |
| --- | --- | --- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | MIT | `5beb35b` |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | MIT | `aeac41d` |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | MIT | `2d22863` |
| [backnotprop/pstack](https://github.com/backnotprop/pstack) | MIT | `18b6c36` |
| [poteto/how](https://github.com/poteto/how) | MIT | `b1ef429` |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT | `063bee9` |
| [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Apache-2.0 | `372ac5c` |
| [vercel-labs/skills](https://github.com/vercel-labs/skills) | MIT | `a80e4c9` |
| [anthropics/skills](https://github.com/anthropics/skills) | Apache-2.0 | `dbd4588` |
| [tt-a1i/archify](https://github.com/tt-a1i/archify) | Apache-2.0 | `81c6be8` |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | MIT | `7de017b` |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | MIT | `c1c8a8c` |
| [morluto/rea](https://github.com/morluto/rea) | MIT | `ff6d96b` |
| [H190K/agent-skills-hub](https://github.com/H190K/agent-skills-hub) | MIT | `c7d7fd7` |
| [ChrisTitusTech/titstack](https://github.com/ChrisTitusTech/titstack) | MIT | `bd3a1db` |
| [shadcn/improve](https://github.com/shadcn/improve) | MIT | `cac56e1` |
| [kepano/obsidian-skills](https://github.com/kepano/obsidian-skills) | MIT | `3ccff53` |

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
