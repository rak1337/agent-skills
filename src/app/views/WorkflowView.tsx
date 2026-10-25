import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { skillById } from "../lib/catalog";
import { InstallCommand } from "../components/InstallCommand";

const PHASES = [
  {
    name: "Align",
    body: "Resolve the decisions before code. Interview the user, then write the quality bar.",
    skills: ["grilling", "constraint-driven-development"],
  },
  {
    name: "Plan",
    body: "Turn the shared understanding into a spec and small, checkable tasks.",
    skills: ["spec-driven-development", "planning-and-task-breakdown"],
  },
  {
    name: "Build",
    body: "One vertical slice at a time, test first, with a rollback path.",
    skills: ["tdd", "incremental-implementation"],
  },
  {
    name: "Verify",
    body: "Build a failing signal, then try to disprove the fix.",
    skills: ["diagnosing-bugs", "doubt-driven-development"],
  },
  {
    name: "Review",
    body: "Review against standards and the spec, then simplify and harden.",
    skills: ["code-review", "security-and-hardening"],
  },
  {
    name: "Ship",
    body: "Write the change plainly, keep the evidence, file the PR, and watch CI.",
    skills: ["unslop", "show-me-your-work", "file-pr", "babysit-pr"],
  },
];

export function WorkflowView() {
  return (
    <div>
      <header className="border-b border-[var(--line)] pb-7 pt-8">
        <div className="mono text-[var(--muted)]">A loop, not a framework</div>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Workflow</h1>
        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--muted)]">
          A lightweight engineering loop that routes work through the installed skills. It is
          maintained by an AI agent, not a human, and it works the same in Claude Code, Codex,
          DeepSeek Harness, and OpenCode.
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] py-4">
        <span className="text-[0.82rem] text-[var(--muted)]">
          Install the workflow pack, including every skill below.
        </span>
        <InstallCommand command="./bin/agent-skills install --profile workflow --global" className="w-full sm:w-auto" />
      </div>

      <div className="grid gap-x-10 md:grid-cols-2">
        {PHASES.map((phase, index) => (
          <section key={phase.name} className="border-b border-[var(--line)] py-6">
            <div className="flex items-baseline gap-3">
              <span className="mono text-[0.65rem] text-[var(--muted)]">{String(index + 1).padStart(2, "0")}</span>
              <h2 className="text-[1rem] font-semibold">{phase.name}</h2>
            </div>
            <p className="mt-1.5 text-[0.84rem] leading-relaxed text-[var(--muted)]">{phase.body}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {phase.skills.map((id) => {
                const skill = skillById.get(id);
                if (!skill) return null;
                return (
                  <Link key={id} to={`/skill/${id}`} className="tag hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                    {skill.name}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section className="grid gap-6 border-b border-[var(--line)] py-7 md:grid-cols-2">
        <div>
          <h2 className="text-[1rem] font-semibold">Run it in an agent</h2>
          <p className="mt-2 text-[0.84rem] leading-relaxed text-[var(--muted)]">
            The workflow is also a local skill in this repository. Load it by name, or paste the
            prompt below. It tells the agent which skill to use at each phase and when to stop.
          </p>
          <Link to="/skill/grilling" className="mt-3 inline-flex items-center gap-1 text-[0.8rem] text-[var(--cobalt)] hover:underline">
            Start with Grilling <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="surface p-4">
          <div className="mono text-[var(--muted)]">Prompt</div>
          <pre className="mono-lc mt-2 whitespace-pre-wrap text-[0.74rem] leading-relaxed text-[var(--ink-2)]">
{`Use the agent-skills workflow for this task.
Read .agents/skills/agent-skills-workflow/SKILL.md and follow it.
Do not skip a phase without saying why.`}
          </pre>
        </div>
      </section>

      <p className="py-6 text-[0.8rem] text-[var(--muted)]">
        Full loop and guardrails: <a href="https://github.com/rak1337/agent-skills/blob/main/docs/workflow.md" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">docs/workflow.md</a>.
        The weekly maintenance loop is on the <Link to="/updates" className="text-[var(--cobalt)] hover:underline">Updates</Link> page.
      </p>
    </div>
  );
}
