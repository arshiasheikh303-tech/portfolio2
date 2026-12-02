import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";

const LINES = [
  `Hi! Welcome to ${profile.name}'s portfolio. I'm Robo, your neon guide 👋`,
  "Psst… move your cursor around. See the sparkles? ✨",
  "Tap me again and I'll wink. 😉",
  "Want details? Ask my AI twin — the chat button is bottom-right.",
];

/** Types text out letter by letter; shows it instantly when reduced motion is on. */
function useTyped(text: string) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOut(text);
      return;
    }
    setOut("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [text]);
  return out;
}

/**
 * Friendly SVG robot: waves + winks on load, blinks, and its eyes follow the cursor/finger.
 * Click/tap it to replay the wave+wink and hear the next line.
 */
export default function Robot() {
  const [line, setLine] = useState(0);
  const [run, setRun] = useState(0); // bumping this remounts the animated parts → replays wave & wink
  const typed = useTyped(LINES[line]);
  const eyes = useRef<SVGGElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  // pupils/eyes drift toward the pointer (max 5px) — direct DOM write, no re-renders
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const look = (x: number, y: number) => {
      const el = svg.current;
      const g = eyes.current;
      if (!el || !g) return;
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height * 0.35);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(5, d / 40);
      g.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
    };
    const onMove = (e: PointerEvent) => look(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => e.touches[0] && look(e.touches[0].clientX, e.touches[0].clientY);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouch);
    };
  }, []);

  const hello = () => {
    setRun((n) => n + 1);
    setLine((l) => (l + 1) % LINES.length);
  };

  return (
    <div className="relative mx-auto flex w-full max-w-[300px] flex-col items-center">
      {/* speech bubble */}
      <div
        role="status"
        aria-live="polite"
        className="robo-bubble neon-border relative mb-6 min-h-[4.5rem] w-full rounded-2xl bg-surface/90 px-4 py-3 text-sm leading-relaxed"
      >
        <span className="sr-only">{LINES[line]}</span>
        <span aria-hidden="true">{typed}</span>
        <span
          aria-hidden="true"
          className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-accent/50 bg-surface"
        />
      </div>

      <button
        type="button"
        onClick={hello}
        aria-label="Robo the robot — click to wave and hear another line"
        className="group rounded-3xl focus-visible:outline-offset-8"
      >
        <svg ref={svg} viewBox="0 0 240 290" className="robo-float h-auto w-[230px] overflow-visible" role="img" aria-label="A friendly cyberpunk robot waving and winking">
          <defs>
            <linearGradient id="robo-shell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e6e9ff" />
              <stop offset="0.55" stopColor="#a9b1ee" />
              <stop offset="1" stopColor="#6c63c9" />
            </linearGradient>
            <linearGradient id="robo-visor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#14093a" />
              <stop offset="1" stopColor="#060316" />
            </linearGradient>
            <filter id="robo-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ground glow */}
          <ellipse cx="120" cy="278" rx="62" ry="8" fill="rgb(0 245 255)" opacity="0.28" filter="url(#robo-glow)" />

          {/* antenna */}
          <line x1="120" y1="46" x2="120" y2="24" stroke="#a9b1ee" strokeWidth="4" strokeLinecap="round" />
          <circle className="robo-antenna" cx="120" cy="16" r="7" fill="#39ff9a" filter="url(#robo-glow)" />

          {/* legs */}
          <rect x="90" y="246" width="22" height="22" rx="9" fill="url(#robo-shell)" />
          <rect x="128" y="246" width="22" height="22" rx="9" fill="url(#robo-shell)" />

          {/* body */}
          <rect x="70" y="166" width="100" height="90" rx="36" fill="url(#robo-shell)" stroke="rgb(0 245 255)" strokeOpacity="0.6" strokeWidth="2" />
          <rect x="102" y="190" width="36" height="34" rx="11" fill="#0b0620" stroke="#a855f7" strokeWidth="2.5" />
          <path d="M120 197 l3.6 7.4 8 1.2 -5.8 5.6 1.4 8 -7.2 -3.8 -7.2 3.8 1.4 -8 -5.8 -5.6 8 -1.2z" fill="#39ff9a" filter="url(#robo-glow)" />

          {/* left arm (static) */}
          <g transform="rotate(14 55 182)">
            <rect x="44" y="176" width="22" height="56" rx="11" fill="url(#robo-shell)" />
            <circle cx="55" cy="236" r="12" fill="#a855f7" stroke="#e6e9ff" strokeWidth="2" />
          </g>

          {/* right arm — waves around the shoulder. key remounts it so a click replays the wave */}
          <g
            key={`arm-${run}`}
            className="robo-wave"
            style={{ transformBox: "view-box", transformOrigin: "185px 184px" }}
          >
            <g transform="rotate(-14 185 182)">
              <rect x="174" y="176" width="22" height="56" rx="11" fill="url(#robo-shell)" />
              <circle cx="185" cy="236" r="12" fill="#a855f7" stroke="#e6e9ff" strokeWidth="2" />
            </g>
          </g>

          {/* head */}
          <rect x="24" y="82" width="16" height="38" rx="8" fill="#00f5ff" filter="url(#robo-glow)" />
          <rect x="200" y="82" width="16" height="38" rx="8" fill="#00f5ff" filter="url(#robo-glow)" />
          <rect x="38" y="44" width="164" height="124" rx="56" fill="url(#robo-shell)" stroke="rgb(0 245 255)" strokeOpacity="0.7" strokeWidth="2.5" />
          <rect x="56" y="62" width="128" height="88" rx="40" fill="url(#robo-visor)" stroke="#a855f7" strokeOpacity="0.8" strokeWidth="2" />

          {/* eyes (wrapper moves to look at the pointer; inner shapes blink/wink) */}
          <g ref={eyes} style={{ transition: "transform 120ms ease-out" }}>
            <g key={`eyes-${run}`}>
              <ellipse className="robo-eye" cx="94" cy="104" rx="11" ry="15" fill="#00f5ff" filter="url(#robo-glow)" />
              <ellipse className="robo-eye-wink" cx="146" cy="104" rx="11" ry="15" fill="#00f5ff" filter="url(#robo-glow)" />
              <circle cx="98" cy="98" r="3.4" fill="#fff" opacity="0.9" />
              <circle cx="150" cy="98" r="3.4" fill="#fff" opacity="0.9" />
            </g>
          </g>

          {/* cheeks + smile */}
          <ellipse cx="78" cy="128" rx="8" ry="4.5" fill="#ff5fd2" opacity="0.65" />
          <ellipse cx="162" cy="128" rx="8" ry="4.5" fill="#ff5fd2" opacity="0.65" />
          <path d="M108 128 Q120 140 132 128" fill="none" stroke="#39ff9a" strokeWidth="4" strokeLinecap="round" filter="url(#robo-glow)" />
        </svg>
      </button>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-accent2">● system online</p>
    </div>
  );
}
