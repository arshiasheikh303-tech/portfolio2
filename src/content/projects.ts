/**
 * ✏️  EDIT THIS FILE — one entry per GitHub project. Order = order on the page.
 * The chatbot reads this file too, so whatever you write here, the bot can answer about.
 *
 * To add a project: copy one block, change the fields, done.
 * To remove one: delete its block.
 */
import { profile } from "./profile";

export interface Project {
  slug: string; // used in the page URL: /work/<slug>
  title: string;
  emoji: string; // shown on the card
  summary: string; // one line
  tags: string[];
  /** Just the repo's NAME on GitHub (the part after your username). Full link = github.com/<you>/<repoName> */
  repoName: string;
  demo?: string; // optional live-demo link
  caseStudy: {
    what: string; // what it does, 1–2 sentences
    highlights: string[]; // 2–4 short bullets
    how: string[]; // 3–4 short bullets: how it works
    run: string[]; // steps to open/run it. "<repo-url>" is replaced with the real link
    runNote?: string; // small tip under the steps
  };
}

/** Full GitHub link for a project. */
export const repoUrl = (p: Project) => `${profile.github}/${p.repoName}`;

const PY_SETUP = [
  "git clone <repo-url>.git",
  "cd into the folder, then: python -m venv .venv",
  "Activate it (Windows: .venv\\Scripts\\activate · Mac/Linux: source .venv/bin/activate)",
  "pip install -r requirements.txt",
];

export const projects: Project[] = [
  {
    slug: "customer-support-rag-chatbot",
    title: "Customer Support AI Chatbot (RAG)",
    emoji: "💬",
    summary: "A support chatbot that answers from a knowledge base instead of guessing.",
    tags: ["Python", "RAG", "LLM"],
    repoName: "Customer-Support-AI-chatbot-using-RAG",
    caseStudy: {
      what: "Customers ask questions in plain language. The bot looks up the relevant parts of the support documents first, then answers using only what it found.",
      highlights: ["Answers come from your own support documents", "Retrieval first, then generation — fewer made-up answers", "Written in Python"],
      how: [
        "Support documents are split into small chunks",
        "Chunks are indexed so the best matches can be found for each question",
        "The question + the best chunks go to the LLM, which writes the reply",
      ],
      run: [...PY_SETUP, "Add your API key to a .env file (see the repo README for the variable name)", "Start the app (command is in the repo README)"],
      runNote: "Tip: the repo README has the exact file names and commands.",
    },
  },
  {
    slug: "multi-document-rag-chatbot",
    title: "Multi-Document RAG Chatbot",
    emoji: "📚",
    summary: "Upload several PDFs and chat across all of them at once.",
    tags: ["Python", "RAG", "PDF"],
    repoName: "multi-doc-rag-chatbot",
    caseStudy: {
      what: "A follow-up to my simple single-PDF RAG chatbot. You upload multiple PDFs and ask one question that can be answered from any of them.",
      highlights: ["Works across many documents together", "Built as the next step after a simple RAG chatbot", "Written in Python"],
      how: [
        "Each PDF is read and split into chunks",
        "All chunks go into one searchable index, so documents are searched together",
        "The best matching chunks are sent to the LLM to write the answer",
      ],
      run: [...PY_SETUP, "Add your API key to a .env file (see the repo README)", "Start the app, then upload your PDFs and start chatting"],
      runNote: "Tip: the repo README has the exact start command.",
    },
  },
  {
    slug: "agent-with-tools",
    title: "AI Agent with Tools",
    emoji: "🛠️",
    summary: "An LLM agent that decides on its own when to search the web or use a calendar.",
    tags: ["Python", "Groq", "Tool calling", "SQLite"],
    repoName: "agent-with-tools",
    caseStudy: {
      what: "An agent built on a Groq LLM with tool (function) calling. Instead of only chatting, it can pick a tool, run it, and use the result in its answer.",
      highlights: ["Web search with DuckDuckGo", "A local SQLite calendar: add, list and delete events", "The model chooses which tool to use"],
      how: [
        "Each tool is described to the LLM (name, what it does, its inputs)",
        "The LLM replies with the tool it wants to call and the arguments",
        "My code runs the tool, sends the result back, and the LLM writes the final answer",
      ],
      run: [...PY_SETUP, "Add your Groq API key to a .env file", "Run the main script and try: “search for…” or “add a meeting tomorrow at 3pm”"],
      runNote: "Tip: the calendar is stored in a local SQLite file, so nothing leaves your computer except LLM calls.",
    },
  },
  {
    slug: "ai-code-reviewer",
    title: "AI Code Reviewer",
    emoji: "🧑‍💻",
    summary: "Paste your code, get a clear review back.",
    tags: ["Python", "Streamlit", "Anthropic API"],
    repoName: "ai-code-reviewer",
    caseStudy: {
      what: "A small Streamlit app. You paste code, it sends it to Claude through the Anthropic API, and you get a review written in Markdown.",
      highlights: ["Simple one-page Streamlit interface", "Review is formatted as readable Markdown", "Uses the Anthropic API"],
      how: ["You paste code into the text box", "The app sends it to the model with instructions for how to review", "The reply is shown on the page as formatted Markdown"],
      run: [...PY_SETUP, "Set your ANTHROPIC_API_KEY (in a .env file or your terminal)", "streamlit run app.py"],
      runNote: "Tip: if the file isn't called app.py, use the main file name from the repo.",
    },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
