import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Package, Terminal } from "lucide-react";
import type { CatalogSkill } from "@/lib/types";
import { AGENT_OPTIONS, installCommand } from "../lib/catalog";
import { CopyButton } from "./CopyButton";
import { cn } from "../lib/cn";

export function InstallPanel({
  skill,
  profileId,
  compact = false,
}: {
  skill?: CatalogSkill;
  profileId?: string;
  compact?: boolean;
}) {
  const [agent, setAgent] = useState("all");
  const [global, setGlobal] = useState(true);
  const command = installCommand({
    skillIds: skill ? [skill.id] : undefined,
    profile: skill ? undefined : profileId,
    agent,
    global,
  });

  return (
    <div className={cn("surface overflow-hidden", compact ? "p-4" : "p-5")}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[color:var(--cobalt)]" />
          <span className="mono text-[9px] text-[color:var(--muted)]">Install</span>
        </div>
        {skill?.profileIds.includes("default") && (
          <span className="tag" style={{ color: "var(--saffron)", borderColor: "var(--saffron)" }}>
            Daily driver
          </span>
        )}
      </div>

      <div className="mt-4">
        <div className="mono mb-2 text-[8px] text-[color:var(--muted)]">Agent</div>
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
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="mono text-[8px] text-[color:var(--muted)]">Scope</div>
        <div className="flex rounded-lg border border-[var(--line)] p-0.5">
          <button
            type="button"
            onClick={() => setGlobal(true)}
            className={cn(
              "rounded-md px-2.5 py-1 text-[0.72rem]",
              global ? "bg-[var(--ink)] text-[color:var(--paper)]" : "text-[color:var(--muted)]",
            )}
          >
            All projects
          </button>
          <button
            type="button"
            onClick={() => setGlobal(false)}
            className={cn(
              "rounded-md px-2.5 py-1 text-[0.72rem]",
              !global ? "bg-[var(--ink)] text-[color:var(--paper)]" : "text-[color:var(--muted)]",
            )}
          >
            This project
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-2.5">
        <code className="mono-lc block break-words text-[0.74rem] leading-relaxed text-[color:var(--ink-2)]">
          {command}
        </code>
        <CopyButton
          value={command}
          variant="ink"
          label="Copy install command"
          className="mt-2 w-full justify-center"
          id={`install-${skill?.id ?? profileId}`}
        />
      </div>

      {skill?.requiresResolved.length ? (
        <div className="mt-3 flex items-start gap-2 text-[0.73rem] leading-relaxed text-[color:var(--muted)]">
          <Package className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Pulls in {skill.requiresResolved.length} dependenc
            {skill.requiresResolved.length === 1 ? "y" : "ies"}: {skill.requiresResolved.join(", ")}.
          </span>
        </div>
      ) : null}

      {skill?.setup ? (
        <div className="mt-3 rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3 text-[0.73rem] leading-relaxed text-[color:var(--ink-2)]">
          <span className="mono mr-2 text-[8px] text-[color:var(--saffron)]">Setup</span>
          {skill.setup}
        </div>
      ) : null}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-3">
        <span className="text-[0.7rem] text-[color:var(--muted)]">Run from this repository.</span>
        <Link
          to="/method#install"
          className="inline-flex items-center gap-1 text-[0.72rem] font-medium hover:text-[color:var(--cobalt)]"
        >
          Paths <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
