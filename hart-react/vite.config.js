import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// One React app: index.html is the only HTML page. React Router handles every
// route, and Vite's dev and preview servers answer any path with index.html.
export default defineConfig({ plugins: [react()] });
