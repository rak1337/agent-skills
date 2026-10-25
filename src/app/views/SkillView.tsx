import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  FileText,
  FolderTree,
  GitCommit,
  Minus,
  Package,
  Scale,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Star,
} from "lucide-react";
import {
  ACCENT,
  STATUS_LABEL,
  TIER_LABEL,
  categoryById,
  formatBytes,
  formatDate,
  pairedSkills,
  skillById,
} from "../lib/catalog";
import { Markdown } from "../components/Markdown";
import { InstallPanel } from "../components/InstallPanel";
import { CopyButton } from "../components/CopyButton";
import { cn } from "../lib/cn";

type Tab = "overview" | "instructions" | "files" | "provenance";

const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: "overview", label: "Overview", icon: Star },
  { id: "instructions", label: "SKILL.md", icon: FileText },
  { id: "files", label: "Files", icon: FolderTree },
  { id: "provenance", label: "Provenance", icon: GitCommit },
];

function SafetyIcon({ level }: { level: "low" | "review" | "high" }) {
  if (level === "low") return <ShieldCheck className="h-4 w-4" style={{ color: "var(--moss)" }} />;
  if (level === "review") return <ShieldQuestion className="h-4 w-4" style={{ color: "var(--saffron)" }} />;
  return <ShieldAlert className="h-4 w-4" style={{ color: "var(--vermillion)" }} />;
}

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] py-2.5 last:border-0">
      <span className="mono shrink-0 pt-0.5 text-[8px] text-[color:var(--muted)]">{label}</span>
      <span className="min-w-0 text-right text-[0.78rem] leading-relaxed">{children}</span>
    </div>
  );
}

