import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

/**
 * Dev-only: lets `npm run dev` serve /api/chat (normally a Vercel serverless function),
 * so the chatbot works locally without `vercel dev`. Reads LLM_API_KEY etc. from .env / .env.local.
 * Not used in production builds — Vercel runs api/chat.ts itself.
 */
function localApi(mode: string): Plugin {
  return {
    name: "local-api",
    apply: "serve",
    configureServer(server) {
      // make .env.local values visible to api/*.ts (process.env), without overriding real env vars
      const env = loadEnv(mode, process.cwd(), "");
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v;

      server.middlewares.use("/api/chat", async (req, res) => {
        try {
          // read + parse the JSON body (Vercel does this for us in production)
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const raw = Buffer.concat(chunks).toString("utf8");
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const r = req as any;
          try {
            r.body = raw ? JSON.parse(raw) : {};
          } catch {
            r.body = {};
          }

          // tiny shims for the VercelResponse helpers the handler uses
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const s = res as any;
          s.status = (code: number) => {
            res.statusCode = code;
            return s;
          };
          s.json = (obj: unknown) => {
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify(obj));
          };

          const mod = await server.ssrLoadModule("/api/chat.ts"); // re-loaded automatically when you edit it
          await mod.default(r, s);
        } catch (e) {
          console.error("[local-api] /api/chat failed:", e);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({ error: "server_error", message: "The chat hit an error — check the terminal for details." }));
          } else res.end();
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(mode)],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  build: {
    rollupOptions: {
      output: {
        // keep heavy libs out of the main bundle
        manualChunks: { motion: ["framer-motion"] },
      },
    },
  },
}));
