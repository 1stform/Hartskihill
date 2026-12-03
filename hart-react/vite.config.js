import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// One React app: index.html is the only HTML page. React Router handles every
// route, and Vite's dev and preview servers answer any path with index.html.
// BASE_PATH lets the same build run under a sub-path, such as GitHub Pages
// ("/Hartskihill/"); it defaults to the site root.
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react()],
});
