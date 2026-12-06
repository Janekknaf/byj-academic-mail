import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // When running `wrangler pages dev` on :8788 alongside `vite`, proxy API calls.
    proxy: { "/api": "http://127.0.0.1:8788" },
  },
});
