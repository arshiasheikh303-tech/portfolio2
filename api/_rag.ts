/**
 * Tiny RAG engine — no database, no extra API key.
 *
 * Knowledge comes from three places, all turned into "chunks":
 *   1. src/content/profile.ts   (bio, skills, contact…)
 *   2. src/content/projects.ts  (every project + case study)
 *   3. knowledge/*.md           (anything else you want the bot to know — add / edit / delete files freely)
 *
 * For each question we rank the chunks with BM25 (keyword relevance, same idea as a search engine)
 * and send only the best few to the LLM. Files starting with "_" are ignored.
 *
 * Upgrade path: swap `retrieve()` for an embeddings search (Voyage / OpenAI / Gemini) —
 * nothing else in the app has to change.
 */
import fs from "node:fs";
import path from "node:path";
import { profile } from "../src/content/profile.js";
import { projects, repoUrl } from "../src/content/projects.js";

export interface Chunk {
  source: string; // friendly label shown under answers, e.g. "faq" or "Project: AI Code Reviewer"
  text: string;
  tokens: string[];
  core?: boolean; // always-useful chunks, used as a fallback for greetings / vague questions
}

/* ───────────── text helpers ───────────── */
const STOP = new Set(
  "a an the and or but if of to in on at for with from by is are was were be been it its this that these those i you he she we they me my your our do does did have has had what which who how when where why can could would should will about tell please just so as any some more also".split(
    " ",
  ),
);

/** Words people use in questions → words that actually appear in the notes. Query side only. */
const SYNONYMS: Record<string, string[]> = {
  experience: ["project", "skill"],
  stack: ["skill", "tech"],
  tools: ["skill"],
  technologies: ["skill"],
  hire: ["available", "freelance", "contact"],
  hiring: ["available", "freelance", "contact"],
  available: ["availability", "freelance", "internship"],
  intern: ["internship", "looking"],
  job: ["looking", "internship", "available"],
  freelance: ["services", "availability"],
  reach: ["contact", "email"],
  email: ["contact"],
  whatsapp: ["contact"],
  github: ["repo", "contact"],
  repo: ["github", "repository"],
  run: ["setup", "install"],
  open: ["run", "setup"],
};

/** Irregular / equivalent verbs → one form, so "built", "made" and "created" all match "build". */
const NORMALIZE: Record<string, string> = { built: "build", made: "build", make: "build", created: "build", developed: "build", ran: "run" };

const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);

/** Question patterns that should ALWAYS pull in a given chunk, whatever the keyword score says. */
const FORCE: [RegExp, string][] = [
  [/\b(built|build|made|created|projects?|portfolio|work|worked)\b/i, "Projects overview"],
  [/\b(available|availability|freelance|hire|hiring|contact|email|whatsapp|reach|internship)\b/i, "Availability & contact"],
  [/\b(stack|skills?|tech|tools?|languages?|technologies)\b/i, "Skills"],
];
function tokenize(s: string, expand = false): string[] {
  const out: string[] = [];
  for (let raw of s.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    raw = NORMALIZE[raw] ?? raw;
    if (STOP.has(raw)) continue;
    out.push(stem(raw));
    if (expand) for (const x of SYNONYMS[raw] ?? []) out.push(stem(x));
  }
  return out;
}

/* ───────────── building chunks ───────────── */
const MAX_CHARS = 1000;

function make(source: string, text: string, core = false): Chunk {
  return { source, text, tokens: tokenize(`${source} ${text}`), core };
}

