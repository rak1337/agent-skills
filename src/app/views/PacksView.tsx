import { Link } from "react-router-dom";
import { profiles, skillsForProfile } from "../lib/catalog";
import { InstallCommand } from "../components/InstallCommand";

export function PacksView() {
  return (
    <div>
      <header className="border-b border-[var(--line)] pb-7 pt-8">
        <div className="mono text-[var(--muted)]">Install sets</div>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Packs</h1>
        <p className="mt-3 max-w-2xl text-[0.9rem] leading-relaxed text-[var(--muted)]">
          A pack is a named subset of the catalog. It installs the same plain skills, with dependencies
          resolved. The default pack is always installed unless you choose another.
        </p>
      </header>

      <div>
        {profiles.map((profile) => {
          const list = skillsForProfile(profile.id);
          return (
            <section key={profile.id} className="border-b border-[var(--line)] py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">{profile.name}</h2>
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
                command={`./bin/agent-skills install --profile ${profile.id} --global`}
                className="mt-3 max-w-xl"
              />
            </section>
          );
        })}
      </div>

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
