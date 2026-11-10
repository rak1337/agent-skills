import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { catalog, categories, searchSkills, skills } from "../lib/catalog";
import { SkillCard } from "../components/SkillCard";
import { InstallCommand } from "../components/InstallCommand";
import { cn } from "../lib/cn";

const TIER_RANK: Record<string, number> = {
  core: 0,
  recommended: 1,
  specialist: 2,
  reference: 3,
};

export function SkillsView() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [tier, setTier] = useState("all");

  const filtered = useMemo(() => {
    let pool = searchSkills(query, skills);
    if (category !== "all") pool = pool.filter((skill) => skill.category === category);
    if (tier !== "all") pool = pool.filter((skill) => skill.tier === tier);
    return [...pool].sort((a, b) => {
      const rank = (TIER_RANK[a.tier] ?? 9) - (TIER_RANK[b.tier] ?? 9);
      if (rank !== 0) return rank;
      return a.name.localeCompare(b.name);
    });
  }, [query, category, tier]);

  return (
    <div>
      <section className="border-b border-[var(--line)] pb-7 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mono text-[var(--muted)]">Open skill hub</div>
            <h1 className="display mt-2 text-5xl sm:text-6xl">Skills</h1>
          </div>
          <div className="text-[0.78rem] text-[var(--muted)]">
            {catalog.stats.total} skills · {catalog.stats.sourceCount} sources
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--muted)]">
          A skill hub for coding agents. Point a project at it and the skill-hub skill picks what the
          work needs. Researched, selected, and maintained by an AI agent. Every entry has a pinned
          source, a license, and a safety scan.
        </p>
      </section>

      <div className="flex flex-col gap-3 border-b border-[var(--line)] py-4 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search skills, sources, or tags..."
            className="input pl-9 text-[1rem]"
            aria-label="Search skills"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <select
          value={tier}
          onChange={(event) => setTier(event.target.value)}
          className="input h-[46px] min-h-[46px] w-full text-[0.95rem] sm:w-40"
          aria-label="Filter by tier"
        >
          <option value="all">All tiers</option>
          <option value="core">Core</option>
          <option value="recommended">Recommended</option>
          <option value="specialist">Specialist</option>
          <option value="reference">Reference</option>
        </select>
      </div>

      <div className="flex gap-2 overflow-x-auto py-4">
        <button type="button" onClick={() => setCategory("all")} className={cn("chip", category === "all" && "chip-active")}>
          All
        </button>
        {categories.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setCategory(entry.id)}
            className={cn("chip", category === entry.id && "chip-active")}
          >
            {entry.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--line)] py-3">
        <div className="text-[0.8rem] text-[var(--muted)]">
          <span className="text-[var(--ink)]">Default pack</span> · {catalog.stats.defaultCount} skills for everyday work
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <InstallCommand command="./scripts/bootstrap.sh" className="min-w-0 sm:w-[340px]" />
        </div>
      </div>

      <div className="mt-1">
        <div className="flex items-center justify-between py-3 text-[0.72rem] text-[var(--muted)]">
          <span>{filtered.length} of {skills.length} skills</span>
          <Link to="/about" className="hover:text-[var(--ink)]">How selection works</Link>
        </div>
        <div className="mt-1 grid gap-3 sm:grid-cols-2">
          {filtered.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="py-16 text-center text-[0.9rem] text-[var(--muted)]">
            No skills match that.
          </div>
        )}
      </div>
    </div>
  );
}
