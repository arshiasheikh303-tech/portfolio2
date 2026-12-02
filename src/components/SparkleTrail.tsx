import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number; // ms remaining
  max: number;
  rot: number;
  spin: number;
  color: string;
  phase: number; // offsets the twinkle so stars don't pulse in sync
}

const COLORS = ["0,245,255", "57,255,154", "168,85,247", "255,255,255"]; // cyan, green, purple, white
const COLORS_LIGHT = ["0,150,190", "10,170,100", "130,60,230", "230,60,200"]; // deeper tones readable on a light page
const MAX_PARTICLES = 160;

/** Draw a 4-point twinkle star centred on 0,0. */
function star(ctx: CanvasRenderingContext2D, r: number) {
  const inner = r * 0.28;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    const rad = i % 2 === 0 ? r : inner;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Full-screen canvas that sprinkles twinkles wherever the cursor moves or a finger touches.
 * - pointer-events: none, so it never blocks clicks
 * - the animation loop only runs while particles are alive (no idle CPU)
 * - disabled entirely for prefers-reduced-motion
 */
export default function SparkleTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: Particle[] = [];
    let raf = 0;
    let last = 0;
    let lastX = -999;
    let lastY = -999;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const spawn = (x: number, y: number, n: number, burst = false) => {
      for (let i = 0; i < n && particles.length < MAX_PARTICLES; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = burst ? 0.05 + Math.random() * 0.18 : 0.02 + Math.random() * 0.07; // px per ms
        const max = 600 + Math.random() * 600;
        particles.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + 0.015, // slight downward drift
          size: 3 + Math.random() * (burst ? 7 : 5),
          life: max,
          max,
          rot: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.006,
          color: (document.documentElement.getAttribute("data-theme") === "light" ? COLORS_LIGHT : COLORS)[(Math.random() * COLORS.length) | 0],
          phase: Math.random() * Math.PI * 2,
        });
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const dark = document.documentElement.getAttribute("data-theme") !== "light";
      ctx.globalCompositeOperation = dark ? "lighter" : "source-over"; // additive glow on dark; plain on light (additive vanishes on white)

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        const t = p.life / p.max; // 1 → 0
        const twinkle = 0.65 + 0.35 * Math.sin(now / 90 + p.phase);
        const alpha = Math.min(1, t * 1.4) * twinkle;
        const r = p.size * (0.4 + 0.6 * t);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${p.color},${alpha})`;
        ctx.shadowColor = `rgba(${p.color},${alpha})`;
        ctx.shadowBlur = 10;
        star(ctx, r);
        ctx.restore();
      }

      ctx.globalCompositeOperation = "source-over";
      raf = particles.length ? requestAnimationFrame(frame) : 0;
      if (!raf) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const move = (x: number, y: number) => {
      // only spawn after the pointer has travelled a bit → an even trail instead of a clump
      if (Math.hypot(x - lastX, y - lastY) < 14) return;
      lastX = x;
      lastY = y;
      spawn(x, y, 2);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // touch is handled by touchmove (pointermove is cancelled when the page scrolls)
      move(e.clientX, e.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) move(t.clientX, t.clientY);
    };
    const onPointerDown = (e: PointerEvent) => spawn(e.clientX, e.clientY, 14, true); // tap / click burst
    const onVisibility = () => {
      if (document.hidden) {
        particles.length = 0;
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const onReduceChange = () => {
      if (reduce.matches) {
        particles.length = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onReduceChange);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onReduceChange);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] h-full w-full" />;
}
