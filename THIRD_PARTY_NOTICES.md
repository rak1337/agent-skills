# Third-party notices

agent-skills vendors the skill folders listed below. Each folder retains its upstream license. The canonical license text is in `vendor/<source>/LICENSE` and, where the upstream provides one, inside the skill folder.

| Source | Author | License | Pin |
| --- | --- | --- | --- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | Matt Pocock | MIT | `5beb35b` |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Addy Osmani | MIT | `aeac41d` |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | Emil Kowalski | MIT | `2d22863` |
| [backnotprop/pstack](https://github.com/backnotprop/pstack) | Lauren Tan (poteto), mirrored from cursor/plugins | MIT | `18b6c36` |
| [poteto/how](https://github.com/poteto/how) | Lauren Tan (poteto) | MIT | `b1ef429` |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Vercel Labs | MIT | `063bee9` |
| [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Vercel Labs | Apache-2.0 | `372ac5c` |
| [vercel-labs/skills](https://github.com/vercel-labs/skills) | Vercel Labs | MIT | `a80e4c9` |
| [anthropics/skills](https://github.com/anthropics/skills) | Anthropic | Apache-2.0 | `dbd4588` |
| [tt-a1i/archify](https://github.com/tt-a1i/archify) | tt-a1i | Apache-2.0 | `81c6be8` |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | Theo Browne | MIT | `7de017b` |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | Cloudflare | MIT | `c1c8a8c` |
| [morluto/rea](https://github.com/morluto/rea) | morluto | MIT | `ff6d96b` |
| [H190K/agent-skills-hub](https://github.com/H190K/agent-skills-hub) | Hasan Albehadili (H190K) | MIT | `c7d7fd7` |

## Notes

- `vercel-labs/agent-skills` declares MIT in its upstream README. No standalone `LICENSE` file was present at the pinned commit, so the MIT text from the same organization is included at `vendor/vercel-labs/LICENSE`.
- `anthropics/skills` ships a per-skill `LICENSE.txt` under Apache-2.0. A copy is included at `vendor/anthropic/LICENSE` and inside each vendored Anthropic skill.
- `backnotprop/pstack` is a standalone mirror of `cursor/plugins/pstack`, maintained by Lauren Tan. The mirror is pinned here for plain Agent Skills compatibility.
- `morluto/rea` is used through its published MCP and skill; review the REA disclaimer before inspecting software you do not own or have authorization to examine.
- No upstream material is relicensed by agent-skills. The Apache-2.0 license at the repository root covers only agent-skills' own code and metadata.
