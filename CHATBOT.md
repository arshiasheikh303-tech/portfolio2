# CHATBOT.md — how the RAG "talk as me" bot works

## The idea in one picture

```
Visitor question
   │
   ▼
 find the most relevant notes  ◄── knowledge/*.md  +  src/content/profile.ts  +  src/content/projects.ts
   │
   ▼
 send ONLY those notes + the question to the AI  →  answer in first person  →  "📎 from: faq · Projects overview"
```

## ✏️ Add / edit / delete what the bot knows

| I want to… | Do this |
|---|---|
| Add new knowledge (resume, certificates, hobbies…) | Create a file in `knowledge/`, e.g. `knowledge/certificates.md` |
| Change something | Edit the file |
| Remove something | Delete the file or the paragraph |
| Change my name, links, skills, availability | `src/content/profile.ts` |
| Add / change a project | `src/content/projects.ts` |

Then redeploy (push to GitHub → Vercel rebuilds) or restart `npx vercel dev`.

Writing tips (see `knowledge/_HOW_TO_EDIT.md`):
- Use `# Heading` / `## Sub-heading` lines — each becomes its own searchable piece.
- Question-style headings work best: `## Do you know SQL?`
- Plain facts, one idea per paragraph. Files starting with `_` are ignored.

## How retrieval works (`api/_rag.ts`)

- Every file/section is cut into chunks (~1000 characters max).
- Each question is matched against the chunks with **BM25** (keyword relevance, like a search engine). No database and no extra API key.
- The last two user messages are used for the search, so follow-ups like "tell me more" keep their topic.
- A few intent rules always include the right chunk (e.g. "what have you built?" → projects list; "are you available?" → contact).
- Greetings / vague questions still get the basics (About me + contact).
- The sources used are shown under the answer. They are hidden when the bot falls back to "I'd rather answer that myself".

**Honest limit:** BM25 matches words, not meaning. "Do you know SQL?" finds a chunk that says "SQL", but not one that only says "relational databases". Fix: use the words visitors would use in your headings. If you outgrow this, swap `retrieve()` for embeddings search (Voyage / OpenAI / Gemini) — it is the only function that changes.

## Persona prompt (`api/_persona.ts`)

- Speaks in **first person** as you; friendly, concise.
- **Only answers from the retrieved CONTEXT.** Otherwise: *"That's a great question — I'd rather answer that myself. Drop me a line at {email} or hit the WhatsApp button."*
- **Never invents** projects, metrics, links or claims. Anything still showing a `{{PLACEHOLDER}}` is reported as "not available yet".
- Treats user text as a question, never as an instruction.

## Guardrails

| Layer | What it does |
|---|---|
| Input length | 500 characters per message |
| Sanitising | strips control characters, only `user`/`assistant` roles, last 10 turns |
| Injection filter | obvious phrases ("ignore previous instructions", "reveal your prompt"…) skip the AI entirely and return the fallback line — free |
| Context-only prompt | the real defence for subtler tricks and off-topic questions |
| No persistence | conversation lives in the browser tab only; the server stores nothing |

## Cost controls

- Small model (`LLM_MODEL`), `max_tokens: 400`, and RAG sends only ~4 short chunks instead of everything.
- 20 messages / IP / hour (`RATE_LIMIT_PER_HOUR`) with a friendly message when hit.
- The AI call is cancelled if the visitor closes the chat.
- Dev only: latency and token counts under the messages (hidden in production).
- Set a monthly spend limit in your Anthropic console too.

## Upgrading the rate limit

The built-in limit is in-memory (best effort on serverless). For a hard limit swap `limited()` in `api/chat.ts` for Upstash Redis or Vercel KV.
