import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { RobotEmoji } from "./RobotEmoji";

// The heavy panel is only downloaded when the visitor shows interest (hover/focus/click).
const loadPanel = () => import("./ChatPanel");
const ChatPanel = lazy(loadPanel);

/** Tiny launcher that stays in the main bundle. Also opens on a global "open-chat" event (used by the Hero CTA). */
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener("open-chat", h);
    return () => window.removeEventListener("open-chat", h);
  }, []);

  // small "Ask me!" nudge: appears after a few seconds, disappears on its own
  useEffect(() => {
    const show = setTimeout(() => setHint(true), 4000);
    const hide = setTimeout(() => setHint(false), 11000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    // return focus to where the user came from
    requestAnimationFrame(() => btn.current?.focus());
  }, []);

  return (
    <>
      {open && (
        <Suspense fallback={null}>
          <ChatPanel onClose={close} />
        </Suspense>
      )}
      {!open && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3">
          {hint && (
            <p
              aria-hidden="true"
              className="robo-bubble neon-border rounded-2xl bg-surface/95 px-3 py-2 text-sm"
            >
              Hi! Ask me anything 👋
            </p>
          )}
          <div className="relative">
            <span aria-hidden="true" className="chat-ping absolute inset-0 rounded-full bg-accent/60" />
            <button
              ref={btn}
              type="button"
              aria-label="Open chat with my AI twin"
              aria-haspopup="dialog"
              onPointerEnter={loadPanel}
              onFocus={loadPanel}
              onClick={() => {
                setHint(false);
                setOpen(true);
              }}
              className="relative grid h-14 w-14 place-items-center rounded-full text-3xl shadow-[0_0_24px_rgb(var(--accent)/0.6)] transition hover:scale-105 motion-reduce:hover:scale-100"
              style={{ background: "linear-gradient(135deg, rgb(var(--accent)), rgb(var(--accent3)))" }}
            >
              <RobotEmoji />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
