import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";
import { getProject } from "@/content/projects";
import { profile } from "@/content/profile";
import { useDocumentMeta } from "@/lib/useDocumentMeta";

export default function CaseStudy() {
  const { slug = "" } = useParams();
  const project = getProject(slug);

  useDocumentMeta(project ? `${project.title} — ${profile.name}` : "Not found", project?.summary ?? "Case study not found.");

  // JSON-LD CreativeWork for this project
  useEffect(() => {
    if (!project) return;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: project.summary,
      author: { "@type": "Person", name: profile.name },
      keywords: project.tags.join(", "),
    });
    document.head.appendChild(el);
    return () => {
      el.remove();
    };
  }, [project]);

  if (!project) {
    return (
      <div className="mx-auto max-w-xl px-5 pb-24 pt-40 text-center">
        <h1 className="text-3xl font-semibold">Case study not found</h1>
        <Link to="/#work" className="btn-primary mt-8">
          Back to work
        </Link>
      </div>
    );
  }
  return <CaseStudyLayout project={project} />;
}
