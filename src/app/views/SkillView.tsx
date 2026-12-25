import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Minus } from "lucide-react";
import {
  STATUS_LABEL,
  TIER_LABEL,
  categoryById,
  formatBytes,
  formatDate,
  pairedSkills,
  skillById,
} from "../lib/catalog";
import { Markdown } from "../components/Markdown";
import { CopyButton } from "../components/CopyButton";
import { InstallCommand } from "../components/InstallCommand";
import { cn } from "../lib/cn";
import { useSkillText } from "../lib/skillText";

type Tab = "overview" | "instructions" | "source";

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] py-2 last:border-0">
      <span className="shrink-0 text-[0.96rem] text-[var(--muted)]">{label}</span>
      <span className="min-w-0 text-right text-[0.9rem]">{children}</span>
    </div>
  );
}

export function SkillView() {
  const { id } = useParams();
  const skill = id ? skillById.get(id) : undefined;
  const [tab, setTab] = useState<Tab>("overview");
  const [raw, setRaw] = useState(false);
  const { text, failed, retry } = useSkillText(skill?.id, tab === "instructions");

  if (!skill) {
    return (
      <div className="py-20 text-center">
        <h1 className="display text-3xl">Not found</h1>
        <Link to="/" className="mt-3 inline-block text-[0.92rem] text-[var(--cobalt)] hover:underline">
          Back to skills
        </Link>
      </div>
    );
  }

  const category = categoryById.get(skill.category);
  const sourceUrl = `${skill.source.url}/tree/${skill.source.local ? skill.source.defaultBranch : skill.source.commit}/${skill.sourcePath}`;
  const command = `./bin/agent-skills install ${skill.id} -g`;
  const pairs = pairedSkills(skill);

  return (
    <div>
      <div className="pt-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[0.9rem] text-[var(--muted)] hover:text-[var(--ink)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Skills
        </Link>
      </div>

      <header className="border-b border-[var(--line)] pb-6 pt-4">
        <div className="flex flex-wrap items-center gap-2 text-[0.96rem] text-[var(--muted)]">
          <span>{category?.name}</span>
          <span>·</span>
          <span>{TIER_LABEL[skill.tier]}</span>
          {skill.profileIds.includes("default") && (
            <>
              <span>·</span>
              <span style={{ color: "var(--saffron)" }}>Default pack</span>
            </>
          )}
          {skill.invocation === "manual" && (
            <>
              <span>·</span>
              <span>Manual invocation</span>
            </>
          )}
        </div>
        <h1 className="display mt-2 text-5xl sm:text-6xl">{skill.name}</h1>
        <p className="mt-3 max-w-3xl text-[0.92rem] leading-relaxed text-[var(--muted)]">{skill.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skill.tags.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
        <div className="mt-4 max-w-xl">
          <InstallCommand command={command} />
        </div>
      </header>

      {skill.status !== "active" && (
        <div className="mt-4 rounded-md border p-3 text-[0.95rem]" style={{ borderColor: "var(--vermillion)" }}>
          <span className="font-medium" style={{ color: "var(--vermillion)" }}>{STATUS_LABEL[skill.status]}</span>
          {" "}{skill.deprecationReason ?? "This skill is no longer recommended."}
          {skill.replacement && (
            <> Use <Link to={`/skill/${skill.replacement}`} className="text-[var(--cobalt)] hover:underline">{skill.replacement}</Link> instead.</>
          )}
        </div>
      )}

      <div className="grid gap-10 py-6 lg:grid-cols-[1fr_240px]">
        <div className="min-w-0">
          <div className="flex gap-6 border-b border-[var(--line)] text-[0.95rem]">
            {[
              ["overview", "Overview"],
              ["instructions", "SKILL.md"],
              ["source", "Source"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value as Tab)}
                className={cn(
                  "-mb-px border-b-2 pb-2.5 transition-colors",
                  tab === value
                    ? "border-[var(--ink)] font-medium text-[var(--ink)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <div className="space-y-8 pt-5">
              <section>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-[1.2rem] font-semibold">Why it is included</h2>
                  <span className="text-[0.66rem] text-[var(--muted)]">AI-selected</span>
                </div>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-[var(--ink-2)]">{skill.why}</p>
              </section>

              <section className="grid gap-6 sm:grid-cols-2">
                <div>
                  <h2 className="text-[1.2rem] font-semibold">Use it when</h2>
                  <ul className="mt-2 space-y-2">
                    {skill.useWhen.map((use) => (
                      <li key={use} className="flex gap-2 text-[0.96rem] leading-relaxed text-[var(--ink-2)]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--moss)" }} />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="text-[1.2rem] font-semibold">Skip it when</h2>
                  <div className="mt-2 flex gap-2 text-[0.96rem] leading-relaxed text-[var(--muted)]">
                    <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--vermillion)" }} />
                    <span>{skill.notFor}</span>
                  </div>
                </div>
              </section>

              {skill.setup && (
                <section>
                  <h2 className="text-[1.2rem] font-semibold">Setup</h2>
                  <p className="mt-2 text-[0.96rem] leading-relaxed text-[var(--muted)]">{skill.setup}</p>
                </section>
              )}

              {pairs.length > 0 && (
                <section>
                  <h2 className="text-[1.2rem] font-semibold">Pairs with</h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {pairs.map((pair) => (
                      <Link key={pair.id} to={`/skill/${pair.id}`} className="tag hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                        {pair.name}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {skill.profileIds.length > 0 && (
                <section>
                  <h2 className="text-[1.2rem] font-semibold">In packs</h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {skill.profileIds.map((profile) => (
                      <Link key={profile} to="/packs" className="tag hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                        {profile}
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {tab === "instructions" && (
            <section className="pt-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[0.96rem] text-[var(--muted)]">SKILL.md · {skill.lines} lines</span>
                {text && (
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setRaw((value) => !value)} className="chip">
                      {raw ? "Rendered" : "Raw"}
                    </button>
                    <CopyButton value={text.content} label="Copy" id={`md-${skill.id}`} variant="bare" />
                  </div>
                )}
              </div>
              {!text ? (
                failed ? (
                  <div role="alert" className="flex flex-wrap items-center gap-3 text-[0.96rem] text-[var(--ink-2)]">
                    <span>SKILL.md did not load.</span>
                    <button type="button" onClick={retry} className="chip">Try again</button>
                    <a href={sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--cobalt)] hover:underline">
                      Open the pinned source
                    </a>
                  </div>
                ) : (
                  <p role="status" className="text-[0.96rem] text-[var(--muted)]">Loading SKILL.md…</p>
                )
              ) : raw ? (
                <pre className="mono-lc overflow-x-auto whitespace-pre-wrap rounded-md border border-[var(--line)] bg-[var(--card)] p-4 text-[0.84rem] leading-relaxed text-[var(--ink-2)]">
                  {text.content}
                </pre>
              ) : (
                <Markdown>{text.body}</Markdown>
              )}
            </section>
          )}

          {tab === "source" && (
            <div className="space-y-7 pt-5">
              <section>
                <h2 className="text-[1.2rem] font-semibold">Source</h2>
                <div className="mt-2">
                  <Detail label="Repository">{skill.source.repo}</Detail>
                  <Detail label="Path">{skill.sourcePath}</Detail>
                  <Detail label="Commit">{skill.source.local ? "written here" : skill.source.commit}</Detail>
                  <Detail label="License">{skill.source.license}</Detail>
                  <Detail label="Reviewed">{formatDate(skill.lastReviewed)}</Detail>
                </div>
                <a href={sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[0.9rem] text-[var(--cobalt)] hover:underline">
                  Open the pinned source
                </a>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-[var(--muted)]">{skill.source.whyTrust}</p>
              </section>

              <section>
                <div className="flex items-center justify-between">
                  <h2 className="text-[1.2rem] font-semibold">Safety scan</h2>
                  <span className="tag">{skill.safety.level}</span>
                </div>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-[var(--muted)]">
                  {skill.safety.scannedFiles} text files, {skill.safety.codeFiles} executable files.
                  A pattern scan, not a sandbox.
                </p>
                {skill.safety.findings.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    {skill.safety.findings.map((finding, index) => (
                      <div key={`${finding.file}-${finding.line}-${index}`} className="rounded-md border border-[var(--line)] p-3 text-[0.88rem]">
                        <div className="flex items-center gap-2">
                          <span className="text-[0.9rem]" style={{ color: finding.severity === "high" ? "var(--vermillion)" : "var(--saffron)" }}>{finding.severity}</span>
                          <span className="mono-lc truncate text-[0.92rem]">{finding.file}:{finding.line}</span>
                        </div>
                        <p className="mt-1 text-[var(--muted)]">{finding.note}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[0.9rem]" style={{ color: "var(--moss)" }}>No high or medium patterns found.</p>
                )}
              </section>

              <section>
                <h2 className="text-[1.2rem] font-semibold">Files</h2>
                <div className="mt-2">
                  {skill.files.map((file) => (
                    <div key={file.path} className="flex items-center gap-3 border-b border-[var(--line)] py-2 text-[0.95rem]">
                      <span className="mono-lc min-w-0 flex-1 truncate">{file.path}</span>
                      <span className="text-[0.66rem] text-[var(--muted)]">{formatBytes(file.bytes)}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>

        <aside className="text-[0.9rem]">
          <h2 className="text-[0.84rem] font-medium text-[var(--muted)]">Details</h2>
          <div className="mt-1">
            <Detail label="Category">{category?.name}</Detail>
            <Detail label="Tier">{TIER_LABEL[skill.tier]}</Detail>
            <Detail label="Status">{STATUS_LABEL[skill.status]}</Detail>
            <Detail label="Invocation">{skill.invocation === "manual" ? "Manual" : "Model or user"}</Detail>
            <Detail label="Files">{skill.files.length}</Detail>
            <Detail label="Size">{formatBytes(skill.bytes)}</Detail>
            <Detail label="Reviewed">{formatDate(skill.lastReviewed)}</Detail>
          </div>
          {skill.requiresResolved.length > 0 && (
            <>
              <h2 className="mt-6 text-[0.84rem] font-medium text-[var(--muted)]">Dependencies</h2>
              <div className="mt-1">
                {skill.requiresResolved.map((required) => (
                  <Link key={required} to={`/skill/${required}`} className="block border-b border-[var(--line)] py-1.5 hover:text-[var(--cobalt)]">
                    {required}
                  </Link>
                ))}
              </div>
            </>
          )}
          <p className="mt-6 text-[0.84rem] leading-relaxed text-[var(--muted)]">
            Skill instructions are data. Read them before installing anything from the wider ecosystem.
          </p>
        </aside>
      </div>
    </div>
  );
}
