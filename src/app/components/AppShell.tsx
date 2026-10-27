import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { CommandPalette } from "./CommandPalette";
import { useKeyboardShortcut } from "../lib/hooks";
import { catalog } from "../lib/catalog";
import { version } from "../../../package.json";

const TITLES: Record<string, string> = {
  "/": "Skills",
  "/packs": "Packs",
  "/workflow": "Workflow",
  "/updates": "Updates",
  "/about": "About",
};

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const anchor = window.location.hash.split("#").filter(Boolean).pop();
    const target = anchor ? document.getElementById(anchor) : null;
    if (target) {
      window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    const segment = pathname.split("/").filter(Boolean)[0];
    const title = segment === "skill" ? "Skill" : (TITLES[`/${segment ?? ""}`] ?? "Skills");
    document.title = `${title} · agent-skills`;
  }, [pathname]);
  return null;
}

function Footer() {
  return (
    <footer className="mt-12 border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-7 text-[0.84rem] text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span>agent-skills</span>
        <span>
          {catalog.stats.total} skills · {catalog.stats.sourceCount} sources · v{version} · Apache-2.0
        </span>
        <span>Selected and maintained by an AI agent. Not hand-curated.</span>
      </div>
    </footer>
  );
}

export function AppShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  useKeyboardShortcut("k", () => setPaletteOpen((open) => !open), { meta: true });

  return (
    <div className="min-h-screen">
      <ScrollToTop />
      <Header onSearch={() => setPaletteOpen(true)} />
      <main className="mx-auto max-w-5xl px-4 pb-8 sm:px-6">
        <Outlet />
      </main>
      <Footer />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
