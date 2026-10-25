import latestReportJson from "../../../reports/latest.json";
import type { RefreshReport } from "@/lib/refresh";
import { catalog, formatDate } from "../lib/catalog";
import { InstallCommand } from "../components/InstallCommand";

const report = latestReportJson as unknown as RefreshReport;

export function UpdatesView() {
  return (
    <div>
      <header className="border-b border-[var(--line)] pb-7 pt-8">
        <div className="mono text-[var(--muted)]">Weekly maintenance</div>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Updates</h1>
        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--muted)]">
          Upstream sources are checked against pinned commits, diffed, scanned, and reported. Applying
          a change is a reviewed decision. The check itself is automated.
        </p>
      </header>

      <section className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--line)] py-4 text-[0.82rem]">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: report.summary.errors ? "var(--vermillion)" : "var(--moss)" }} />
          <span>{report.summary.errors ? "Needs attention" : "All sources current"}</span>
        </span>
        <span className="text-[var(--muted)]">
          {report.summary.checked} checked · {report.summary.behind} behind · {report.summary.errors} errors
        </span>
        <span className="text-[var(--muted)]">Last check {formatDate(report.generatedAt)}</span>
      </section>

      <section className="py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[1rem] font-semibold">Run the weekly loop</h2>
          <span className="text-[0.72rem] text-[var(--muted)]">Never auto-applies, never pushes</span>
        </div>
        <div className="mt-3 space-y-2">
          <InstallCommand command="./scripts/weekly.sh" />
          <InstallCommand command="./bin/agent-skills refresh --check" />
          <InstallCommand command="./bin/agent-skills refresh --apply" />
        </div>
        <p className="mt-3 max-w-2xl text-[0.8rem] leading-relaxed text-[var(--muted)]">
          Paste the prompt in <a href="https://github.com/rak1337/agent-skills/blob/main/docs/weekly.md" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">docs/weekly.md</a>{" "}
          into Codex, Claude Code, DeepSeek, or OpenCode. It is the same job in every harness.
        </p>
      </section>

      <section className="border-t border-[var(--line)]">
        <div className="flex items-baseline justify-between py-4">
          <h2 className="text-[1rem] font-semibold">Sources</h2>
          <span className="text-[0.72rem] text-[var(--muted)]">{catalog.stats.sourceCount} remotes</span>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-[var(--line)] py-2 text-[0.68rem] text-[var(--muted)] sm:grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr]">
          <span>Source</span>
          <span className="hidden sm:block">Commit</span>
          <span className="hidden sm:block">License</span>
          <span>State</span>
        </div>
        {catalog.sources.map((source) => {
          const check = report.sources.find((entry) => entry.id === source.id);
          const state = check?.status ?? "pinned";
          const color =
            state === "behind"
              ? "var(--saffron)"
              : state === "error"
                ? "var(--vermillion)"
                : "var(--moss)";
          return (
            <a
              key={source.id}
              href={`${source.url}/tree/${source.commit}`}
              target="_blank"
              rel="noreferrer"
              className="grid grid-cols-[1fr_auto] gap-3 border-b border-[var(--line)] py-3 text-[0.8rem] hover:bg-[color-mix(in_srgb,var(--ink)_2.5%,transparent)] sm:grid-cols-[1.6fr_0.6fr_0.6fr_0.5fr] sm:items-center"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{source.repo}</span>
                <span className="block truncate text-[0.68rem] text-[var(--muted)]">{source.author}</span>
              </span>
              <span className="mono-lc hidden text-[0.7rem] text-[var(--muted)] sm:block">{source.commit}</span>
              <span className="hidden text-[0.7rem] text-[var(--muted)] sm:block">{source.license}</span>
              <span className="inline-flex items-center gap-1.5 text-[0.7rem]" style={{ color }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                {state}
              </span>
            </a>
          );
        })}
      </section>

      <section className="grid gap-5 border-b border-[var(--line)] py-6 text-[0.82rem] leading-relaxed sm:grid-cols-3">
        <div>
          <h3 className="font-medium">Check</h3>
          <p className="mt-1 text-[var(--muted)]">Compare each pin with upstream and diff every selected folder.</p>
        </div>
        <div>
          <h3 className="font-medium">Review</h3>
          <p className="mt-1 text-[var(--muted)]">Read the changed SKILL.md and scripts. Apply the rubric.</p>
        </div>
        <div>
          <h3 className="font-medium">Apply</h3>
          <p className="mt-1 text-[var(--muted)]">Copy reviewed files, update the pin, rebuild, test, commit.</p>
        </div>
      </section>
    </div>
  );
}
