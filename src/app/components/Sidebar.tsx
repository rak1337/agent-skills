import { NavLink, Link } from "react-router-dom";
import { BookOpen, Compass, LayoutGrid, Package, RefreshCw, X, ArrowUpRight, Moon } from "lucide-react";
import { catalog } from "../lib/catalog";
import { cn } from "../lib/cn";
import { Logo } from "./Logo";
import { useLockBody } from "../lib/hooks";

const NAV = [
  { to: "/", label: "Atlas", icon: Compass, end: true },
  { to: "/library", label: "Index", icon: LayoutGrid, badge: String(catalog.stats.total) },
  { to: "/loadouts", label: "Loadouts", icon: Package, badge: String(catalog.profiles.length) },
  { to: "/refresh", label: "Refresh", icon: RefreshCw },
  { to: "/method", label: "Method", icon: BookOpen },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  useLockBody(open);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-[var(--line)] bg-[var(--paper-2)] px-4 py-5 transition-transform duration-300 lg:w-[252px] lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--line)] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="mt-8 flex flex-col gap-0.5" aria-label="Primary">
          {NAV.map(({ to, label, icon: Icon, badge, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[0.88rem] transition-colors",
                  isActive
                    ? "bg-[var(--card)] font-semibold text-[color:var(--ink)] shadow-[inset_2px_0_0_var(--cobalt)]"
                    : "text-[color:var(--muted)] hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)] hover:text-[color:var(--ink)]",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={cn("h-[17px] w-[17px]", isActive && "text-[color:var(--cobalt)]")} />
                  <span>{label}</span>
                  {badge && (
                    <span className="mono ml-auto text-[9px] text-[color:var(--muted)]">{badge}</span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-3.5">
            <div className="flex items-center justify-between">
              <span className="mono text-[8px] text-[color:var(--muted)]">Daily driver</span>
              <span className="mono text-[8px] text-[color:var(--saffron)]">
                {catalog.stats.defaultCount}/{catalog.stats.defaultCount}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-1" aria-hidden="true">
              {Array.from({ length: catalog.stats.defaultCount }).map((_, index) => (
                <span
                  key={index}
                  className="h-1.5 rounded-full"
                  style={{ background: index < 8 ? "var(--saffron)" : "var(--cobalt)" }}
                />
              ))}
            </div>
            <p className="mt-3 text-[0.78rem] leading-relaxed text-[color:var(--ink-2)]">
              The twelve skills installed by default, in one command.
            </p>
            <Link
              to="/loadouts"
              onClick={onClose}
              className="mt-3 inline-flex items-center gap-1 text-[0.75rem] font-medium text-[color:var(--cobalt)] hover:underline"
            >
              Open the loadout <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--line)] pt-3">
            <span className="inline-flex items-center gap-1.5 text-[0.75rem] text-[color:var(--muted)]">
              <Moon className="h-3.5 w-3.5" />
              Dark by design
            </span>
            <a
              href="https://agentskills.io/specification"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[0.75rem] text-[color:var(--muted)] hover:text-[color:var(--ink)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Spec
            </a>
          </div>
          <div className="mono text-[8px] leading-relaxed text-[color:var(--muted)]">
            v0.1 · updated {new Date(catalog.generatedAt).toLocaleDateString("en", { month: "short", day: "numeric" })}
          </div>
        </div>
      </aside>
    </>
  );
}
