import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, RefreshCw, ShieldCheck } from "lucide-react";
import { ACCENT, catalog, categories, isDefault, skills } from "../lib/catalog";
import { SectionHeading } from "../components/Section";
import { CategoryTile } from "../components/SkillCard";
import { CopyButton } from "../components/CopyButton";

function Stack() {
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
        <span className="mono text-[9px] text-[color:var(--muted)]">The stack</span>
        <span className="mono text-[9px] text-[color:var(--muted)]">08 chapters</span>
      </div>
      <div className="px-2 py-1">
        {categories.map((category) => {
          const count = catalog.stats.categoryCounts[category.id] ?? 0;
          const top = skills.filter((skill) => skill.category === category.id).slice(0, 2);
          return (
            <Link
              key={category.id}
              to={`/library?category=${category.id}`}
              className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)]"
            >
              <span className="mono w-5 text-[8px] text-[color:var(--muted)]">{category.number}</span>
              <span
                className="h-6 w-[3px] shrink-0 rounded-full"
                style={{ background: ACCENT[category.id] }}
              />
              <span className="min-w-0">
                <span className="block text-[0.88rem] font-medium leading-none">{category.name}</span>
                <span className="mt-1 block truncate text-[0.68rem] text-[color:var(--muted)]">
                  {top.map((skill) => skill.name).join(" · ")}
                </span>
              </span>
              <span className="mono ml-auto text-[9px] text-[color:var(--muted)]">
                {String(count).padStart(2, "0")}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[color:var(--muted)] transition-transform group-hover:translate-x-0.5" />
            </Link>
          );
        })}
      </div>
      <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-3">
        <span className="text-[0.7rem] text-[color:var(--muted)]">Progressive disclosure, by design.</span>
        <ShieldCheck className="h-3.5 w-3.5" style={{ color: "var(--moss)" }} />
      </div>
    </div>
  );
}

function DefaultLoadout() {
  const defaults = skills.filter(isDefault);
  const command = "pnpm loadout install --global";
  return (
    <section className="overflow-hidden rounded-2xl bg-[var(--panel)] text-[color:var(--panel-ink)]">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:p-10">
        <div>
          <div className="mono text-[9px] opacity-55">Default profile · {defaults.length} skills</div>
          <h2 className="display mt-3 text-4xl sm:text-5xl">The Daily Driver.</h2>
          <p className="mt-4 max-w-md text-[0.92rem] leading-relaxed opacity-70">
            The always-on set. Align, set a quality bar, build with tests, debug, review, write
            clearly, keep evidence, design well, draw the system, and find what is missing.
          </p>
          <div className="mt-6 flex items-stretch gap-2">
            <code className="mono-lc flex min-w-0 flex-1 items-center overflow-x-auto rounded-lg border border-white/20 bg-white/10 px-3 py-2.5 text-[0.72rem] text-white">
              {command}
            </code>
            <CopyButton
              value={command}
              variant="ink"
              label="Copy"
              className="border border-white/15 bg-white/10 text-white hover:bg-[var(--saffron)] hover:text-[color:var(--ink)]"
              id="default-install"
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/loadouts?profile=default"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--panel-ink)] px-4 py-2.5 text-[0.82rem] font-semibold text-[color:var(--panel)] transition-colors hover:bg-[var(--saffron)]"
            >
              Open the loadout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/library?default=1"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-4 py-2.5 text-[0.82rem] font-medium text-white/90 transition-colors hover:border-white/60"
            >
              Inspect all twelve
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {defaults.map((skill, index) => (
            <Link
              key={skill.id}
              to={`/skill/${skill.id}`}
              className="group flex items-start gap-3 border-t border-white/12 py-3 transition-colors hover:bg-white/[0.04]"
            >
              <span className="mono w-5 shrink-0 pt-0.5 text-[9px] text-[color:var(--saffron)]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[0.86rem] font-medium group-hover:text-[color:var(--saffron)]">
                  {skill.name}
                </span>
                <span className="mt-0.5 block truncate text-[0.68rem] opacity-50">
                  {skill.category}
                </span>
              </span>
              <ArrowUpRight className="ml-auto mt-1 h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-70" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function RefreshTeaser() {
  const steps = ["Detect", "Diff", "Audit", "Decide", "Rebuild"];
  return (
    <section className="grid gap-0 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] lg:grid-cols-[0.95fr_1.05fr]">
      <div className="border-b border-[var(--line)] p-6 sm:p-8 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-[color:var(--cobalt)]" />
          <span className="mono text-[9px] text-[color:var(--muted)]">Maintenance</span>
        </div>
        <h2 className="display mt-4 text-3xl sm:text-4xl">The library is alive.</h2>
        <p className="mt-3 max-w-md text-[0.9rem] leading-relaxed text-[color:var(--muted)]">
          Upstream changes are checked against pinned commits. Diffs are read, new material is
          audited, and a human or agent makes the call. No silent auto-updates.
        </p>
        <Link
          to="/refresh"
          className="mt-5 inline-flex items-center gap-1.5 border-b border-[var(--line-strong)] pb-1 text-[0.82rem] font-medium hover:border-[var(--ink)]"
        >
          Read the refresh playbook <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <span className="mono text-[9px] text-[color:var(--muted)]">Pipeline</span>
          <span className="mono text-[9px] text-[color:var(--moss)]">manual</span>
        </div>
        <div className="mt-5 space-y-0">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center gap-3 border-t border-[var(--line)] py-3">
              <span className="mono w-5 text-[9px] text-[color:var(--muted)]">{String(index + 1).padStart(2, "0")}</span>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: index === steps.length - 1 ? "var(--moss)" : "var(--cobalt)" }} />
              <span className="text-[0.88rem] font-medium">{step}</span>
              {index === steps.length - 1 && (
                <span className="ml-auto inline-flex items-center gap-1 text-[0.7rem] text-[color:var(--moss)]">
                  <Check className="h-3 w-3" /> gated
                </span>
              )}
            </div>
          ))}
        </div>
        <p className="mt-4 text-[0.72rem] leading-relaxed text-[color:var(--muted)]">
          Last check: {new Date(catalog.generatedAt).toLocaleDateString("en", { day: "2-digit", month: "short", year: "numeric" })}.
          {" "}Next check: on request.
        </p>
      </div>
    </section>
  );
}

