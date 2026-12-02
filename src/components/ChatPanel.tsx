import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Send, X } from "lucide-react";
import { profile } from "@/content/profile";
import { RobotEmoji } from "./RobotEmoji";

type Msg = { role: "user" | "assistant"; content: string; sources?: string[] };

const CHIPS = ["What have you built?", "Are you available for freelance?", "Explain your RAG project", "What's your stack?"];
const MAX_LEN = 500; // keep in sync with api/chat.ts

export default function ChatPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: `Hi, I'm the AI version of ${profile.name}. Ask me about my projects, stack or availability.` },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [devStats, setDevStats] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    return () => abortRef.current?.abort();
  }, []);

  // keep newest message in view
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, busy]);

  const patchLast = (fn: (c: string) => string) =>
    setMessages((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, content: fn(x.content) } : x)));

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MAX_LEN);
      if (!text || busy) return;

      const userMsg: Msg = { role: "user", content: text };
      // session-only memory: last 10 turns, skipping our local greeting
      const history = [...messages.slice(1), userMsg].slice(-10);
      setMessages((m) => [...m, userMsg, { role: "assistant", content: "" }]);
      setInput("");
      setBusy(true);
      setDevStats(null);

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const t0 = performance.now();

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: ctrl.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          patchLast(() => data?.message ?? "Something went wrong on my end — please try again, or email me directly.");
          return;
        }

        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const events = buf.split("\n\n");
          buf = events.pop() ?? "";
          for (const ev of events) {
            if (!ev.startsWith("data: ")) continue;
            const d = JSON.parse(ev.slice(6));
            if (d.t) patchLast((c) => c + d.t);
            if (d.error) patchLast(() => d.error);
            if (d.sources) setMessages((m) => m.map((x, i) => (i === m.length - 1 ? { ...x, sources: d.sources } : x)));
            if (d.done && d.usage) {
              setDevStats(`${Math.round(performance.now() - t0)} ms · ${d.usage.input} in / ${d.usage.output} out tokens`);
            }
          }
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          patchLast(() => "I couldn't reach the server. Please try again in a moment.");
        }
      } finally {
        setBusy(false);
      }
    },
    [busy, messages],
  );

  // Esc closes; Tab is trapped inside the panel
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const f = panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), textarea, a[href], [tabindex]:not([tabindex="-1"])');
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const typing = busy && messages[messages.length - 1]?.content === "";

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Chat with the AI version of ${profile.name}`}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col border-line/15 bg-surface/80 backdrop-blur-xl sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[600px] sm:w-[400px] sm:rounded-3xl sm:border sm:shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-line/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-accent3/20 text-2xl">
            <RobotEmoji />
          </span>
          <div>
            <p className="font-display font-semibold">{profile.name}'s AI twin</p>
            <p className="text-xs text-muted">
              <span aria-hidden="true" className="mr-1 text-accent2">●</span>AI-generated · answers from my notes only
            </p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-full hover:bg-line/10">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <div ref={logRef} role="log" aria-live="polite" aria-label="Conversation" className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.map((m, i) =>
          m.content === "" ? null : (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex items-end justify-start gap-2"}>
              {m.role === "assistant" && (
                <span aria-hidden="true" className="mb-1 text-xl leading-none">
                  🤖
                </span>
              )}
              <div className="max-w-[85%]">
                <p
                  className={
                    "whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed " +
                    (m.role === "user" ? "bg-accent font-medium text-[#04101a]" : "border border-line/15 bg-bg/60")
                  }
                >
                  {m.content}
                </p>
                {m.sources && m.sources.length > 0 && (
                  <p className="mt-1 px-1 font-mono text-[10px] text-muted">📎 from: {m.sources.join(" · ")}</p>
                )}
              </div>
            </div>
          ),
        )}

        {typing && (
          <div className="flex items-end gap-2" role="status" aria-label="Typing">
            <span aria-hidden="true" className="mb-1 text-xl leading-none">🤖</span>
            <span className="flex gap-1 rounded-2xl border border-line/10 bg-bg/60 px-4 py-3">
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted motion-reduce:animate-none" style={{ animationDelay: `${d * 120}ms` }} />
              ))}
            </span>
          </div>
        )}

        {messages.length === 1 && (
          <ul className="flex flex-wrap gap-2 pt-2" aria-label="Suggested questions">
            {CHIPS.map((c) => (
              <li key={c}>
                <button type="button" onClick={() => send(c)} className="rounded-full border border-accent/40 px-3 py-1.5 text-xs text-accent transition hover:bg-accent/10">
                  {c}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {import.meta.env.DEV && devStats && <p className="px-5 pb-1 font-mono text-[11px] text-muted">dev · {devStats}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-line/10 p-4"
      >
        <label htmlFor="chat-input" className="sr-only">
          Your message
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          value={input}
          maxLength={MAX_LEN}
          rows={1}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Ask me anything about my work…"
          className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-line/15 bg-bg/60 px-3 py-2.5 text-sm"
        />
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="grid h-[42px] w-[42px] place-items-center rounded-xl bg-accent text-[#04101a] disabled:opacity-40">
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
