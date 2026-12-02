import { Link } from "react-router-dom";
import { ThemeToggle } from "./ThemeToggle";
import { profile } from "@/content/profile";

const links = [
  { href: "/#work", label: "Work" },
  { href: "/#skills", label: "Skills" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/10 bg-bg/70 backdrop-blur-md">
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" className="truncate font-display text-base font-semibold sm:text-lg">
          {profile.name}
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          <ul className="flex items-center gap-1 text-sm sm:gap-4">
            {links.map((l) => (
              <li key={l.href} className={l.label === "Skills" ? "hidden sm:block" : ""}>
                <Link to={l.href} className="rounded-md px-1.5 py-1 text-muted sm:px-2 transition hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
