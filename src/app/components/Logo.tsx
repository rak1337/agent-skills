import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Loadout home">
      <span
        className="grid h-9 w-9 shrink-0 grid-cols-2 gap-[3px] rounded-[7px] border border-[var(--line-strong)] p-[7px]"
        aria-hidden="true"
      >
        <span className="rounded-[1px] bg-[var(--cobalt)]" />
        <span className="rounded-[1px] bg-[var(--saffron)]" />
        <span className="rounded-[1px] bg-[var(--ink)]" />
        <span className="rounded-[1px] bg-[var(--ink)] opacity-30" />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="display block text-[17px] leading-none tracking-[-0.04em]">
            Loadout
          </span>
          <span className="mono mt-1 block text-[8px] leading-none text-[color:var(--muted)]">
            Agent skill loadouts
          </span>
        </span>
      )}
    </Link>
  );
}
