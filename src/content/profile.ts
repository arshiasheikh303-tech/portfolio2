/**
 * ✏️  EDIT THIS FILE — all personal info lives here. Components never hard-code it.
 * The chatbot reads this file too. Anything still showing {{LIKE_THIS}} is a placeholder.
 */
const githubUser = "{{GITHUB_USERNAME}}"; // ← your GitHub username, e.g. "iram-dev". Project links are built from this.

export const profile = {
  name: "Iram",
  title: "AI + Software Engineer",
  tagline: "I build production AI systems and the apps around them.",
  bio: "I'm a student and developer building Python AI/ML projects: RAG chatbots, tool-using agents and small apps that actually run.",
  lookingFor: "AI/ML internship opportunities and freelance projects.",
  availability: "Open to AI/ML internships & freelance", // shown in the status badge
  available: true, // flips the status badge colour
  photo: "", // e.g. "/me.jpg" (put the file in /public). Empty = placeholder.
  email: "{{EMAIL}}",
  whatsapp: "{{WHATSAPP_NUMBER_DIGITS_ONLY}}", // e.g. 923001234567
  githubUser,
  github: `https://github.com/${githubUser}`,
  linkedin: "{{LINKEDIN_URL}}",
  x: "{{X_URL}}",
  domain: "{{YOUR_DOMAIN}}",
  lastUpdated: "2026-12-02",
  services: [
    "Flutter apps (Android/iOS)",
    "Fast mobile-first websites",
    "AI workflow automations (customer replies, lead capture, drafting)",
  ],
  skills: {
    "AI / ML": ["LLM APIs (Anthropic, Groq)", "RAG", "Tool / function calling", "Prompt design", "Local LLMs (Ollama)"],
    Backend: ["Python", "FastAPI", "SQLite", "REST"],
    "Mobile (Flutter)": ["Dart", "Flutter"],
    Frontend: ["React", "TypeScript", "Tailwind CSS", "Streamlit"],
    "Tools": ["Git & GitHub", "Telegram bots", "Vercel"],
  } as Record<string, string[]>,
} as const;

export type Profile = typeof profile;
