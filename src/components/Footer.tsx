import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="border-t border-line/10 px-5 py-10 text-sm text-muted sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with React, TypeScript &amp; Vite.
        </p>
        <ul className="flex gap-4">
          <li>
            <a className="hover:text-fg" href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className="hover:text-fg" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
        </ul>
        <p>Last updated {profile.lastUpdated}</p>
      </div>
    </footer>
  );
}
