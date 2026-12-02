import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import Robot from "./Robot";
import { profile } from "@/content/profile";

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden px-5 pb-20 pt-32 sm:px-8 sm:pt-40">
      {/* drifting neon orbs — static when reduced motion is on */}
      <motion.div
        aria-hidden="true"
        className="absolute -left-20 top-10 -z-10 h-[360px] w-[360px] rounded-full bg-accent3/30 blur-[110px]"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 20, 0], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute right-0 top-24 -z-10 h-[320px] w-[320px] rounded-full bg-accent/25 blur-[110px]"
        animate={reduce ? undefined : { x: [0, -30, 0], y: [0, 30, 0], opacity: [0.45, 0.75, 0.45] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <div aria-hidden="true" className="absolute bottom-0 left-1/3 -z-10 h-[200px] w-[300px] rounded-full bg-accent2/15 blur-[100px]" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.35fr_1fr]">
        <div>
          <p className="neon-border mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs text-accent">
            <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent2" />
            {profile.title}
          </p>
          <h1 id="hero-title" className="neon-text max-w-3xl pb-1 text-5xl font-bold leading-[1.05] sm:text-7xl">
            {profile.tagline}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            Hi, I'm {profile.name}. Evaluated, cost-aware AI — with the trade-offs and the numbers to back it up.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#work" className="btn-primary">
              View work
            </a>
            <button type="button" className="btn-ghost" onClick={() => window.dispatchEvent(new Event("open-chat"))}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Chat with my AI twin
            </button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2 text-xs text-muted" aria-label="What I prove">
            {["Failure handling & cost control", "Trade-offs, explained", "Results with data — and limits"].map((t) => (
              <li key={t} className="rounded-full border border-line/20 px-3 py-1">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <Robot />
      </div>
    </section>
  );
}
