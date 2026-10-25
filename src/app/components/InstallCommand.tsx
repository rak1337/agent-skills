import { CopyButton } from "./CopyButton";
import { cn } from "../lib/cn";

export function InstallCommand({
  command,
  className,
}: {
  command: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border border-[var(--line)] bg-[var(--paper-2)] p-1 pl-2.5",
        className,
      )}
    >
      <code className="mono-lc min-w-0 flex-1 whitespace-pre-wrap break-words text-[0.78rem] leading-relaxed text-[color:var(--ink-2)]">
        {command}
      </code>
      <CopyButton
        value={command}
        label="Copy"
        variant="bare"
        className="shrink-0"
        id={`install-${command}`}
      />
    </div>
  );
}
