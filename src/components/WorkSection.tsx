import { ProjectCard } from "./ProjectCard";
import { Reveal } from "./Reveal";
import { projects } from "@/content/projects";

export function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <Reveal>
        <h2 id="work-title" className="text-3xl font-semibold sm:text-4xl">
          Selected work
        </h2>
        <p className="mt-3 max-w-xl text-muted">Real projects from my GitHub. Open one for a short write-up and how to run it yourself.</p>
      </Reveal>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Reveal delay={(i % 2) * 0.06} className="h-full">
              <ProjectCard project={p} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
