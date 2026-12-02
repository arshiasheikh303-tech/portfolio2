import { useState, type FormEvent } from "react";
import { Github, Linkedin, Mail, MessageCircle } from "lucide-react";
import { Reveal } from "./Reveal";
import { profile } from "@/content/profile";

export function Contact() {
  const [sent, setSent] = useState(false);

  // Zero-backend form: opens the visitor's mail app with the message filled in.
  // Swap for a serverless endpoint later if you want in-page submission.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Portfolio enquiry from ${f.get("name")}`);
    const body = encodeURIComponent(`${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
      <Reveal className="grid gap-10 md:grid-cols-2">
        <div className="space-y-5">
          <h2 id="contact-title" className="text-3xl font-semibold sm:text-4xl">
            Let's talk
          </h2>
          <p className="max-w-md text-muted">
            For roles or freelance work: {profile.services.join("; ")}.
          </p>
          <div className="flex flex-wrap gap-3">
            <a className="btn-primary" href={`https://wa.me/${profile.whatsapp}`} target="_blank" rel="noreferrer">
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
            </a>
            <a className="btn-ghost" href={`mailto:${profile.email}`}>
              <Mail className="h-4 w-4" aria-hidden="true" /> Email
            </a>
          </div>
          <ul className="flex gap-4 text-sm text-muted">
            <li>
              <a className="inline-flex items-center gap-1.5 hover:text-fg" href={profile.github} target="_blank" rel="noreferrer">
                <Github className="h-4 w-4" aria-hidden="true" /> GitHub
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-1.5 hover:text-fg" href={profile.linkedin} target="_blank" rel="noreferrer">
                <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
              </a>
            </li>
            <li>
              <a className="hover:text-fg" href={profile.x} target="_blank" rel="noreferrer">
                X
              </a>
            </li>
          </ul>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          {(["name", "email"] as const).map((f) => (
            <div key={f}>
              <label htmlFor={`c-${f}`} className="mb-1 block text-sm capitalize">
                {f}
              </label>
              <input
                id={`c-${f}`}
                name={f}
                type={f === "email" ? "email" : "text"}
                required
                maxLength={120}
                className="w-full rounded-lg border border-line/15 bg-bg px-3 py-2 text-sm"
              />
            </div>
          ))}
          <div>
            <label htmlFor="c-message" className="mb-1 block text-sm">
              Message
            </label>
            <textarea id="c-message" name="message" required maxLength={1500} rows={4} className="w-full rounded-lg border border-line/15 bg-bg px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="btn-primary w-full">
            Send message
          </button>
          {sent && (
            <p role="status" className="text-sm text-muted">
              Opening your email app…
            </p>
          )}
        </form>
      </Reveal>
    </section>
  );
}
