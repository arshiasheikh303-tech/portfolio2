import { Reveal } from "./Reveal";
import { profile } from "@/content/profile";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <Reveal>
        <h2 id="skills-title" className="text-3xl font-semibold sm:text-4xl">
          Skills &amp; stack
        </h2>
      </Reveal>
      <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {Object.entries(profile.skills).map(([group, items]) => (
          <Reveal key={group}>
            <dt className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">{group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {items.map((s) => (
                  <li key={s} className="rounded-lg border border-line/10 px-3 py-1.5 text-sm">
                    {s}
                  </li>
                ))}
              </ul>
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
