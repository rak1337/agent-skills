import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandPalette } from "./CommandPalette";
import { useKeyboardShortcut, useTheme } from "../lib/hooks";
import { Logo } from "./Logo";
import { catalog } from "../lib/catalog";

const TITLES: Record<string, string> = {
  "/": "Atlas",
  "/library": "Index",
  "/loadouts": "Loadouts",
  "/refresh": "Refresh",
  "/method": "Method",
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const anchor = window.location.hash.split("#").filter(Boolean).pop();
    const target = anchor ? document.getElementById(anchor) : null;
    if (target) {
      window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  useEffect(() => {
    const segment = pathname.split("/").filter(Boolean)[0];
    const title = segment === "skill" ? "Skill" : (TITLES[`/${segment ?? ""}`] ?? "Atlas");
    document.title = `${title} · Skill Foundry`;
  }, [pathname]);
  return null;
}

function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--line)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-md">
            <Logo />
            <p className="mt-4 text-[0.86rem] leading-relaxed text-[color:var(--muted)]">
              Curated by hand. Updated by decision. Every skill has a source, a reason, and an
              exit.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-[0.8rem] sm:grid-cols-3">
            <Link to="/library" className="text-[color:var(--muted)] hover:text-[color:var(--ink)]">Index</Link>
            <Link to="/loadouts" className="text-[color:var(--muted)] hover:text-[color:var(--ink)]">Loadouts</Link>
            <Link to="/refresh" className="text-[color:var(--muted)] hover:text-[color:var(--ink)]">Refresh</Link>
            <Link to="/method" className="text-[color:var(--muted)] hover:text-[color:var(--ink)]">Method</Link>
            <a href="https://agentskills.io" target="_blank" rel="noreferrer" className="text-[color:var(--muted)] hover:text-[color:var(--ink)]">Spec</a>
            <a href="https://skills.sh" target="_blank" rel="noreferrer" className="text-[color:var(--muted)] hover:text-[color:var(--ink)]">skills.sh</a>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[var(--line)] pt-5 text-[0.7rem] text-[color:var(--muted)] sm:flex-row sm:items-center">
          <span className="mono text-[8px]">
            {catalog.stats.total} skills · {catalog.stats.sourceCount} sources · {catalog.stats.defaultCount} default
          </span>
          <span className="flex items-center gap-4">
            <span>{catalog.stats.safety.high} high-risk scans</span>
            <span className="flex items-center gap-1">
              <RefreshCw className="h-3 w-3" /> Manual by design
            </span>
            <span className="inline-flex items-center gap-1">Local first</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { theme, toggle } = useTheme();

  useKeyboardShortcut("k", () => setPaletteOpen((open) => !open), { meta: true });

  return (
    <div className="grain min-h-screen">
      <ScrollToTop />
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} theme={theme} onToggleTheme={toggle} />
      <div className="lg:pl-[252px]">
        <TopBar
          onMenu={() => setMenuOpen(true)}
          onSearch={() => setPaletteOpen(true)}
          theme={theme}
          onToggleTheme={toggle}
        />
        <main className="mx-auto max-w-[1400px] px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          <Outlet />
        </main>
        <Footer />
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
