import { Link } from "react-router-dom";
import { ArrowUpRight, Check, CircleDashed, FileCheck2, Layers3, Shield, Timer } from "lucide-react";
import { catalog, TIER_LABEL } from "../lib/catalog";

const RUBRIC = [
  {
    criterion: "Specificity",
    weight: 25,
    pass: "Names the decision, the order, and the failure mode. A reader can act without guessing.",
    fail: "Generic advice that could appear in any prompt, for any project.",
  },
  {
    criterion: "Trigger quality",
    weight: 20,
    pass: "The description says when to use it and when not to. It does not collide with a stronger skill.",
    fail: "A vague description that fires on everything or never fires at all.",
  },
  {
    criterion: "Evidence",
    weight: 20,
    pass: "Requires a test, a measurement, a repro, a citation, or a reviewable artifact.",
    fail: "Asks the model to be careful, thorough, or professional.",
  },
  {
    criterion: "Maintenance",
    weight: 15,
    pass: "A real maintainer, public history, a license, and a change in the last six months.",
    fail: "Anonymous, abandoned, unlicensed, or a fork with no reason to exist.",
  },
  {
    criterion: "Safety",
    weight: 10,
    pass: "Readable scripts, no credential exfiltration, no remote pipe-to-shell, no surprise writes.",
    fail: "Obfuscated payloads, broad filesystem access, or network calls without a clear purpose.",
  },
  {
    criterion: "Cost",
    weight: 10,
    pass: "The instruction is proportional to the job. It loads more detail only when needed.",
    fail: "Ten thousand tokens of general theory for a five-minute task.",
  },
];

const LIFECYCLE = [
  {
    state: "Active",
    color: "var(--moss)",
    body: "Clears the rubric, has a current pin, and is safe to install. The default profile is a subset of active skills.",
  },
  {
    state: "Watch",
    color: "var(--saffron)",
    body: "Still useful, but one signal is weak: stale docs, an open correctness issue, a newer alternative, or a safety finding that needs a human read.",
  },
  {
    state: "Deprecated",
    color: "var(--vermillion)",
    body: "Do not install by default. A replacement or a reason is mandatory. Existing installs keep working until removed.",
  },
  {
    state: "Archived",
    color: "var(--muted)",
    body: "Kept for the record. No install path. The page explains why it left and what replaced it.",
  },
];

const COMPARISON = [
  {
    name: "Superpowers",
    role: "A complete methodology",
    take: "Excellent when you want one opinionated system with auto-triggering. We borrow the evidence and verification posture, but do not install the whole framework by default.",
    href: "https://github.com/obra/superpowers",
  },
  {
    name: "pstack",
    role: "Rigorous, multi-model engineering",
    take: "The strongest writing and decision-trail skills in the ecosystem. We use the standalone pieces: unslop, show-me-your-work, and reflect.",
    href: "https://github.com/backnotprop/pstack",
  },
  {
    name: "Matt Pocock",
    role: "Small, composable discipline",
    take: "The planning, TDD, debugging, review, and agent-writing spine. Chosen for trigger quality and a low token cost.",
    href: "https://github.com/mattpocock/skills",
  },
  {
    name: "Addy Osmani",
    role: "Production lifecycle",
    take: "The quality-bar, spec, API, security, performance, and documentation layer. Chosen for anti-rationalization and verification gates.",
    href: "https://github.com/addyosmani/agent-skills",
  },
  {
    name: "Emil Kowalski",
    role: "Design engineering",
    take: "The taste layer. Motion, mobile feel, and the invisible details an agent will not invent on its own.",
    href: "https://github.com/emilkowalski/skills",
  },
  {
    name: "Theo's tstack",
    role: "PR operations",
    take: "The ship layer. Problem-first PRs, CI babysitting, and multi-model council review without a whole new workflow.",
    href: "https://github.com/t3dotgg/tstack",
  },
  {
    name: "H190K / OpenCode",
    role: "Cross-agent orchestration",
    take: "The OpenCode-first layer. Background workers, parallel dispatch, and Trace MCP, written as portable markdown rather than a framework.",
    href: "https://github.com/H190K/agent-skills-hub",
  },
];

