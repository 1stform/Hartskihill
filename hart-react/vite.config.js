import { validatePublicConfig } from "./scripts/public-config.js";
import { catalogPlugin } from "./scripts/catalog-plugin.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// One React app. In development index.html is the only page and React Router
// handles every route; `npm run build` then writes each page as its own HTML
// file from the same app (scripts/prerender.mjs, D-062). The manifest tells
// the prerender which chunk holds each page's content.
// BASE_PATH lets the same build run under a sub-path, such as GitHub Pages
// ("/Hartskihill/"); it defaults to the site root.
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [
    react(),
    catalogPlugin(),
    {
      name: "hart-public-config",
      configResolved(config) {
        validatePublicConfig(config.env);
      },
    },
  ],
  build: { manifest: true },
});
