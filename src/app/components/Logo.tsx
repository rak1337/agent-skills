import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Skill Foundry home">
      <span
        className="relative grid h-9 w-9 shrink-0 place-items-center bg-[var(--ink)] text-[color:var(--paper)] cut"
        aria-hidden="true"
      >
        <span className="display text-[19px] leading-none">S</span>
        <span className="absolute right-1 top-1 h-1.5 w-1.5 bg-[var(--cobalt)]" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="display block text-[17px] leading-none tracking-[-0.04em]">
            Skill Foundry
          </span>
          <span className="mono mt-1 block text-[8px] leading-none text-[color:var(--muted)]">
            A working library
          </span>
        </span>
      )}
    </Link>
  );
}
