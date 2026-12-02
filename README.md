# AI Engineer Portfolio — React + TypeScript

A "quiet tech" developer portfolio with case studies and a streaming **"talk as me"** chatbot.
**Stack:** React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion, and one Vercel serverless function (`/api/chat`) that does RAG over your own notes.

## Quick start

```bash
npm install
cp .env.example .env.local      # add your LLM_API_KEY
npm run dev                     # site only (chat needs the API — see below)
```

The chatbot calls `/api/chat`, a Vercel serverless function. Plain `vite` doesn't run those, so to test the chat locally use:

```bash
npx vercel dev
```

## Environment variables

| Name | Required | Purpose |
|---|---|---|
| `LLM_API_KEY` | yes | **Groq** key (`gsk_…`) or **Anthropic** key — provider is detected automatically (server-side only) |
| `LLM_PROVIDER` | no | Force `groq` or `anthropic` |
| `LLM_MODEL` | no | Defaults: Groq `openai/gpt-oss-20b`, Anthropic `claude-haiku-5-5` |
| `RATE_LIMIT_PER_HOUR` | no | Messages per IP per hour, default `20` |

## Deploy to Vercel

1. Push to GitHub.
2. In Vercel: **Add New → Project →** import the repo (framework preset: *Vite*).
3. Add the env vars above under **Settings → Environment Variables**.
4. Deploy. `vercel.json` already handles SPA routing and the `/api` route.

## How to edit content (no component changes needed)

| Want to change | Edit |
|---|---|
| Name, bio, links, skills, availability, **GitHub username** | `src/content/profile.ts` |
| Projects (title, summary, repo name, short case study, run steps) | `src/content/projects.ts` |
| **What the chatbot knows** (add / edit / delete) | files in `knowledge/` — see `CHATBOT.md` |
| Colours (cyan / green / purple) | `src/index.css` (`--accent`, `--accent2`, `--accent3`) |
| Robot's speech lines | `LINES` in `src/components/Robot.tsx` |
| Site title, OG tags, JSON-LD `Person` | `index.html` |
| Domain in sitemap/robots | `public/sitemap.xml`, `public/robots.txt` |

Search the repo for `{{` to find every placeholder still to fill. **First thing to do:** set `githubUser` at the top of `profile.ts` — the GitHub buttons on every project appear once it's set, and each project's `repoName` must match the real repository name.

**Add a project:** copy a block in `projects.ts`. The card, the `/work/<slug>` page and the chatbot's knowledge appear automatically. Add the URL to `public/sitemap.xml`.

## File tree

```
├── api/
│   ├── chat.ts            streaming SSE endpoint, rate limit, guardrails
│   ├── _rag.ts            retrieval (BM25) over knowledge/ + profile + projects
│   └── _persona.ts        first-person system prompt + retrieved context
├── knowledge/             ✏️ the chatbot's notes — add / edit / delete .md files
├── public/                robots.txt, sitemap.xml, (add og.png, me.jpg, covers/)
├── src/
│   ├── content/           ✏️ profile.ts, projects.ts
│   ├── components/        Hero, Nav, WorkSection, ProjectCard, MetricBadge,
│   │                      CaseStudyLayout, Robot, SparkleTrail, RobotEmoji, Skills, About,
│   │                      Contact, Footer, ThemeToggle, Reveal,
│   │                      ChatWidget (launcher) + ChatPanel (lazy-loaded)
│   ├── pages/             Home, CaseStudy
│   ├── lib/               utils (cn), useTheme, useDocumentMeta
│   ├── App.tsx  main.tsx  index.css
├── index.html  vercel.json  tailwind.config.js  vite.config.ts  tsconfig.json
```

## Lighthouse & accessibility notes

**What's built in**
- Semantic landmarks (`header`, `nav`, `main`, `footer`), a skip link, one `h1` per page, visible focus rings.
- Dark/light theme applied *before paint* (no flash), saved in `localStorage`, defaults to the system setting.
- `prefers-reduced-motion` respected (Framer Motion and CSS animations switch off).
- Chat: dialog role, focus moved in on open and back to the launcher on close, Tab trapped inside, `Esc` closes, messages in an `aria-live` log, full-screen sheet on phones.
- Heavy code is split out: the chat panel loads on hover/click, Framer Motion has its own chunk.

**Check before launch**
1. Run `npm run build && npm run preview`, then Lighthouse (mobile) in Chrome DevTools. Aim for 95+; the usual wins are real `og.png`, compressed cover images with `width`/`height`, and self-hosting fonts if the Google Fonts request shows up as render-blocking.
2. Contrast: the dark accent (`#6366F1`) on `#0B0D10` and the light accent (`#4F46E5`) pass AA for text. If you switch to teal, re-check small text in light mode.
3. Add real `alt` text to every cover/photo you add.

**Known limits (honest list)**
- This is a client-rendered SPA. Per-page `<title>`/description and JSON-LD are set in the browser, which Google handles, but some social scrapers won't see per-project Open Graph tags. If link previews matter, add pre-rendering (e.g. `vite-plugin-ssg`) or move to Next.js later.
- shadcn/ui is a copy-in library: I used its conventions (`cn()` helper, Tailwind tokens) and hand-built the few components needed. Run `npx shadcn@latest init` if you want more of its primitives.
- The in-memory rate limit is best effort across serverless instances (see `CHATBOT.md`).