export function AtlasView() {
  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--card)]">
        <div className="dotgrid absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative grid gap-10 p-5 sm:p-8 lg:grid-cols-[1.12fr_0.88fr] lg:p-10">
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--cobalt)]" />
                <span className="mono text-[9px] text-[color:var(--muted)]">
                  Curated, versioned, local first
                </span>
              </div>
              <h1 className="display mt-5 max-w-3xl text-[clamp(3rem,5.6vw,5.4rem)]">
                Stop prompting
                <br />
                <span className="text-[color:var(--cobalt)]">from scratch.</span>
              </h1>
              <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-[color:var(--muted)]">
                A working library of {catalog.stats.total} agent skills for Claude Code, Codex,
                Cursor, OpenCode, and DeepSeek. Install the daily driver in one command, or compose
                a loadout for the work in front of you.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/loadouts?profile=default"
                  className="btn btn-primary cut"
                >
                  Install the daily driver <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/library" className="btn btn-ghost">
                  Browse the index
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] text-[color:var(--muted)]">
                <span className="mono text-[8px] text-[color:var(--moss)]">Symlinked</span>
                <span>One pull updates every project.</span>
                <span className="mono text-[8px]">·</span>
                <span>No global prompt soup.</span>
              </div>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--line)] pt-5 sm:grid-cols-4">
              {[
                ["Skills", String(catalog.stats.total)],
                ["Sources", String(catalog.stats.sourceCount)],
                ["In the default", String(catalog.stats.defaultCount)],
                ["High-risk scans", String(catalog.stats.safety.high)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="mono text-[8px] text-[color:var(--muted)]">{label}</dt>
                  <dd className="display mt-1 text-2xl">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Stack />
        </div>
      </section>

      <DefaultLoadout />

      <section>
        <SectionHeading
          kicker="The index"
          title="Eight chapters, one library."
          description="Not a dump of every SKILL.md on GitHub. A small set of skills that earn their context, organized by the job they do."
          action={{ label: "Open the index", to: "/library" }}
        />
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <div key={category.id} className={index < 2 || index >= 6 ? "lg:col-span-2" : ""}>
              <CategoryTile category={category} />
            </div>
          ))}
        </div>
      </section>

      <RefreshTeaser />

      <section className="grid gap-6 border-t border-[var(--line)] pt-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <div className="mono text-[9px] text-[color:var(--muted)]">The bar</div>
          <p className="display mt-4 max-w-lg text-4xl sm:text-5xl">
            No skill gets in because it is popular.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              title: "It changes output",
              body: "A skill earns a slot when it produces a measurably different decision, not a nicer prompt.",
            },
            {
              title: "It names its limits",
              body: "Every entry has a not-for line. A skill that claims everything is a skill for nothing.",
            },
            {
              title: "It can leave",
              body: "Deprecation is first-class. When a model catches up, the skill goes to the archive with a reason.",
            },
          ].map((item) => (
            <div key={item.title} className="border-t border-[var(--line-strong)] pt-4">
              <h3 className="text-[0.95rem] font-semibold">{item.title}</h3>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
