import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Compass, LayoutGrid, Package, RefreshCw, Search } from "lucide-react";
import { ACCENT, searchSkills, skills } from "../lib/catalog";
import { useLockBody } from "../lib/hooks";
import { cn } from "../lib/cn";

const PAGES = [
  { label: "Atlas", to: "/", icon: Compass, hint: "The overview" },
  { label: "Index", to: "/library", icon: LayoutGrid, hint: `All ${skills.length} skills` },
  { label: "Loadouts", to: "/loadouts", icon: Package, hint: "Pack for the job" },
  { label: "Refresh", to: "/refresh", icon: RefreshCw, hint: "Update the library" },
  { label: "Method", to: "/method", icon: BookOpen, hint: "How curation works" },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  useLockBody(open);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const pages = PAGES.filter((page) => page.label.toLowerCase().includes(needle));
    const found = searchSkills(query, skills).slice(0, 9);
    return { pages, skills: found };
  }, [query]);

  const flat = useMemo(
    () => [
      ...results.pages.map((page) => ({ kind: "page" as const, page })),
      ...results.skills.map((skill) => ({ kind: "skill" as const, skill })),
    ],
    [results],
  );

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  if (!open) return null;

  const choose = (index: number) => {
    const item = flat[index];
    if (!item) return;
    if (item.kind === "page") navigate(item.page.to);
    else navigate(`/skill/${item.skill.id}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Search">
      <button type="button" aria-label="Close search" onClick={onClose} className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
      <div className="relative w-full max-w-[640px] overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-[var(--card)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-4">
          <Search className="h-4 w-4 shrink-0 text-[color:var(--muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") onClose();
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setSelected((current) => Math.min(current + 1, flat.length - 1));
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setSelected((current) => Math.max(current - 1, 0));
              }
              if (event.key === "Enter") {
                event.preventDefault();
                choose(selected);
              }
            }}
            placeholder="Search skills, categories, sources..."
            className="h-[58px] w-full bg-transparent text-[0.95rem] outline-none placeholder:text-[color:var(--muted)]"
          />
          <button type="button" onClick={onClose} className="kbd">
            esc
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.pages.length > 0 && (
            <>
              <div className="mono px-2 pb-1 pt-2 text-[8px] text-[color:var(--muted)]">Pages</div>
              {results.pages.map((page, index) => {
                const Icon = page.icon;
                const active = selected === index;
                return (
                  <button
                    key={page.to}
                    type="button"
                    onMouseEnter={() => setSelected(index)}
                    onClick={() => choose(index)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left",
                      active && "bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]",
                    )}
                  >
                    <Icon className="h-4 w-4 text-[color:var(--muted)]" />
                    <span className="text-sm">{page.label}</span>
                    <span className="ml-auto text-[0.7rem] text-[color:var(--muted)]">{page.hint}</span>
                  </button>
                );
              })}
            </>
          )}

          {results.skills.length > 0 && (
            <>
              <div className="mono px-2 pb-1 pt-3 text-[8px] text-[color:var(--muted)]">Skills</div>
              {results.skills.map((skill, index) => {
                const flatIndex = results.pages.length + index;
                const active = selected === flatIndex;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onMouseEnter={() => setSelected(flatIndex)}
                    onClick={() => choose(flatIndex)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left",
                      active && "bg-[color-mix(in_srgb,var(--ink)_7%,transparent)]",
                    )}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: ACCENT[skill.category] }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{skill.name}</span>
                      <span className="block truncate text-[0.7rem] text-[color:var(--muted)]">
                        {skill.summary}
                      </span>
                    </span>
                    <span className="mono ml-auto hidden shrink-0 text-[8px] text-[color:var(--muted)] sm:block">
                      {skill.category}
                    </span>
                    <ArrowRight className={cn("h-3.5 w-3.5 shrink-0", active ? "opacity-100" : "opacity-0")} />
                  </button>
                );
              })}
            </>
          )}

          {flat.length === 0 && (
            <div className="px-3 py-10 text-center text-sm text-[color:var(--muted)]">
              Nothing matched “{query}”.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--line)] px-4 py-2.5 text-[0.68rem] text-[color:var(--muted)]">
          <span className="flex items-center gap-2">
            <span className="kbd">↑</span>
            <span className="kbd">↓</span>
            navigate
          </span>
          <span className="flex items-center gap-2">
            <span className="kbd">↵</span> open
          </span>
        </div>
      </div>
    </div>
  );
}
