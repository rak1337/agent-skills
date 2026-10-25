import { Link, useLocation } from "react-router-dom";
import { Command, Menu, Search, Sun, Moon, Github } from "lucide-react";
import { catalog } from "../lib/catalog";
import type { Theme } from "../lib/hooks";

const LABELS: Record<string, string> = {
  "/": "Atlas",
  "/library": "Index",
  "/loadouts": "Loadouts",
  "/refresh": "Refresh",
  "/method": "Method",
};

export function TopBar({
  onMenu,
  onSearch,
  theme,
  onToggleTheme,
}: {
  onMenu: () => void;
  onSearch: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}) {
  const location = useLocation();
  const segment = location.pathname.split("/").filter(Boolean)[0];
  const base = segment ? `/${segment}` : "/";
  const label = location.pathname.startsWith("/skill/")
    ? "Skill"
    : (LABELS[base] ?? "Foundry");

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] backdrop-blur-md">
      <div className="flex h-[62px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden min-w-0 items-center gap-2 sm:flex">
          <Link to="/" className="mono text-[9px] text-[color:var(--muted)] hover:text-[color:var(--ink)]">
            Foundry
          </Link>
          <span className="text-[color:var(--line-strong)]">/</span>
          <span className="mono truncate text-[9px] text-[color:var(--ink)]">{label}</span>
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="group ml-auto flex h-9 min-w-0 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 text-left text-[0.8rem] text-[color:var(--muted)] transition-colors hover:border-[var(--line-strong)] sm:w-[260px]"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search {catalog.stats.total} skills</span>
          <span className="ml-auto hidden items-center gap-0.5 sm:flex">
            <span className="kbd">⌘</span>
            <span className="kbd">K</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[var(--line)] text-[color:var(--muted)] hover:text-[color:var(--ink)]"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <a
          href="https://github.com/vercel-labs/skills"
          target="_blank"
          rel="noreferrer"
          className="hidden h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[color:var(--muted)] hover:text-[color:var(--ink)] sm:grid"
          aria-label="Agent Skills CLI on GitHub"
        >
          <Github className="h-4 w-4" />
        </a>

        <span className="hidden items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 py-1 text-[0.68rem] text-[color:var(--muted)] xl:flex">
          <Command className="h-3 w-3" />
          Local first
        </span>
      </div>
    </header>
  );
}
