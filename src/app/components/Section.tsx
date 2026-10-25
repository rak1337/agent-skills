import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../lib/cn";

export function SectionHeading({
  kicker,
  title,
  description,
  action,
  className,
}: {
  kicker?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; to: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {kicker && <div className="mono mb-3 text-[color:var(--muted)]">{kicker}</div>}
        <h2 className="display text-3xl sm:text-4xl">{title}</h2>
        {description && (
          <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-[color:var(--muted)]">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          to={action.to}
          className="group inline-flex items-center gap-1.5 border-b border-[var(--line-strong)] pb-1 text-sm font-medium hover:border-[var(--ink)]"
        >
          {action.label}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
