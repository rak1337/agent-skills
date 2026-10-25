import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, Package, RotateCcw, Search, Sparkles, X } from "lucide-react";
import {
  ACCENT,
  AGENT_OPTIONS,
  categories,
  installCommand,
  profiles,
  skills,
  TIER_LABEL,
  skillById,
} from "../lib/catalog";
import type { CatalogSkill } from "@/lib/types";
import { CopyButton } from "../components/CopyButton";
import { cn } from "../lib/cn";

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((value) => set.has(value));
}

export function LoadoutsView() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("profile") ?? "default";
  const [profileId, setProfileId] = useState(initial);
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(profiles.find((profile) => profile.id === initial)?.skills ?? []),
  );
  const [agent, setAgent] = useState("all");
  const [global, setGlobal] = useState(true);
  const [query, setQuery] = useState("");

  const profile = profiles.find((entry) => entry.id === profileId);

  useEffect(() => {
    const next = params.get("profile");
    if (next && next !== profileId) {
      setProfileId(next);
      const found = profiles.find((entry) => entry.id === next);
      if (found) setSelected(new Set(found.skills));
    }
  }, [params, profileId]);

  const chooseProfile = (id: string) => {
    const found = profiles.find((entry) => entry.id === id);
    if (!found) return;
    setProfileId(id);
    setSelected(new Set(found.skills));
    const next = new URLSearchParams(params);
    next.set("profile", id);
    setParams(next, { replace: true });
  };

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const ordered = useMemo(
    () => skills.filter((skill) => selected.has(skill.id)),
    [selected],
  );

  const dependencies = useMemo(() => {
    const required = new Set<string>();
    for (const skill of ordered) {
      for (const id of skill.requiresResolved) {
        if (!selected.has(id)) required.add(id);
      }
    }
    return [...required].map((id) => skillById.get(id)).filter(Boolean) as CatalogSkill[];
  }, [ordered, selected]);

  const exactProfile = profiles.find(
    (entry) => entry.skills.length === ordered.length && sameSet(entry.skills, ordered.map((skill) => skill.id)),
  );

  const command = exactProfile
    ? installCommand({ profile: exactProfile.id, agent, global })
    : installCommand({ skillIds: ordered.map((skill) => skill.id), agent, global });

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return skills;
    return skills.filter((skill) =>
      [skill.name, skill.summary, skill.id, ...skill.tags].join(" ").toLowerCase().includes(needle),
    );
  }, [query]);

  return (
    <div>
      <header className="max-w-3xl">
        <div className="mono text-[9px] text-[color:var(--muted)]">Loadouts · compose, do not collect</div>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Pack for the job.</h1>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-[color:var(--muted)]">
          Start from a profile, then add or remove skills. The command updates live. Dependencies are
          pulled in automatically, so a loadout never installs a skill that cannot run.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_370px]">
        <div className="min-w-0">
          <div className="mono mb-3 text-[9px] text-[color:var(--muted)]">Start from a profile</div>
          <div className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 xl:grid-cols-4">
            {profiles.map((entry) => {
              const active = entry.id === profileId && exactProfile?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => chooseProfile(entry.id)}
                  className={cn(
                    "group flex min-h-[132px] w-[230px] shrink-0 flex-col justify-between rounded-xl border p-4 text-left transition-all sm:w-auto",
                    active
                      ? "border-[var(--cobalt)] bg-[color-mix(in_srgb,var(--cobalt)_7%,var(--card))]"
                      : "border-[var(--line)] bg-[var(--card)] hover:border-[var(--line-strong)]",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="mono text-[8px] text-[color:var(--muted)]">{entry.skills.length} skills</span>
                    {active && <Check className="h-3.5 w-3.5 text-[color:var(--cobalt)]" />}
                  </div>
                  <div>
                    <div className="display text-[1.25rem]">{entry.name}</div>
                    <p className="mt-1 line-clamp-2 text-[0.72rem] leading-relaxed text-[color:var(--muted)]">
                      {entry.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)]">
            <div className="flex flex-col gap-3 border-b border-[var(--line)] p-4 sm:flex-row sm:items-center">
              <div>
                <div className="mono text-[9px] text-[color:var(--muted)]">
                  {exactProfile ? `${exactProfile.name} profile` : "Custom loadout"}
                </div>
                <h2 className="display mt-1 text-2xl">
                  {exactProfile ? exactProfile.name : `${ordered.length} selected`}
                </h2>
              </div>
              <div className="relative sm:ml-auto sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[color:var(--muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter skills..."
                  className="input h-9 min-h-9 pl-8 text-[0.8rem]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[color:var(--muted)]"
                    aria-label="Clear filter"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-[560px] overflow-y-auto">
              {categories.map((category) => {
                const list = filtered.filter((skill) => skill.category === category.id);
                if (!list.length) return null;
                return (
                  <div key={category.id}>
                    <div className="sticky top-0 z-10 flex items-center gap-2 border-y border-[var(--line)] bg-[var(--paper-2)] px-4 py-1.5">
                      <span className="mono text-[8px] text-[color:var(--muted)]">{category.number}</span>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT[category.id] }} />
                      <span className="mono text-[8px] text-[color:var(--muted)]">{category.name}</span>
                      <span className="mono ml-auto text-[8px] text-[color:var(--muted)]">
                        {list.filter((skill) => selected.has(skill.id)).length}/{list.length}
                      </span>
                    </div>
                    {list.map((skill) => {
                      const checked = selected.has(skill.id);
                      return (
                        <label
                          key={skill.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 border-b border-[var(--line)] px-4 py-3 transition-colors last:border-0 hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)]",
                            checked && "bg-[color-mix(in_srgb,var(--cobalt)_4%,transparent)]",
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggle(skill.id)}
                            className="mt-1 h-4 w-4 shrink-0 accent-[var(--cobalt)]"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-[0.86rem] font-medium">{skill.name}</span>
                              <span className="tag">{TIER_LABEL[skill.tier]}</span>
                              {skill.requiresResolved.length > 0 && (
                                <span className="mono text-[8px] text-[color:var(--muted)]">
                                  +{skill.requiresResolved.length} deps
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block truncate text-[0.74rem] text-[color:var(--muted)]">
                              {skill.summary}
                            </span>
                          </span>
                          <Link
                            to={`/skill/${skill.id}`}
                            onClick={(event) => event.stopPropagation()}
                            className="mt-0.5 shrink-0 text-[color:var(--muted)] hover:text-[color:var(--cobalt)]"
                            aria-label={`Open ${skill.name}`}
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </label>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[86px] lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--card)]">
            <div className="bg-[var(--panel)] p-5 text-[color:var(--panel-ink)]">
              <div className="flex items-center justify-between">
                <span className="mono text-[9px] opacity-55">Your loadout</span>
                <Package className="h-4 w-4 opacity-60" />
              </div>
              <div className="mt-4 flex items-end gap-2">
                <span className="display text-6xl leading-none">{ordered.length}</span>
                <span className="mb-1 text-[0.8rem] opacity-60">skills</span>
              </div>
              <div className="mt-2 text-[0.76rem] opacity-60">
                {dependencies.length > 0
                  ? `${dependencies.length} more pulled in as dependencies`
                  : exactProfile
                    ? `${exactProfile.name} profile`
                    : "No extra dependencies"}
              </div>
            </div>

            <div className="p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="mono text-[9px] text-[color:var(--muted)]">Agent</span>
                <button
                  type="button"
                  onClick={() => chooseProfile(profileId)}
                  className="inline-flex items-center gap-1 text-[0.7rem] text-[color:var(--muted)] hover:text-[color:var(--ink)]"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AGENT_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setAgent(option.id)}
                    className={cn("chip", agent === option.id && "chip-active")}
                  >
                    {option.name}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="mono text-[9px] text-[color:var(--muted)]">Scope</span>
                <div className="flex rounded-lg border border-[var(--line)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setGlobal(true)}
                    className={cn("rounded-md px-2 py-1 text-[0.7rem]", global ? "bg-[var(--ink)] text-[color:var(--paper)]" : "text-[color:var(--muted)]")}
                  >
                    Global
                  </button>
                  <button
                    type="button"
                    onClick={() => setGlobal(false)}
                    className={cn("rounded-md px-2 py-1 text-[0.7rem]", !global ? "bg-[var(--ink)] text-[color:var(--paper)]" : "text-[color:var(--muted)]")}
                  >
                    Project
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
                <code className="mono-lc block break-words text-[0.7rem] leading-relaxed text-[color:var(--ink-2)]">
                  {command}
                </code>
              </div>

              <div className="mt-2">
                <CopyButton value={command} label="Copy install command" variant="ink" className="w-full justify-center" id="loadout-command" />
              </div>

              {ordered.length > 0 ? (
                <div className="mt-4 border-t border-[var(--line)] pt-3">
                  <div className="mono mb-2 text-[8px] text-[color:var(--muted)]">Selected</div>
                  <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
                    {ordered.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => toggle(skill.id)}
                        className="chip hover:border-[var(--vermillion)] hover:text-[color:var(--vermillion)]"
                        title="Remove"
                      >
                        {skill.name}
                        <X className="h-2.5 w-2.5" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-[0.78rem] text-[color:var(--muted)]">
                  Nothing selected yet. Pick a profile above or add individual skills.
                </p>
              )}

              {exactProfile && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--line)] bg-[color-mix(in_srgb,var(--moss)_7%,transparent)] p-2.5 text-[0.72rem] text-[color:var(--muted)]">
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0" style={{ color: "var(--moss)" }} />
                  <span>{exactProfile.useWhen}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4 text-[0.72rem] leading-relaxed text-[color:var(--muted)]">
            Skills install as symlinks by default. One <span className="mono-lc">git pull</span> in this
            repository updates every project. Use <span className="mono-lc">--copy</span> when you need
            a frozen snapshot.
          </div>
        </aside>
      </div>
    </div>
  );
}