/** Split markdown by headings, then by paragraphs, keeping each chunk under ~1000 characters. */
function chunkMarkdown(source: string, md: string): Chunk[] {
  const out: Chunk[] = [];
  for (const section of md.split(/\n(?=#{1,3}\s)/)) {
    const lines = section.trim().split("\n");
    const heading = lines[0].startsWith("#") ? lines[0].replace(/^#+\s*/, "") : "";
    const body = (heading ? lines.slice(1) : lines).join("\n").trim();
    if (!body) continue;
    let buf = "";
    const flush = () => {
      if (buf.trim()) out.push(make(source, heading ? `${heading}\n${buf.trim()}` : buf.trim()));
      buf = "";
    };
    for (const para of body.split(/\n{2,}/)) {
      if (buf && buf.length + para.length > MAX_CHARS) flush();
      buf += (buf ? "\n\n" : "") + para;
    }
    flush();
  }
  return out;
}

function profileChunks(): Chunk[] {
  const p = profile;
  return [
    make("About me", `${p.name} — ${p.title}. ${p.bio} Looking for: ${p.lookingFor}`, true),
    make("Skills", Object.entries(p.skills).map(([g, s]) => `${g}: ${s.join(", ")}`).join("\n")),
    make(
      "Availability & contact",
      `Availability: ${p.availability}\nEmail: ${p.email}\nWhatsApp: ${p.whatsapp}\nGitHub: ${p.github}\nLinkedIn: ${p.linkedin}\nServices offered: ${p.services.join("; ")}`,
      true,
    ),
  ];
}

function projectChunks(): Chunk[] {
  const overview = projects.map((x) => `• ${x.title} — ${x.summary} (${x.tags.join(", ")}) Repo: ${repoUrl(x)}`).join("\n");
  const out = [make("Projects overview", `Projects I have built (all on GitHub):\n${overview}`, true)];
  for (const x of projects) {
    const c = x.caseStudy;
    out.push(
      make(
        `Project: ${x.title}`,
        [
          `${x.title} — ${x.summary}`,
          `Tech: ${x.tags.join(", ")}. Repo: ${repoUrl(x)}${x.demo ? ` Demo: ${x.demo}` : ""}`,
          `What it does: ${c.what} ${c.highlights.join("; ")}.`,
          `How it works: ${c.how.join("; ")}.`,
          `How to run it: ${c.run.join(" → ").replace("<repo-url>", repoUrl(x))}${c.runNote ? ` (${c.runNote})` : ""}`,
        ].join("\n"),
      ),
    );
  }
  return out;
}

function knowledgeChunks(): Chunk[] {
  const dir = path.join(process.cwd(), "knowledge");
  let files: string[] = [];
  try {
    files = fs.readdirSync(dir).filter((f) => /\.(md|txt)$/i.test(f) && !f.startsWith("_"));
  } catch {
    return []; // no folder yet → profile + projects still work
  }
  return files.flatMap((f) => chunkMarkdown(f.replace(/\.(md|txt)$/i, ""), fs.readFileSync(path.join(dir, f), "utf8")));
}

/* ───────────── index (built once per server start) ───────────── */
let index: { chunks: Chunk[]; df: Map<string, number>; avgLen: number } | null = null;

function load() {
  if (index) return index;
  const chunks = [...profileChunks(), ...projectChunks(), ...knowledgeChunks()];
  const df = new Map<string, number>();
  for (const c of chunks) for (const t of new Set(c.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLen = chunks.reduce((n, c) => n + c.tokens.length, 0) / Math.max(chunks.length, 1);
  index = { chunks, df, avgLen };
  return index;
}

/* ───────────── retrieval (BM25) ───────────── */
const K1 = 1.4;
const B = 0.75;

export function retrieve(query: string, k = 4): { chunks: Chunk[]; sources: string[] } {
  const { chunks, df, avgLen } = load();
  const q = [...new Set(tokenize(query, true))];
  const N = chunks.length;

  const picked = chunks
    .map((c) => {
      const tf = new Map<string, number>();
      for (const t of c.tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
      let score = 0;
      for (const t of q) {
        const f = tf.get(t);
        if (!f) continue;
        const n = df.get(t) ?? 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        score += (idf * (f * (K1 + 1))) / (f + K1 * (1 - B + (B * c.tokens.length) / avgLen));
      }
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.c);

  // Intent rules: "what have you built?" must include the projects list, etc.
  const forced = FORCE.filter(([re]) => re.test(query)).map(([, src]) => chunks.find((c) => c.source === src));
  for (const c of forced.reverse()) if (c) picked.unshift(...(picked.includes(c) ? [] : [c]));
  picked.splice(k + 1); // keep the list short (forced chunks may add one)

  // Greetings or vague questions match nothing — still give the model the basics.
  for (const c of chunks) {
    if (picked.length >= 2) break;
    if (c.core && !picked.includes(c)) picked.push(c);
  }
  return { chunks: picked, sources: [...new Set(picked.map((c) => c.source))] };
}

/** For tests / debugging: how many chunks were indexed and from where. */
export function indexStats() {
  const { chunks } = load();
  const bySource: Record<string, number> = {};
  for (const c of chunks) bySource[c.source] = (bySource[c.source] ?? 0) + 1;
  return { total: chunks.length, bySource };
}
