import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="agent-skills home">
      <span className="grid h-6 w-6 grid-cols-2 gap-[2px] rounded-[4px] border border-[var(--line-strong)] p-[3px]" aria-hidden="true">
        <span className="rounded-[1px] bg-[var(--cobalt)]" />
        <span className="rounded-[1px] bg-[var(--ink)]" />
        <span className="rounded-[1px] bg-[var(--ink)] opacity-35" />
        <span className="rounded-[1px] bg-[var(--saffron)]" />
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.03em]">agent-skills</span>
    </Link>
  );
}
