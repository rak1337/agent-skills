import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ACCENT, categories, searchSkills, skills, TIER_LABEL } from "../lib/catalog";
import { SkillCard } from "../components/SkillCard";
import { cn } from "../lib/cn";

type Sort = "curated" | "az" | "small" | "new";

export function IndexView() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "all";
  const defaultOnly = params.get("default") === "1";
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");
  const [sort, setSort] = useState<Sort>("curated");

  const setCategory = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete("category");
    else next.set("category", value);
    setParams(next, { replace: true });
  };

  const toggleDefault = () => {
    const next = new URLSearchParams(params);
    if (defaultOnly) next.delete("default");
    else next.set("default", "1");
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let pool = searchSkills(query, skills);
    if (category !== "all") pool = pool.filter((skill) => skill.category === category);
    if (tier !== "all") pool = pool.filter((skill) => skill.tier === tier);
    if (defaultOnly) pool = pool.filter((skill) => skill.profileIds.includes("default"));
    const sorted = [...pool];
    if (sort === "az") sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "small") sorted.sort((a, b) => a.bytes - b.bytes);
    if (sort === "new") sorted.sort((a, b) => b.lastReviewed.localeCompare(a.lastReviewed));
    return sorted;
  }, [query, category, tier, defaultOnly, sort]);

  const activeFilters = (category !== "all" ? 1 : 0) + (tier !== "all" ? 1 : 0) + (defaultOnly ? 1 : 0) + (query ? 1 : 0);

  return (
    <div>
      <header className="flex flex-col justify-between gap-5 border-b border-[var(--line)] pb-7 sm:flex-row sm:items-end">
        <div>
          <div className="mono text-[9px] text-[color:var(--muted)]">The index · {String(skills.length).padStart(2, "0")} entries</div>
          <h1 className="display mt-3 text-5xl sm:text-6xl">Find the right tool.</h1>
          <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-[color:var(--muted)]">
            Filter by the job, the level of commitment, or the agent you use. Every card links to
            the full source, the reasoning, and a one-line install.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[0.72rem] text-[color:var(--muted)]">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--moss)" }} />
          {catalogCount()} active
        </div>
      </header>

      <div className="sticky top-[62px] z-20 -mx-4 mt-5 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_92%,transparent)] px-4 pb-3 pt-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--muted)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, tag, or problem..."
              className="input pl-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-[color:var(--muted)] hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 border-l border-[var(--line)] pl-3">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[color:var(--muted)]" />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                className="bg-transparent py-2 text-[0.78rem] outline-none"
                aria-label="Sort"
              >
                <option value="curated">Curated order</option>
                <option value="az">A to Z</option>
                <option value="small">Smallest first</option>
                <option value="new">Recently reviewed</option>
              </select>
            </div>
            <button
              type="button"
              onClick={toggleDefault}
              className={cn("chip", defaultOnly && "chip-active")}
            >
              Daily driver
            </button>
          </div>
        </div>

        <div className="hide-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          <button type="button" onClick={() => setCategory("all")} className={cn("chip shrink-0", category === "all" && "chip-active")}>
            All categories
          </button>
          {categories.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(entry.id)}
              className={cn("chip shrink-0", category === entry.id && "chip-active")}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT[entry.id] }} />
              {entry.name}
            </button>
          ))}
          <span className="mx-1 h-6 w-px shrink-0 self-center bg-[var(--line)]" />
          {["all", "core", "recommended", "specialist", "reference"].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setTier(value)}
              className={cn("chip shrink-0", tier === value && "chip-active")}
            >
              {value === "all" ? "All tiers" : TIER_LABEL[value]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-[0.78rem] text-[color:var(--muted)]">
          <span className="font-semibold text-[color:var(--ink)]">{filtered.length}</span>{" "}
          {filtered.length === 1 ? "skill" : "skills"}
          {category !== "all" && ` in ${category}`}
          {query && ` matching “${query}”`}
        </p>
        {activeFilters > 0 && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTier("all");
              setParams(new URLSearchParams(), { replace: true });
            }}
            className="text-[0.75rem] text-[color:var(--cobalt)] hover:underline"
          >
            Clear {activeFilters} filter{activeFilters === 1 ? "" : "s"}
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((skill, index) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              variant={index === 0 && !query && tier === "all" && sort === "curated" ? "wide" : "default"}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-[var(--line-strong)] p-12 text-center">
          <p className="display text-2xl">No skill matches that.</p>
          <p className="mx-auto mt-2 max-w-sm text-[0.86rem] leading-relaxed text-[color:var(--muted)]">
            Try a broader term, or use <span className="mono-lc">find-skills</span> to search the
            wider ecosystem.
          </p>
        </div>
      )}
    </div>
  );
}

function catalogCount(): number {
  return skills.filter((skill) => skill.status === "active").length;
}
