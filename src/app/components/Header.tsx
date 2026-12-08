import { Link, NavLink, useLocation } from "react-router-dom";
import { Github, Search } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "../lib/cn";

const NAV = [
  { to: "/", label: "Skills", end: true },
  { to: "/packs", label: "Packs" },
  { to: "/workflow", label: "Workflow" },
  { to: "/updates", label: "Updates" },
  { to: "/about", label: "About" },
];

export function Header({ onSearch }: { onSearch: () => void }) {
  const location = useLocation();
  const active =
    location.pathname.startsWith("/skill/")
      ? "/"
      : (["/packs", "/workflow", "/updates", "/about"].find((path) =>
          location.pathname.startsWith(path),
        ) ?? "/");

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_92%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-7 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-6 text-[0.95rem] md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={cn(
                "transition-colors hover:text-[var(--ink)]",
                active === item.to ? "text-[var(--ink)]" : "text-[var(--muted)]",
              )}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onSearch}
            className="flex h-9 items-center gap-2 rounded-md border border-[var(--line)] px-3 text-[0.9rem] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            aria-label="Open search"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <span className="hidden items-center gap-0.5 sm:flex">
              <span className="kbd">⌘</span>
              <span className="kbd">K</span>
            </span>
          </button>
          <a
            href="https://rakshak.dev"
            className="hidden px-2 text-[0.9rem] text-[var(--muted)] transition-colors hover:text-[var(--ink)] sm:inline"
            title="Rakshak D S: more projects"
          >
            rakshak.dev
          </a>
          <a
            href="https://github.com/rak1337/agent-skills"
            target="_blank"
            rel="noreferrer"
            className="grid h-9 w-9 place-items-center rounded-md border border-[var(--line)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
            aria-label="agent-skills on GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
      <nav
        className="flex gap-5 overflow-x-auto border-t border-[var(--line)] px-4 py-2.5 text-[0.9rem] md:hidden"
        aria-label="Primary mobile"
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "whitespace-nowrap transition-colors",
              active === item.to ? "text-[var(--ink)]" : "text-[var(--muted)]",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
