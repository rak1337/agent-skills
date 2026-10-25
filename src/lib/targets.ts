import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";

export type AgentId =
  | "claude-code"
  | "codex"
  | "cursor"
  | "opencode"
  | "dsh"
  | "universal";

export interface AgentTarget {
  id: AgentId;
  name: string;
  globalDir: string;
  projectDir: string;
}

export const AGENTS: AgentTarget[] = [
  {
    id: "claude-code",
    name: "Claude Code",
    globalDir: "~/.claude/skills",
    projectDir: ".claude/skills",
  },
  {
    id: "codex",
    name: "Codex / shared .agents",
    globalDir: "~/.agents/skills",
    projectDir: ".agents/skills",
  },
  {
    id: "cursor",
    name: "Cursor",
    globalDir: "~/.cursor/skills",
    projectDir: ".agents/skills",
  },
  {
    id: "opencode",
    name: "OpenCode",
    globalDir: "~/.config/opencode/skills",
    projectDir: ".agents/skills",
  },
  {
    id: "dsh",
    name: "DeepSeek Harness",
    globalDir: "~/.dsh/skills",
    projectDir: ".dsh/skills",
  },
  {
    id: "universal",
    name: "Universal .agents",
    globalDir: "~/.config/agents/skills",
    projectDir: ".agents/skills",
  },
];

export function expandHome(path: string): string {
  if (path === "~") return homedir();
  if (path.startsWith("~/")) return join(homedir(), path.slice(2));
  return path;
}

export function agentById(id: string): AgentTarget | undefined {
  return AGENTS.find((agent) => agent.id === id);
}

export function resolveAgents(value: string): AgentTarget[] {
  if (value === "all") {
    return AGENTS.filter((agent) =>
      ["claude-code", "codex", "cursor", "opencode"].includes(agent.id),
    );
  }
  const ids = value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  const found = ids.map((id) => {
    const agent = agentById(id);
    if (!agent) {
      throw new Error(`Unknown agent "${id}". Choose: all, ${AGENTS.map((a) => a.id).join(", ")}`);
    }
    return agent;
  });
  return found;
}

export interface ResolvedTarget {
  agent: AgentTarget;
  dir: string;
}

export function resolveTargets(
  agents: AgentTarget[],
  options: { global: boolean; project?: string },
): ResolvedTarget[] {
  const projectRoot = resolve(options.project ?? process.cwd());
  const seen = new Map<string, ResolvedTarget>();
  for (const agent of agents) {
    const raw = options.global ? agent.globalDir : join(projectRoot, agent.projectDir);
    const dir = options.global ? expandHome(raw) : raw;
    const key = isAbsolute(dir) ? dir : resolve(dir);
    if (!seen.has(key)) seen.set(key, { agent, dir });
  }
  return [...seen.values()];
}

export function manifestPath(global: boolean, project?: string): string {
  if (global) return join(homedir(), ".skillfoundry", "manifest.json");
  return join(resolve(project ?? process.cwd()), ".skillfoundry", "manifest.json");
}
