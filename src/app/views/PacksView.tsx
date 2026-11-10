import { Link } from "react-router-dom";
import { catalog, profiles, skillsForProfile } from "../lib/catalog";
import { InstallCommand } from "../components/InstallCommand";

export function PacksView() {
  return (
    <div>
      <header className="border-b border-[var(--line)] pb-7 pt-8">
        <div className="mono text-[var(--muted)]">Install sets</div>
        <h1 className="display mt-2 text-5xl sm:text-6xl">Packs</h1>
        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--muted)]">
          A pack is a named subset of the catalog. It installs the same plain skills, with dependencies
          resolved. The default pack is always installed unless you choose another.
        </p>
      </header>

      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {profiles.map((profile, index) => {
          const list = skillsForProfile(profile.id);
          return (
            <section key={profile.id} className={`rounded-lg border border-[var(--line)] bg-[var(--card)] p-5 ${index < 2 ? "md:col-span-2" : ""}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[1.3rem] font-semibold tracking-[-0.02em]">{profile.name}</h2>
                <span className="text-[0.72rem] text-[var(--muted)]">{list.length} skills</span>
              </div>
              <p className="mt-1 max-w-3xl text-[0.84rem] leading-relaxed text-[var(--muted)]">
                {profile.description}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {list.map((skill) => (
                  <Link key={skill.id} to={`/skill/${skill.id}`} className="tag hover:border-[var(--line-strong)] hover:text-[var(--ink)]">
                    {skill.name}
                  </Link>
                ))}
              </div>
              <InstallCommand
                command={`./bin/agent-skills install -p ${profile.id} -g`}
                className="mt-4 w-full"
              />
            </section>
          );
        })}
      </div>

      {catalog.plugins.length > 0 && (
        <section className="mt-8 border-t border-[var(--line)] pt-6">
          <h2 className="text-[1.3rem] font-semibold tracking-[-0.02em]">Plugins</h2>
          <p className="mt-1 max-w-3xl text-[0.84rem] leading-relaxed text-[var(--muted)]">
            These only work as a whole plugin, so they are not vendored here. Install them with your
            harness&apos;s plugin command.
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {catalog.plugins.map((plugin) => (
              <article key={plugin.id} className="rounded-lg border border-[var(--line)] bg-[var(--card)] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-[1.1rem] font-semibold">{plugin.name}</h3>
                  <a href={plugin.url} target="_blank" rel="noreferrer" className="mono-lc text-[0.72rem] text-[var(--muted)] hover:text-[var(--ink)]">
                    {plugin.repo}
                  </a>
                </div>
                <p className="mt-1 text-[0.84rem] leading-relaxed text-[var(--muted)]">{plugin.summary}</p>
                {Object.entries(plugin.install).map(([agent, command]) => (
                  <div key={agent} className="mt-3">
                    <div className="text-[0.7rem] text-[var(--muted)]">{agent}</div>
                    <InstallCommand command={command} className="mt-1 w-full" />
                  </div>
                ))}
              </article>
            ))}
          </div>
        </section>
      )}

      <p className="py-6 text-[0.8rem] text-[var(--muted)]">
        Want the workflow instead of a pack?{" "}
        <Link to="/workflow" className="text-[var(--cobalt)] hover:underline">
          Read the workflow
        </Link>
        .
      </p>
    </div>
  );
}
