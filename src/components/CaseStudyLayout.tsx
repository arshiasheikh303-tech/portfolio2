import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { repoUrl, type Project } from "@/content/projects";

const isReal = (url?: string) => !!url && !url.includes("{{");

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="border-t border-line/15 py-8">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent2">{title}</h2>
      <div className="space-y-4 text-[15px] leading-relaxed">{children}</div>
    </section>
  );
}

/** Short case study: What it does → How it works → Run it yourself. Authors only supply content. */
export function CaseStudyLayout({ project }: { project: Project }) {
  const cs = project.caseStudy;
  const repo = repoUrl(project);
  const repoOk = isReal(repo);

  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-8">
      <Link to="/#work" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All work
      </Link>

      <header className="mb-8 space-y-4">
        <p className="text-5xl" aria-hidden="true">
          {project.emoji}
        </p>
        <h1 className="neon-text pb-1 text-4xl font-bold sm:text-5xl">{project.title}</h1>
        <p className="text-lg text-muted">{project.summary}</p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tags.map((t) => (
            <li key={t} className="rounded-md bg-accent3/15 px-2 py-0.5 font-mono text-xs text-accent3">
              {t}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 pt-2">
          {repoOk ? (
            <a className="btn-primary" href={repo} target="_blank" rel="noreferrer">
              <Github className="h-4 w-4" aria-hidden="true" /> View on GitHub
            </a>
          ) : (
            <span className="text-sm text-muted">GitHub link appears here once you set your username in content/profile.ts</span>
          )}
          {isReal(project.demo) && (
            <a className="btn-ghost" href={project.demo} target="_blank" rel="noreferrer">
              Live demo <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      <Block title="What it does">
        <p>{cs.what}</p>
        <ul className="list-disc space-y-1.5 pl-5 text-muted marker:text-accent">
          {cs.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </Block>

      <Block title="How it works">
        <ol className="list-decimal space-y-1.5 pl-5 text-muted marker:font-mono marker:text-accent3">
          {cs.how.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      </Block>

      <Block title="Run it yourself">
        <ol className="space-y-2">
          {cs.run.map((step, i) => (
            <li key={step} className="card flex gap-3 px-4 py-2.5 text-sm">
              <span className="font-mono text-accent">{i + 1}</span>
              <code className="break-words font-mono text-[13px]">{step.replace("<repo-url>", repoOk ? repo : "<repo-url>")}</code>
            </li>
          ))}
        </ol>
        {cs.runNote && <p className="text-sm text-muted">💡 {cs.runNote}</p>}
      </Block>
    </article>
  );
}
