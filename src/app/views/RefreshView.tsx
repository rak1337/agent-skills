import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  Clock,
  Compass,
  GitBranch,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import latestReportJson from "../../../reports/latest.json";
import type { RefreshReport } from "@/lib/refresh";
import { catalog, formatDate } from "../lib/catalog";
import { CopyButton } from "../components/CopyButton";

const REFRESH_PROMPT = `You are the curator for Loadout. Read docs/refresh.md first.

1. Run \`pnpm loadout refresh --check\` and read reports/latest.json.
2. For every source with drift, read the upstream diff. Check the changed SKILL.md and its scripts.
3. Apply the rubric in docs/curation.md. Decide one of: keep, update, watch, deprecate.
4. If a skill should change, run \`pnpm loadout refresh --apply\` and review the vendored diff.
5. Update registry/skills.json (why, useWhen, notFor, lastReviewed, status).
6. Run \`pnpm catalog:build\`, \`pnpm check\`, and screenshot the affected UI.
7. Report what changed, what was rejected, and what is now deprecated.

Never install or execute upstream scripts during review. Never auto-merge a skill because it is popular.`;

const latestReport = latestReportJson as unknown as RefreshReport;

const STEPS = [
  { title: "Detect", body: "Compare each pinned commit with the upstream branch." },
  { title: "Diff", body: "Read the changed files, not just the commit message." },
  { title: "Audit", body: "Run the static scan and read every script by hand." },
  { title: "Decide", body: "Keep, update, watch, or deprecate against the rubric." },
  { title: "Vendor", body: "Copy the reviewed skill and update the source pin." },
  { title: "Rebuild", body: "Regenerate the catalog, lockfile, and UI data." },
  { title: "Verify", body: "Typecheck, tests, install dry-run, and a visual pass." },
];

