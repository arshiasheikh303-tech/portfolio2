import { Reveal } from "./Reveal";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <Reveal className="grid gap-10 md:grid-cols-[280px_1fr]">
        <div className="card grid aspect-square place-items-center overflow-hidden">
          {profile.photo ? (
            <img src={profile.photo} alt={`Portrait of ${profile.name}`} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span className="px-6 text-center text-sm text-muted">Photo placeholder — set `photo` in content/profile.ts</span>
          )}
        </div>
        <div className="space-y-5">
          <h2 id="about-title" className="text-3xl font-semibold sm:text-4xl">
            About
          </h2>
          <p className="max-w-2xl text-lg leading-relaxed text-muted">{profile.bio}</p>
          <p className="max-w-2xl leading-relaxed">
            <strong className="text-accent">Looking for: </strong>
            {profile.lookingFor}
          </p>
          <p
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm",
              profile.available ? "border-accent2/50 text-accent2" : "border-line/20 text-muted",
            )}
          >
            <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", profile.available ? "bg-accent2 shadow-[0_0_8px_rgb(var(--accent2))]" : "bg-muted")} />
            {profile.availability}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
