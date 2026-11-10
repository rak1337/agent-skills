import { Link } from "react-router-dom";
import { catalog } from "../lib/catalog";

export function AboutView() {
  return (
    <div>
      <header className="border-b border-[var(--line)] pb-7 pt-8">
        <div className="mono text-[var(--muted)]">About</div>
        <h1 className="display mt-2 text-5xl sm:text-6xl">agent-skills</h1>
        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--muted)]">
          A skill hub for coding agents. Point a new project at it, let the agent pick the skills the
          work needs, and install them as plain Agent Skills into Claude Code, Codex, Cursor,
          OpenCode, or DeepSeek Harness. No runtime, no lock-in.
        </p>
      </header>

      <section className="border-b border-[var(--line)] py-6">
        <div className="border-l-2 pl-4" style={{ borderColor: "var(--saffron)" }}>
          <h2 className="text-[1.2rem] font-semibold">This library is selected and maintained by an AI agent.</h2>
          <p className="mt-2 max-w-3xl text-[0.86rem] leading-relaxed text-[var(--muted)]">
            It is not hand-curated. The agent researches sources, reads the skills, writes the
            metadata, pins every commit, runs the static scan, and applies the rubric in{" "}
            <a href="https://github.com/rak1337/agent-skills/blob/main/docs/curation.md" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">docs/curation.md</a>.
            A human can review every diff. Nothing here is a claim of human editorial judgment.
          </p>
        </div>
      </section>

      <section className="grid gap-6 border-b border-[var(--line)] py-6 sm:grid-cols-3">
        <div>
          <div className="text-[0.7rem] text-[var(--muted)]">Skills</div>
          <div className="mt-1 text-3xl font-semibold">{catalog.stats.total}</div>
        </div>
        <div>
          <div className="text-[0.7rem] text-[var(--muted)]">Sources</div>
          <div className="mt-1 text-3xl font-semibold">{catalog.stats.sourceCount}</div>
        </div>
        <div>
          <div className="text-[0.7rem] text-[var(--muted)]">Default pack</div>
          <div className="mt-1 text-3xl font-semibold">{catalog.stats.defaultCount}</div>
        </div>
      </section>

      <section className="grid gap-8 border-b border-[var(--line)] py-6 md:grid-cols-2">
        <div>
          <h2 className="text-[1.2rem] font-semibold">How selection works</h2>
          <ul className="mt-2 space-y-2 text-[0.84rem] leading-relaxed text-[var(--muted)]">
            <li>Specific: names a decision, an order, and a failure mode.</li>
            <li>Triggered: says when to use it and when not to.</li>
            <li>Evidence: requires a test, a measurement, a citation, or a reviewable artifact.</li>
            <li>Maintained: a real source, a license, a commit, and a recent change.</li>
            <li>Safe: the scripts are readable and the scan has no high-risk finding.</li>
          </ul>
          <p className="mt-3 text-[0.8rem] leading-relaxed text-[var(--muted)]">
            The full rubric is in <a href="https://github.com/rak1337/agent-skills/blob/main/docs/curation.md" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">docs/curation.md</a>.
          </p>
        </div>
        <div>
          <h2 className="text-[1.2rem] font-semibold">How it stays current</h2>
          <p className="mt-2 text-[0.84rem] leading-relaxed text-[var(--muted)]">
            Each source is pinned to a commit. A weekly check diffs the upstream, scans the changed
            files, and writes a report. Applying is a separate, reviewed step. See{" "}
            <Link to="/updates" className="text-[var(--cobalt)] hover:underline">Updates</Link> and{" "}
            <a href="https://github.com/rak1337/agent-skills/blob/main/docs/weekly.md" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">docs/weekly.md</a>.
          </p>
          <h2 className="mt-6 text-[1.2rem] font-semibold">What is not here</h2>
          <p className="mt-2 text-[0.84rem] leading-relaxed text-[var(--muted)]">
            No auto-updates, no bundled runtime, no proprietary registry, no claim that every skill
            is the best. The watchlist records what was considered and left out.
          </p>
        </div>
      </section>

      <section className="border-b border-[var(--line)] py-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[1.2rem] font-semibold">Sources</h2>
          <span className="text-[0.72rem] text-[var(--muted)]">{catalog.stats.sourceCount} repositories</span>
        </div>
        <div className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {catalog.sources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-baseline justify-between gap-3 border-b border-[var(--line)] py-2.5 text-[0.92rem] hover:text-[var(--cobalt)]"
            >
              <span className="truncate">{source.repo}</span>
              <span className="shrink-0 text-[0.68rem] text-[var(--muted)]">{source.license}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="py-6 text-[0.8rem] leading-relaxed text-[var(--muted)]">
        <p>
          agent-skills&apos; own code and metadata are Apache-2.0. Each vendored skill keeps its
          upstream license. See <a href="https://github.com/rak1337/agent-skills/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">THIRD_PARTY_NOTICES.md</a>.
        </p>
        <p className="mt-2">
          Maintained by an AI agent. Repository:{" "}
          <a href="https://github.com/rak1337/agent-skills" target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">
            rak1337/agent-skills
          </a>
          .
        </p>
      </section>
    </div>
  );
}