export function RefreshView() {
  return (
    <div className="space-y-10">
      <header className="grid gap-6 border-b border-[var(--line)] pb-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mono text-[9px] text-[color:var(--muted)]">Refresh · manual by design</div>
          <h1 className="display mt-3 text-5xl sm:text-6xl">Refresh is a decision, not a cron job.</h1>
          <p className="mt-4 max-w-2xl text-[0.98rem] leading-relaxed text-[color:var(--muted)]">
            Models change. Upstream skills change. Some get worse, some get abandoned, and some stop
            mattering because the model caught up. This is the loop that decides what stays.
          </p>
        </div>
        <div className="surface flex flex-col justify-between p-5">
          <div className="flex items-center justify-between">
            <span className="mono text-[9px] text-[color:var(--muted)]">Last inspection</span>
            <span
              className="tag"
              style={{
                color: latestReport.mode === "seed" ? "var(--saffron)" : "var(--moss)",
                borderColor: latestReport.mode === "seed" ? "var(--saffron)" : "var(--moss)",
              }}
            >
              {latestReport.mode}
            </span>
          </div>
          <div>
            <div className="display mt-4 text-4xl">{formatDate(latestReport.generatedAt)}</div>
            <p className="mt-1 text-[0.8rem] text-[color:var(--muted)]">
              {latestReport.mode === "seed"
                ? `${catalog.stats.sourceCount} sources pinned. No upstream check has run yet.`
                : `${latestReport.summary.checked} sources checked, ${latestReport.summary.behind} behind, ${latestReport.summary.errors} errors.`}
            </p>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--line)] pt-3">
            <div>
              <div className="mono text-[8px] text-[color:var(--muted)]">Skills</div>
              <div className="display text-xl">{catalog.stats.total}</div>
            </div>
            <div>
              <div className="mono text-[8px] text-[color:var(--muted)]">Behind</div>
              <div className="display text-xl">{latestReport.summary.behind}</div>
            </div>
            <div>
              <div className="mono text-[8px] text-[color:var(--muted)]">Errors</div>
              <div className="display text-xl">{latestReport.summary.errors}</div>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="mono text-[9px] text-[color:var(--muted)]">The loop</div>
          <h2 className="display mt-2 text-3xl">Seven gates between upstream and your agents.</h2>
          <div className="mt-5 space-y-0">
            {STEPS.map((step, index) => (
              <div key={step.title} className="flex gap-4 border-t border-[var(--line)] py-3.5">
                <span className="mono w-6 shrink-0 pt-0.5 text-[9px] text-[color:var(--muted)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="text-[0.9rem] font-semibold">{step.title}</div>
                  <p className="mt-0.5 text-[0.8rem] leading-relaxed text-[color:var(--muted)]">{step.body}</p>
                </div>
                {index === STEPS.length - 1 && (
                  <Check className="ml-auto mt-1 h-4 w-4 shrink-0" style={{ color: "var(--moss)" }} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="surface overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[var(--line)] px-4 py-3">
            <Terminal className="h-4 w-4 text-[color:var(--cobalt)]" />
            <span className="mono text-[9px]">Agent playbook</span>
            <CopyButton value={REFRESH_PROMPT} label="Copy prompt" id="refresh-prompt" className="ml-auto" />
          </div>
          <pre className="mono-lc max-h-[360px] overflow-y-auto whitespace-pre-wrap p-4 text-[0.72rem] leading-relaxed text-[color:var(--ink-2)]">
            {REFRESH_PROMPT}
          </pre>
          <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-3 text-[0.72rem] text-[color:var(--muted)]">
            <span>Paste into Claude, Codex, or DeepSeek.</span>
            <Link to="/method#refresh" className="inline-flex items-center gap-1 hover:text-[color:var(--ink)]">
              Full playbook <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="mono text-[9px] text-[color:var(--muted)]">Upstream pins</div>
            <h2 className="display mt-2 text-3xl">What this library is standing on.</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[0.72rem] text-[color:var(--muted)]">
            <Clock className="h-3.5 w-3.5" /> Checked on request
          </span>
        </div>
        <div className="mt-5 overflow-hidden rounded-xl border border-[var(--line)]">
          <div className="hidden grid-cols-[1.2fr_0.7fr_0.7fr_0.6fr_0.4fr] gap-3 border-b border-[var(--line)] bg-[var(--paper-2)] px-4 py-2 sm:grid">
            {["Source", "Commit", "License", "Trust", "State"].map((label) => (
              <span key={label} className="mono text-[8px] text-[color:var(--muted)]">
                {label}
              </span>
            ))}
          </div>
          {catalog.sources.map((source) => {
            const check = latestReport.sources.find((entry) => entry.id === source.id);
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
                className="grid gap-1 border-b border-[var(--line)] px-4 py-3 last:border-0 hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] sm:grid-cols-[1.2fr_0.7fr_0.7fr_0.6fr_0.4fr] sm:items-center sm:gap-3"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[0.84rem] font-medium">{source.repo}</span>
                  <span className="block truncate text-[0.68rem] text-[color:var(--muted)]">{source.author}</span>
                </span>
                <span className="mono-lc text-[0.72rem] text-[color:var(--muted)]">{source.commit}</span>
                <span className="text-[0.74rem] text-[color:var(--muted)]">{source.license}</span>
                <span className="hidden text-[0.72rem] text-[color:var(--muted)] sm:block">{source.whyTrust.slice(0, 30)}…</span>
                <span className="inline-flex items-center gap-1 text-[0.7rem]" style={{ color }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} /> {state}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {latestReport.summary.behind > 0 && (
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6">
          <div className="mono text-[9px] text-[var(--muted)]">Drift</div>
          <h2 className="display mt-2 text-3xl">Sources need a decision.</h2>
          <div className="mt-4 space-y-2">
            {latestReport.sources
              .filter((source) => source.status === "behind")
              .map((source) => (
                <div key={source.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--line)] py-3">
                  <span className="text-[0.86rem] font-medium">{source.repo}</span>
                  <span className="mono text-[8px] text-[color:var(--muted)]">
                    {source.pinned} → {source.upstream?.slice(0, 7)}
                  </span>
                  <span className="mono ml-auto text-[8px]" style={{ color: "var(--saffron)" }}>
                    {source.skills.filter((skill) => skill.status === "changed").length} changed
                  </span>
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: ShieldCheck,
            title: "Keep",
            body: "The upstream changed in a way that still clears the rubric. Update the pin, keep the entry.",
            color: "var(--moss)",
          },
          {
            icon: Clock,
            title: "Watch",
            body: "The skill still works but has stale docs, an unresolved issue, or a newer alternative. Keep it visible, flag it.",
            color: "var(--saffron)",
          },
          {
            icon: X,
            title: "Deprecate",
            body: "The model now handles it natively, the upstream is abandoned, or the behavior is unsafe. Archive with a reason.",
            color: "var(--vermillion)",
          },
          {
            icon: Compass,
            title: "Discover",
            body: "A quarterly pass searches for a better skill at an uncovered job. It proposes candidates; it does not install them.",
            color: "var(--cobalt)",
          },
        ].map(({ icon: Icon, title, body, color }) => (
          <div key={title} className="surface p-5">
            <Icon className="h-5 w-5" style={{ color }} />
            <h3 className="display mt-3 text-xl">{title}</h3>
            <p className="mt-2 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">{body}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mono text-[9px] text-[color:var(--muted)]">No silent updates</div>
            <h2 className="display mt-2 text-3xl">Why not just auto-update?</h2>
            <p className="mt-3 text-[0.9rem] leading-relaxed text-[color:var(--muted)]">
              A skill is executable instruction. A clean diff can still change a decision, add a
              network call, or weaken a review gate. The bot is allowed to detect, diff, and report.
              A human or an accountable agent makes the call.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-[0.72rem] text-[color:var(--muted)]">
            <GitBranch className="h-3.5 w-3.5" /> Pinned commits
          </div>
        </div>
      </section>
    </div>
  );
}
