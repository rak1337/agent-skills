import { Check, Copy } from "lucide-react";
import { useCopy } from "../lib/hooks";
import { cn } from "../lib/cn";

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  className,
  variant = "ghost",
  id,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  variant?: "ghost" | "ink" | "bare";
  id?: string;
}) {
  const { copied, copy } = useCopy();
  const active = copied === (id ?? value);
  return (
    <button
      type="button"
      onClick={() => copy(value, id ?? value)}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-lg text-[0.82rem] font-medium transition-colors",
        variant === "ghost" && "border border-[var(--line-strong)] px-3 py-1.5 hover:border-[var(--ink)]",
        variant === "ink" && "bg-[var(--ink)] px-3 py-2 text-[color:var(--paper)] hover:bg-[var(--cobalt)] hover:text-white",
        variant === "bare" && "px-1.5 py-1 text-[color:var(--muted)] hover:text-[color:var(--ink)]",
        className,
      )}
      aria-label={active ? copiedLabel : label}
    >
      {active ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{active ? copiedLabel : label}</span>
    </button>
  );
}
