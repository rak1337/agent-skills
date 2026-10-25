import { Link } from "react-router-dom";
import { ArrowUpRight, ShieldAlert, ShieldCheck, ShieldQuestion, Star } from "lucide-react";
import type { CatalogSkill, Category } from "@/lib/types";
import { ACCENT, TIER_LABEL, categoryById, formatBytes, isDefault, skills } from "../lib/catalog";
import { cn } from "../lib/cn";

function SafetyMark({ level }: { level: CatalogSkill["safety"]["level"] }) {
  const map = {
    low: { color: "var(--moss)", label: "Static scan: low risk", Icon: ShieldCheck },
    review: { color: "var(--saffron)", label: "Static scan: review the scripts", Icon: ShieldQuestion },
    high: { color: "var(--vermillion)", label: "Static scan: high-risk patterns", Icon: ShieldAlert },
  } as const;
  const { color, label, Icon } = map[level];
  return (
    <span title={label} className="inline-flex" aria-label={label}>
      <Icon className="h-3.5 w-3.5" style={{ color }} />
    </span>
  );
}

export function SkillCard({
  skill,
  variant = "default",
}: {
  skill: CatalogSkill;
  variant?: "default" | "wide" | "compact";
}) {
  const category = categoryById.get(skill.category);
  const accent = ACCENT[skill.category] ?? "var(--ink)";
  const defaultSkill = isDefault(skill);

  if (variant === "compact") {
    return (
      <Link
        to={`/skill/${skill.id}`}
        className="group flex items-center justify-between gap-3 border-b border-[var(--line)] py-2.5 last:border-0"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} />
          <span className="truncate text-sm font-medium group-hover:text-[color:var(--cobalt)]">
            {skill.name}
          </span>
        </span>
        <span className="mono shrink-0 text-[9px] text-[color:var(--muted)]">{skill.category}</span>
      </Link>
    );
  }

  return (
    <Link
      to={`/skill/${skill.id}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden surface card-lift",
        variant === "wide" && "sm:col-span-2",
      )}
    >
      <span
        className="absolute inset-y-0 left-0 w-[3px]"
        style={{ background: accent }}
        aria-hidden="true"
      />
      <div className={cn("p-5 pl-6", variant === "wide" && "sm:p-6 sm:pl-7")}>
        <div className="flex items-start justify-between gap-3">
          <div className="mono text-[9px] text-[color:var(--muted)]">
            {category?.number} / {category?.name}
          </div>
          <div className="flex items-center gap-2">
            {defaultSkill && (
              <Star
                className="h-3.5 w-3.5"
                style={{ color: "var(--saffron)" }}
                fill="currentColor"
                aria-label="In the daily driver"
              />
            )}
            <span className="stamp" style={{ color: accent }}>
              {TIER_LABEL[skill.tier]}
            </span>
          </div>
        </div>
        <h3
          className={cn(
            "display mt-4 text-[1.55rem] leading-[1.02] transition-colors group-hover:text-[color:var(--cobalt)]",
            variant === "wide" && "sm:text-[2rem]",
          )}
        >
          {skill.name}
        </h3>
        <p
          className={cn(
            "mt-2 text-[0.88rem] leading-relaxed text-[color:var(--muted)]",
            variant === "wide" ? "line-clamp-4 sm:max-w-2xl" : "line-clamp-3",
          )}
        >
          {skill.summary}
        </p>
        {variant === "wide" && (
          <p className="mt-4 border-t border-[var(--line)] pt-3 text-[0.82rem] leading-relaxed text-[color:var(--ink-2)]">
            <span className="mono mr-2 text-[9px] text-[color:var(--muted)]">Why</span>
            {skill.why}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {skill.tags.slice(0, variant === "wide" ? 4 : 3).map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--line)] px-4 py-3 pl-6 text-[0.7rem] text-[color:var(--muted)]">
        <span className="mono-lc truncate">{skill.source.id}</span>
        <span className="flex shrink-0 items-center gap-2.5">
          <SafetyMark level={skill.safety.level} />
          <span>{formatBytes(skill.bytes)}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function CategoryTile({ category }: { category: Category }) {
  const accent = ACCENT[category.id] ?? "var(--ink)";
  const categorySkills = skills.filter((skill) => skill.category === category.id);
  const names = categorySkills.slice(0, 3).map((skill) => skill.name);

  return (
    <Link
      to={`/library?category=${category.id}`}
      className="group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--line)] p-5 transition-transform hover:-translate-y-1"
      style={{
        background: `color-mix(in srgb, ${accent} 8%, var(--card))`,
        borderTop: `3px solid ${accent}`,
      }}
    >
      <div className="flex items-start justify-between">
        <span className="mono text-[9px] text-[color:var(--muted)]">{category.number}</span>
        <span className="mono text-[9px]" style={{ color: accent }}>
          {String(categorySkills.length).padStart(2, "0")} skills
        </span>
      </div>
      <div>
        <h3 className="display text-[1.8rem]">{category.name}</h3>
        <p className="mt-1 text-[0.82rem] leading-relaxed text-[color:var(--muted)]">{category.tagline}</p>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {names.map((name) => (
            <div key={name} className="mono-lc truncate text-[10px] text-[color:var(--muted)]">
              {name}
            </div>
          ))}
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-[color:var(--muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
