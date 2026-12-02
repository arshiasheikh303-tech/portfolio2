import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/projects";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/work/${project.slug}`}
      className="card group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-[0_0_30px_rgb(var(--accent)/0.25)] motion-reduce:hover:translate-y-0"
    >
      {/* cover: neon grid + a big emoji */}
      <div
        aria-hidden="true"
        className="relative grid aspect-[16/8] place-items-center overflow-hidden border-b border-line/15 bg-bg/60"
        style={{
          backgroundImage:
            "linear-gradient(rgb(var(--accent)/.08) 1px,transparent 1px),linear-gradient(90deg,rgb(var(--accent)/.08) 1px,transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      >
        <span className="text-6xl transition duration-300 group-hover:scale-110 motion-reduce:group-hover:scale-100">{project.emoji}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-xl font-semibold">{project.title}</h3>
        <p className="text-sm leading-relaxed text-muted">{project.summary}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-1" aria-label="Technologies">
          {project.tags.map((t) => (
            <li key={t} className="rounded-md bg-accent3/15 px-2 py-0.5 font-mono text-[11px] text-accent3">
              {t}
            </li>
          ))}
        </ul>
        <span className="inline-flex items-center gap-1 pt-1 text-sm font-medium text-accent">
          Read case study
          <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
