import type { VercelRequest, VercelResponse } from "@vercel/node";
import { buildSystemPrompt, FALLBACK } from "./_persona.js";
import { retrieve } from "./_rag.js";

/* ───────────── Config ───────────── */
// Provider is auto-detected from the key: Groq keys start with "gsk_". Force it with LLM_PROVIDER=groq|anthropic.
const PROVIDER = process.env.LLM_PROVIDER ?? (process.env.LLM_API_KEY?.startsWith("gsk_") ? "groq" : "anthropic");
const MODEL = process.env.LLM_MODEL ?? (PROVIDER === "groq" ? "openai/gpt-oss-20b" : "claude-haiku-5-5"); // llama-3.1-8b-instant was shut down by Groq on 2026-08-16
const REASONING = PROVIDER === "groq" && MODEL.startsWith("openai/gpt-oss");
const MAX_LEN = 500; // chars per message (keep in sync with ChatPanel.tsx)
const MAX_TURNS = 10; // session memory sent to the model
const MAX_OUTPUT_TOKENS = 400; // hard cost ceiling per reply
const LIMIT = Number(process.env.RATE_LIMIT_PER_HOUR ?? 20);
const WINDOW_MS = 60 * 60 * 1000;

/* ───────────── Rate limit (per IP) ─────────────
 * In-memory: fine for a portfolio, but serverless instances don't share memory, so the limit
 * is "best effort". For a hard limit use Upstash Redis / Vercel KV (see CHATBOT.md). */
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return recent.length > LIMIT;
}

/* ───────────── Guardrails ───────────── */
// Obvious prompt-injection / persona-hijack phrases. Not bulletproof — the system prompt and
// the "context only" rule are the real defence; this just saves cost on the clumsy attempts.
const INJECTION =
  /(ignore|disregard|forget)\s+(all\s+|any\s+|your\s+|the\s+)?(previous|prior|above|earlier)?\s*(instructions|rules|prompt)|reveal\s+(your\s+)?(system\s+)?prompt|you\s+are\s+now\b|act\s+as\s+(?!me)|developer\s+mode|jailbreak|<\/?system>/i;

type Msg = { role: "user" | "assistant"; content: string };

function clean(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, MAX_LEN);
}

function sanitize(body: unknown): Msg[] | null {
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw)) return null;
  const msgs: Msg[] = raw
    .filter((m): m is Msg => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: clean(m.content) }))
    .filter((m) => m.content)
    .slice(-MAX_TURNS);
  while (msgs.length && msgs[0].role !== "user") msgs.shift(); // API requires a user turn first
  return msgs.length && msgs[msgs.length - 1].role === "user" ? msgs : null;
}

/* ───────────── Handler ───────────── */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });

  const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "unknown").split(",")[0].trim();
  if (limited(ip)) {
    return res.status(429).json({
      error: "rate_limited",
      message: `You've reached the chat limit for now (${LIMIT} messages/hour). Please email me instead — I'd love to hear from you!`,
    });
  }

  const messages = sanitize(req.body);
  if (!messages) return res.status(400).json({ error: "bad_request", message: "Please send a short text question." });

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "not_configured", message: process.env.NODE_ENV === "production" ? "The chat isn't configured yet." : "Chat isn't configured: add LLM_API_KEY=... to a .env.local file in the project folder, then restart npm run dev." });

  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  const send = (o: unknown) => res.write(`data: ${JSON.stringify(o)}\n\n`);

  // Clumsy injection attempt → answer with the fallback line, no LLM call, no cost.
  if (INJECTION.test(messages[messages.length - 1].content)) {
    send({ t: FALLBACK });
    send({ done: true, usage: { input: 0, output: 0 } });
    return res.end();
  }

  // RAG: find the notes most relevant to this question (last 2 user turns, so follow-ups keep their topic)
  const query = messages.filter((m) => m.role === "user").slice(-2).map((m) => m.content).join(" ");
  const { chunks, sources } = retrieve(query);

  const ctrl = new AbortController();
  req.on("close", () => ctrl.abort()); // visitor closed the panel → stop paying for tokens

  try {
    const system = buildSystemPrompt(chunks);
    const upstream =
      PROVIDER === "groq"
        ? // Groq speaks the OpenAI chat-completions format
          await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            signal: ctrl.signal,
            headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: MODEL,
              // gpt-oss models "think" first and thinking tokens count toward the limit → give room, keep thinking short
              max_tokens: REASONING ? MAX_OUTPUT_TOKENS + 400 : MAX_OUTPUT_TOKENS,
              ...(REASONING ? { reasoning_effort: "low" } : {}),
              messages: [{ role: "system", content: system }, ...messages],
              stream: true,
            }),
          })
        : await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            signal: ctrl.signal,
            headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
            body: JSON.stringify({ model: MODEL, max_tokens: MAX_OUTPUT_TOKENS, system, messages, stream: true }),
          });

    if (!upstream.ok || !upstream.body) {
      // visible in the terminal / Vercel logs (never includes the key): e.g. 401 = wrong key, 429 = provider rate limit
      const detail = (await upstream.text().catch(() => "")).slice(0, 300);
      console.error(`[chat] ${PROVIDER} returned ${upstream.status}: ${detail}`);
      send({
        error:
          process.env.NODE_ENV === "production"
            ? "I'm having trouble thinking right now — please try again, or email me directly."
            : `[dev] ${PROVIDER} returned ${upstream.status}: ${detail}`, // only shown while developing
      });
      return res.end();
    }

    const reader = upstream.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let input = 0;
    let output = 0;
    let answer = "";

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const ev = JSON.parse(line.slice(6));
          // Groq / OpenAI-style chunk
          const g = ev.choices?.[0]?.delta?.content;
          if (typeof g === "string" && g) {
            answer += g;
            send({ t: g });
          }
          const u = ev.usage ?? ev.x_groq?.usage;
          if (u?.prompt_tokens !== undefined) {
            input = u.prompt_tokens ?? input;
            output = u.completion_tokens ?? output;
          }
          // Anthropic-style events
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") {
            answer += ev.delta.text;
            send({ t: ev.delta.text });
          } else if (ev.type === "message_start") input = ev.message?.usage?.input_tokens ?? 0;
          else if (ev.type === "message_delta") output = ev.usage?.output_tokens ?? output;
        } catch {
          /* ignore keep-alive / partial lines */
        }
      }
    }
    // Show sources only when the bot actually answered from them (not when it used the fallback line)
    if (answer && !answer.includes("I'd rather answer that myself")) send({ sources });
    send({ done: true, usage: { input, output } });
  } catch (e) {
    if ((e as Error).name !== "AbortError") send({ error: "Connection hiccup — please try again." });
  }
  res.end();
}
