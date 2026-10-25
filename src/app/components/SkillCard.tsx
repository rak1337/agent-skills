import { Link } from "react-router-dom";
import { ArrowUpRight, Star } from "lucide-react";
import type { CatalogSkill } from "@/lib/types";
import { categoryById, isDefault } from "../lib/catalog";
import { CopyButton } from "./CopyButton";

export function SkillCard({ skill }: { skill: CatalogSkill }) {
  const category = categoryById.get(skill.category);
  const command = `./bin/agent-skills install ${skill.id} -g`;

  return (
    <article className="flex h-full flex-col rounded-lg border border-[var(--line)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--line-strong)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[0.82rem] text-[var(--muted)]">
          <span>{category?.name}</span>
          <span>·</span>
          <span>{skill.tier}</span>
        </div>
        {isDefault(skill) && (
          <Star className="h-4 w-4 shrink-0" style={{ color: "var(--saffron)" }} fill="currentColor" aria-label="In the default pack" />
        )}
      </div>

      <Link to={`/skill/${skill.id}`} className="mt-3 block text-[1.15rem] font-semibold tracking-[-0.02em] hover:text-[var(--cobalt)]">
        {skill.name}
      </Link>
      <p className="mt-1.5 line-clamp-3 text-[0.96rem] leading-relaxed text-[var(--muted)]">
        {skill.summary}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-[var(--muted)]">
        <span className="mono-lc">{skill.source.repo}</span>
        <span>{skill.source.license}</span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <CopyButton value={command} label="Install" variant="ghost" id={`install-${skill.id}`} />
        <Link
          to={`/skill/${skill.id}`}
          className="inline-flex items-center gap-1 text-[0.84rem] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          Open <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
