# OpenCode

OpenCode reads the same `SKILL.md` format as Claude Code and Codex. It scans:

- `.opencode/skills/<name>/SKILL.md` and `~/.config/opencode/skills/<name>/SKILL.md`
- `.claude/skills/<name>/SKILL.md` and `~/.claude/skills/<name>/SKILL.md`
- `.agents/skills/<name>/SKILL.md` and `~/.agents/skills/<name>/SKILL.md`

It also walks up from the current directory to the git worktree, so a project-local `.agents/skills`
is shared by Codex, Cursor, OpenCode, and DeepSeek Harness.

## Install

```bash
./bin/agent-skills install --profile opencode --agent opencode --global
```

Or use the shared path:

```bash
./bin/agent-skills install --profile opencode --agent codex --global
```

`codex` writes to `~/.agents/skills`, which OpenCode also reads.

## The OpenCode profile

| Skill | Why it is here |
| --- | --- |
| `background-coding-agents` | Runs Claude, Codex, or OpenCode as isolated one-shot workers with worktrees, prompt files, and receipts. This is the strongest cross-agent orchestration skill found. |
| `dispatching-parallel-agents` | Fans out independent problems in one batch, then integrates and verifies. |
| `trace-mcp` | Precomputed code intelligence over MCP: symbols, call graphs, impact, quality gates. |
| `agent-browser` | Browser work through the CLI, not a Playwright wrapper. |
| `archify` | Validated diagrams as standalone HTML. |
| `find-skills` | Discover a missing capability instead of hand-rolling it. |

The 67-skill [`farmage/opencode-skills`](https://github.com/farmage/opencode-skills) pack and the broad language packs are not defaulted. They duplicate
the skills already here, add a large trigger surface, and are mostly generic language references.
Use them as a source of candidates, not as a second catalog.

## Permissions

OpenCode can allow, ask, or deny skills per pattern in `opencode.json`:

```json
{
  "permission": {
    "skill": {
      "*": "allow",
      "background-*": "ask"
    }
  }
}
```

Use `ask` for skills that spawn workers or touch credentials. `trace-mcp` needs a stdio MCP
registration before the skill can do anything.

## The point

OpenCode's value is the native `skill` tool, not a different skill format. A catalog that works in
Claude Code and Codex should work here unchanged. If a skill needs an OpenCode-only instruction, it
does not belong in the default pack.