export function MethodView() {
  return (
    <div className="space-y-14">
      <header className="max-w-3xl">
        <div className="mono text-[9px] text-[color:var(--muted)]">Method · curation, lifecycle, install</div>
        <h1 className="display mt-3 text-5xl sm:text-6xl">A small library with a high bar.</h1>
        <p className="mt-4 text-[1rem] leading-relaxed text-[color:var(--muted)]">
          The skill ecosystem is large, noisy, and increasingly automated. This library is a
          deliberate edit: one primary skill per job, explicit overlap decisions, and a lifecycle
          that lets a skill leave when it stops earning its context.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: FileCheck2, title: "Specific", body: "A decision, an order, a failure mode. Not a vibe." },
          { icon: Shield, title: "Auditable", body: "Source, commit, license, and a static scan on every entry." },
          { icon: Timer, title: "Maintained", body: "Pinned upstreams and a manual refresh loop." },
          { icon: Layers3, title: "Composable", body: "Profiles, dependencies, and no framework lock-in." },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="surface p-5">
            <Icon className="h-5 w-5 text-[color:var(--cobalt)]" />
            <h2 className="display mt-3 text-xl">{title}</h2>
            <p className="mt-1.5 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">{body}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mono text-[9px] text-[color:var(--muted)]">The rubric</div>
            <h2 className="display mt-2 text-3xl">What it takes to get in.</h2>
          </div>
          <span className="mono text-[9px] text-[color:var(--muted)]">100 points · re-scored on every refresh</span>
        </div>
        <div className="mt-5 overflow-hidden rounded-xl border border-[var(--line)]">
          <div className="hidden grid-cols-[0.8fr_0.4fr_1.3fr_1.3fr] gap-3 border-b border-[var(--line)] bg-[var(--paper-2)] px-4 py-2 md:grid">
            {["Criterion", "Weight", "Passes", "Fails"].map((label) => (
              <span key={label} className="mono text-[8px] text-[color:var(--muted)]">{label}</span>
            ))}
          </div>
          {RUBRIC.map((row) => (
            <div key={row.criterion} className="grid gap-1 border-b border-[var(--line)] px-4 py-3 last:border-0 md:grid-cols-[0.8fr_0.4fr_1.3fr_1.3fr] md:gap-3">
              <span className="text-[0.86rem] font-semibold">{row.criterion}</span>
              <span className="mono text-[0.75rem] text-[color:var(--cobalt)]">{row.weight}</span>
              <span className="text-[0.78rem] leading-relaxed text-[color:var(--ink-2)]">{row.pass}</span>
              <span className="text-[0.78rem] leading-relaxed text-[color:var(--muted)]">{row.fail}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[0.76rem] text-[color:var(--muted)]">
          Tiers: <span className="text-[color:var(--ink)]">{TIER_LABEL.core}</span> 85+,{" "}
          <span className="text-[color:var(--ink)]">{TIER_LABEL.recommended}</span> 70+,{" "}
          <span className="text-[color:var(--ink)]">{TIER_LABEL.specialist}</span> 55+. Below 55 it goes to watch, not the default.
        </p>
      </section>

      <section>
        <div className="mono text-[9px] text-[color:var(--muted)]">Lifecycle</div>
        <h2 className="display mt-2 text-3xl">Skills are allowed to leave.</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {LIFECYCLE.map((item, index) => (
            <div key={item.state} className="relative rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between">
                <span className="mono text-[8px]" style={{ color: item.color }}>
                  {item.state}
                </span>
                <CircleDashed className="h-3.5 w-3.5" style={{ color: item.color }} />
              </div>
              <p className="mt-3 text-[0.8rem] leading-relaxed text-[color:var(--muted)]">{item.body}</p>
              {index < LIFECYCLE.length - 1 && (
                <span className="absolute -right-2 top-1/2 hidden h-px w-2 bg-[var(--line-strong)] md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mono text-[9px] text-[color:var(--muted)]">Composition</div>
        <h2 className="display mt-2 text-3xl">Why this is not one framework.</h2>
        <p className="mt-2 max-w-2xl text-[0.9rem] leading-relaxed text-[color:var(--muted)]">
          Each source is excellent at one layer. Installing all of them together creates duplicate
          triggers and conflicting process. This library picks a primary per job and documents the
          trade.
        </p>
        <div className="mt-5 grid gap-2 md:grid-cols-2">
          {COMPARISON.map((item) => (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="group rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--line-strong)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[0.9rem] font-semibold group-hover:text-[color:var(--cobalt)]">{item.name}</span>
                <span className="mono text-[8px] text-[color:var(--muted)]">{item.role}</span>
              </div>
              <p className="mt-2 text-[0.8rem] leading-relaxed text-[color:var(--muted)]">{item.take}</p>
            </a>
          ))}
        </div>
      </section>

      <section id="install" className="scroll-mt-24">
        <div className="mono text-[9px] text-[color:var(--muted)]">Install paths</div>
        <h2 className="display mt-2 text-3xl">Where the files actually go.</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Claude Code", "~/.claude/skills", ".claude/skills"],
            ["Codex", "~/.agents/skills", ".agents/skills"],
            ["Cursor", "~/.cursor/skills", ".agents/skills"],
            ["OpenCode", "~/.config/opencode/skills", ".agents/skills"],
            ["DeepSeek", "~/.dsh/skills", ".dsh/skills"],
            ["Universal", "~/.config/agents/skills", ".agents/skills"],
          ].map(([agent, global, project]) => (
            <div key={agent} className="surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-[0.86rem] font-semibold">{agent}</span>
                <Check className="h-3.5 w-3.5" style={{ color: "var(--moss)" }} />
              </div>
              <div className="mt-2 space-y-1">
                <div className="mono-lc text-[0.7rem] text-[color:var(--muted)]">global: {global}</div>
                <div className="mono-lc text-[0.7rem] text-[color:var(--muted)]">project: {project}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4 text-[0.8rem] leading-relaxed text-[color:var(--muted)]">
          <span className="mono mr-2 text-[8px]">How</span>
          Symlinks by default, so one <span className="mono-lc">git pull</span> updates every install.
          A manifest at <span className="mono-lc">~/.loadout/manifest.json</span> tracks what this
          tool owns. Existing skills are never overwritten unless they are managed.
        </div>
      </section>

      <section id="refresh" className="scroll-mt-24">
        <div className="mono text-[9px] text-[color:var(--muted)]">Refresh policy</div>
        <h2 className="display mt-2 text-3xl">Manual, with receipts.</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="surface p-5">
            <h3 className="text-[0.92rem] font-semibold">The bot may</h3>
            <ul className="mt-3 space-y-2 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">
              {[
                "Compare pinned commits and download upstream snapshots.",
                "Diff files and run the static safety scan.",
                "Open a report and propose keep, update, watch, or deprecate.",
                "Apply a reviewed update and regenerate the catalog.",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--moss)" }} /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="surface p-5">
            <h3 className="text-[0.92rem] font-semibold">The bot may not</h3>
            <ul className="mt-3 space-y-2 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">
              {[
                "Auto-merge an upstream change because the commit is newer.",
                "Execute a skill's scripts during review.",
                "Install a skill without a source, license, and scan.",
                "Keep a dead skill because removing it feels disruptive.",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1 h-3 w-3 shrink-0 text-center leading-none" style={{ color: "var(--vermillion)" }}>×</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/refresh" className="btn btn-primary">
            Open the refresh console
          </Link>
          <a href="https://agentskills.io/specification" target="_blank" rel="noreferrer" className="btn btn-ghost">
            Agent Skills specification <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <section>
        <div className="mono text-[9px] text-[color:var(--muted)]">Credits</div>
        <h2 className="display mt-2 text-3xl">Standing on good work.</h2>
        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.sources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start justify-between gap-3 rounded-lg border border-[var(--line)] px-3 py-2.5 hover:border-[var(--line-strong)]"
            >
              <span className="min-w-0">
                <span className="block truncate text-[0.82rem] font-medium group-hover:text-[color:var(--cobalt)]">{source.repo}</span>
                <span className="block truncate text-[0.68rem] text-[color:var(--muted)]">
                  {source.license} · {source.author}
                </span>
              </span>
              <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--muted)]" />
            </a>
          ))}
        </div>
        <p className="mt-4 max-w-3xl text-[0.76rem] leading-relaxed text-[color:var(--muted)]">
          Each vendored skill keeps its upstream license. Loadout's own code and metadata are
          MIT. If you maintain one of these skills and want it removed or corrected, open an issue in
          this repository.
        </p>
      </section>
    </div>
  );
}