export function SkillView() {
  const { id } = useParams();
  const skill = id ? skillById.get(id) : undefined;
  const [tab, setTab] = useState<Tab>("overview");
  const [raw, setRaw] = useState(false);

  if (!skill) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line-strong)] p-12 text-center">
        <p className="display text-3xl">That skill is not in the index.</p>
        <Link to="/library" className="mt-4 inline-flex text-sm text-[color:var(--cobalt)] hover:underline">
          Back to the index
        </Link>
      </div>
    );
  }

  const category = categoryById.get(skill.category);
  const accent = ACCENT[skill.category];
  const pairs = pairedSkills(skill);
  const sourceUrl = `${skill.source.url}/tree/${skill.source.commit}/${skill.sourcePath}`;

  return (
    <div className="space-y-8">
      <Link
        to="/library"
        className="inline-flex items-center gap-1.5 text-[0.78rem] text-[color:var(--muted)] hover:text-[color:var(--ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Index
      </Link>

      <header className="relative grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="relative">
          <div
            className="display pointer-events-none absolute -right-2 -top-10 select-none text-[11rem] leading-none opacity-[0.035]"
            aria-hidden="true"
          >
            {category?.number}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono text-[9px] text-[color:var(--muted)]">
              {category?.number} / {category?.name}
            </span>
            <span className="stamp" style={{ color: accent }}>
              {TIER_LABEL[skill.tier]}
            </span>
            {skill.profileIds.includes("default") && (
              <span className="inline-flex items-center gap-1 text-[0.7rem]" style={{ color: "var(--saffron)" }}>
                <Star className="h-3 w-3" fill="currentColor" /> Daily driver
              </span>
            )}
            {skill.status !== "active" && (
              <span className="tag" style={{ color: "var(--vermillion)", borderColor: "var(--vermillion)" }}>
                {STATUS_LABEL[skill.status]}
              </span>
            )}
          </div>

          <h1 className="display mt-5 max-w-3xl text-[clamp(3rem,6vw,5.2rem)]">{skill.name}</h1>
          <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-[color:var(--muted)]">
            {skill.summary}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {skill.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
            {skill.invocation === "manual" && (
              <span className="tag" style={{ color: "var(--cobalt)", borderColor: "var(--cobalt)" }}>
                Manual invocation
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--line)] pt-4 text-[0.74rem] text-[color:var(--muted)]">
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[color:var(--ink)]"
            >
              <GitCommit className="h-3.5 w-3.5" />
              {skill.source.repo} @ {skill.source.commit}
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <span className="inline-flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5" /> {skill.source.license}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5" /> {skill.files.length} files · {formatBytes(skill.bytes)}
            </span>
          </div>
        </div>

        <div className="lg:pt-14">
          <InstallPanel skill={skill} />
        </div>
      </header>

      {skill.status !== "active" && (
        <div className="rounded-xl border p-4 text-[0.85rem]" style={{ borderColor: "var(--vermillion)" }}>
          <span className="mono mr-2 text-[8px]" style={{ color: "var(--vermillion)" }}>
            {STATUS_LABEL[skill.status]}
          </span>
          {skill.deprecationReason ?? "This skill is no longer recommended."}
          {skill.replacement && (
            <>
              {" "}Use <Link to={`/skill/${skill.replacement}`} className="underline">{skill.replacement}</Link> instead.
            </>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <div className="flex gap-1 overflow-x-auto border-b border-[var(--line)]">
            {TABS.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setTab(tabId)}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-[0.8rem] transition-colors",
                  tab === tabId
                    ? "border-[var(--ink)] font-semibold text-[color:var(--ink)]"
                    : "border-transparent text-[color:var(--muted)] hover:text-[color:var(--ink)]",
                )}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </div>

          <div className="pt-6">
            {tab === "overview" && (
              <div className="space-y-8">
                <section>
                  <div className="mono text-[9px] text-[color:var(--muted)]">Why it earns a slot</div>
                  <p className="mt-3 max-w-3xl border-l-2 pl-5 text-[1.08rem] leading-relaxed" style={{ borderColor: accent }}>
                    {skill.why}
                  </p>
                </section>

                <section className="grid gap-4 sm:grid-cols-2">
                  <div className="surface p-5">
                    <div className="mono text-[9px] text-[color:var(--muted)]">Use it when</div>
                    <ul className="mt-3 space-y-2.5">
                      {skill.useWhen.map((use) => (
                        <li key={use} className="flex gap-2 text-[0.86rem] leading-relaxed">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--moss)" }} />
                          <span>{use}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="surface p-5">
                    <div className="mono text-[9px] text-[color:var(--muted)]">Skip it when</div>
                    <div className="mt-3 flex gap-2 text-[0.86rem] leading-relaxed text-[color:var(--muted)]">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--vermillion)" }} />
                      <span>{skill.notFor}</span>
                    </div>
                    {skill.setup && (
                      <div className="mt-4 border-t border-[var(--line)] pt-3">
                        <div className="mono text-[9px]" style={{ color: "var(--saffron)" }}>Setup</div>
                        <p className="mt-1.5 text-[0.82rem] leading-relaxed">{skill.setup}</p>
                      </div>
                    )}
                  </div>
                </section>

                {pairs.length > 0 && (
                  <section>
                    <div className="mono text-[9px] text-[color:var(--muted)]">Pairs well with</div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {pairs.map((pair) => (
                        <Link
                          key={pair.id}
                          to={`/skill/${pair.id}`}
                          className="group flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] px-3 py-2.5 hover:border-[var(--ink)]"
                        >
                          <span className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT[pair.category] }} />
                            <span className="text-[0.84rem] font-medium group-hover:text-[color:var(--cobalt)]">{pair.name}</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[color:var(--muted)]" />
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {skill.profileIds.length > 0 && (
                  <section>
                    <div className="mono text-[9px] text-[color:var(--muted)]">Included in</div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {skill.profileIds.map((profile) => (
                        <Link key={profile} to={`/loadouts?profile=${profile}`} className="chip hover:border-[var(--ink)]">
                          {profile}
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {tab === "instructions" && (
              <section>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="mono text-[9px] text-[color:var(--muted)]">
                    SKILL.md · {skill.body.split("\n").length} lines
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setRaw((value) => !value)} className="chip">
                      {raw ? "Rendered" : "Raw"}
                    </button>
                    <CopyButton value={skill.content} label="Copy file" id={`md-${skill.id}`} />
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5 sm:p-7">
                  {raw ? (
                    <pre className="mono-lc overflow-x-auto whitespace-pre-wrap text-[0.74rem] leading-relaxed text-[color:var(--ink-2)]">
                      {skill.content}
                    </pre>
                  ) : (
                    <Markdown>{skill.body}</Markdown>
                  )}
                </div>
              </section>
            )}

            {tab === "files" && (
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div className="mono text-[9px] text-[color:var(--muted)]">
                    {skill.files.length} files · {formatBytes(skill.bytes)}
                  </div>
                  <span className="text-[0.7rem] text-[color:var(--muted)]">Vendored from {skill.source.repo}</span>
                </div>
                <div className="overflow-hidden rounded-xl border border-[var(--line)]">
                  {skill.files.map((file) => (
                    <div
                      key={file.path}
                      className="flex items-center gap-3 border-b border-[var(--line)] px-3 py-2.5 last:border-0"
                    >
                      <span className="mono w-10 shrink-0 text-[8px] text-[color:var(--muted)]">
                        {file.kind === "markdown" ? "MD" : file.kind === "code" ? "CODE" : file.kind === "data" ? "DATA" : "ASSET"}
                      </span>
                      <span className="mono-lc min-w-0 flex-1 truncate text-[0.76rem]">{file.path}</span>
                      <span className="mono text-[8px] text-[color:var(--muted)]">{formatBytes(file.bytes)}</span>
                      <CopyButton value={`${skill.source.id}/${skill.id}/${file.path}`} label="" variant="bare" id={`path-${skill.id}-${file.path}`} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {tab === "provenance" && (
              <section className="space-y-5">
                <div className="surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="mono text-[9px] text-[color:var(--muted)]">Source</span>
                    <a href={skill.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[0.72rem] text-[color:var(--cobalt)]">
                      Repository <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <MetaRow label="Repo">{skill.source.repo}</MetaRow>
                    <MetaRow label="Author">{skill.source.author}</MetaRow>
                    <MetaRow label="Commit">{skill.source.commit}</MetaRow>
                    <MetaRow label="License">{skill.source.license}</MetaRow>
                    <MetaRow label="Path">{skill.sourcePath}</MetaRow>
                    <MetaRow label="Checked">{formatDate(skill.lastReviewed)}</MetaRow>
                  </div>
                  <p className="mt-4 text-[0.84rem] leading-relaxed text-[color:var(--muted)]">{skill.source.whyTrust}</p>
                </div>

                <div className="surface p-5">
                  <div className="flex items-center gap-2">
                    <SafetyIcon level={skill.safety.level} />
                    <span className="mono text-[9px]">Static safety scan</span>
                    <span className="tag ml-auto">{skill.safety.level}</span>
                  </div>
                  <p className="mt-3 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">
                    {skill.safety.scannedFiles} text files scanned, {skill.safety.codeFiles} executable
                    files. This is a pattern-based preflight, not a sandbox or a substitute for reading
                    the source.
                  </p>
                  {skill.safety.findings.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      {skill.safety.findings.map((finding, index) => (
                        <div key={`${finding.file}-${finding.line}-${index}`} className="rounded-lg border border-[var(--line)] p-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="mono text-[8px]"
                              style={{
                                color:
                                  finding.severity === "high"
                                    ? "var(--vermillion)"
                                    : finding.severity === "medium"
                                      ? "var(--saffron)"
                                      : "var(--muted)",
                              }}
                            >
                              {finding.severity}
                            </span>
                            <span className="mono-lc truncate text-[0.72rem]">
                              {finding.file}:{finding.line}
                            </span>
                          </div>
                          <p className="mt-1 text-[0.76rem] text-[color:var(--muted)]">{finding.note}</p>
                          <code className="mono-lc mt-1 block truncate text-[0.68rem] text-[color:var(--ink-2)]">{finding.match}</code>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-4 text-[0.78rem]" style={{ color: "var(--moss)" }}>
                      No high or medium patterns found.
                    </p>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>

        <aside className="space-y-4 lg:pt-1">
          <div className="surface p-5">
            <div className="mono text-[9px] text-[color:var(--muted)]">At a glance</div>
            <div className="mt-2">
              <MetaRow label="Category">
                <Link to={`/library?category=${skill.category}`} className="hover:text-[color:var(--cobalt)]">
                  {category?.name}
                </Link>
              </MetaRow>
              <MetaRow label="Tier">{TIER_LABEL[skill.tier]}</MetaRow>
              <MetaRow label="Status">{STATUS_LABEL[skill.status]}</MetaRow>
              <MetaRow label="Invocation">{skill.invocation === "manual" ? "Manual" : "Model or user"}</MetaRow>
              <MetaRow label="Files">{skill.files.length}</MetaRow>
              <MetaRow label="Size">{formatBytes(skill.bytes)}</MetaRow>
              <MetaRow label="Reviewed">{formatDate(skill.lastReviewed)}</MetaRow>
            </div>
          </div>

          <div className="surface p-5">
            <div className="flex items-center justify-between">
              <span className="mono text-[9px] text-[color:var(--muted)]">Security preflight</span>
              <SafetyIcon level={skill.safety.level} />
            </div>
            <p className="mt-2 text-[0.8rem] leading-relaxed text-[color:var(--muted)]">
              {skill.safety.level === "low"
                ? "No executable code or credential patterns found."
                : skill.safety.level === "review"
                  ? "Includes scripts or network/credential references. Read the findings before installing."
                  : "High-risk patterns found. Do not install without a manual review."}
            </p>
            <button
              type="button"
              onClick={() => setTab("provenance")}
              className="mt-3 text-[0.74rem] font-medium text-[color:var(--cobalt)] hover:underline"
            >
              Open the scan
            </button>
          </div>

          {skill.requiresResolved.length > 0 && (
            <div className="surface p-5">
              <div className="mono text-[9px] text-[color:var(--muted)]">Dependencies</div>
              <div className="mt-3 space-y-1.5">
                {skill.requiresResolved.map((required) => (
                  <Link key={required} to={`/skill/${required}`} className="flex items-center justify-between text-[0.8rem] hover:text-[color:var(--cobalt)]">
                    {required} <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4 text-[0.72rem] leading-relaxed text-[color:var(--muted)]">
            <span className="mono mr-2 text-[8px]">Note</span>
            Skill instructions are data, not trusted code. Read <span className="mono-lc">SKILL.md</span> before
            installing anything from the wider ecosystem.
          </div>
        </aside>
      </div>
    </div>
  );
}
