import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import type { CatalogSkill } from "@/lib/types";
import { categoryById, isDefault } from "../lib/catalog";
import { CopyButton } from "./CopyButton";

export function SkillRow({ skill }: { skill: CatalogSkill }) {
  const category = categoryById.get(skill.category);
  const command = `./bin/agent-skills install ${skill.id} --global`;

  return (
    <div className="group flex gap-4 border-b border-[var(--line)] py-4 transition-colors hover:bg-[color-mix(in_srgb,var(--ink)_2.5%,transparent)]">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <Link
            to={`/skill/${skill.id}`}
            className="text-[0.95rem] font-medium tracking-[-0.01em] transition-colors group-hover:text-[var(--cobalt)]"
          >
            {skill.name}
          </Link>
          {isDefault(skill) && (
            <Star className="h-3 w-3 shrink-0" style={{ color: "var(--saffron)" }} fill="currentColor" aria-label="In the default pack" />
          )}
          <span className="tag">{category?.name ?? skill.category}</span>
          <span className="text-[0.68rem] text-[var(--muted)]">{skill.tier}</span>
        </div>
        <p className="mt-1 line-clamp-2 max-w-3xl text-[0.84rem] leading-relaxed text-[var(--muted)]">
          {skill.summary}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] text-[var(--muted)]">
          <span className="mono-lc">{skill.source.repo}</span>
          <span>{skill.source.license}</span>
          <span>{skill.files.length} files</span>
          {skill.status !== "active" && <span className="text-[var(--vermillion)]">{skill.status}</span>}
        </div>
      </div>
      <div className="flex shrink-0 items-start pt-0.5">
        <CopyButton value={command} label="Install" variant="bare" id={`row-${skill.id}`} />
      </div>
    </div>
  );
}
