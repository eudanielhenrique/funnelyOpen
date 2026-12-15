/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Static SPA: no server, no SSR, no API routes needed — a hosted build
// (Vercel/Netlify/Cloudflare Pages, one command) is the whole deploy story.
export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2023",
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts", "api/**/*.test.ts"],
  },
});
