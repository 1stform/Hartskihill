// The prerender's entry (D-062). `npm run build` bundles this file for Node
// (vite build --ssr) and scripts/prerender.mjs calls it once per page, so
// every page is served as its own HTML file with its content, title and
// description in it, then the browser hydrates it (src/main.jsx).
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App, { descriptionFor, titleFor } from "./App";
import { PreloadedContent } from "./components/ContentPage";
import { pages, pathFor, indexable } from "./site";

export { descriptionFor, titleFor };

// Every address that gets its own file: the home page, All pages and each
// archived page. Unlisted pages still open (D-061), so they are written too;
// `listed` is false for them, so they stay out of the sitemap and carry
// noindex.
export const routes = [
  { key: "index", listed: true },
  { key: "plan", listed: true },
  { key: "credits", listed: false },
  { key: "all-pages", listed: true },
  ...pages
    .filter((p) => p.key !== "index")
    .map((p) => ({ key: p.key, listed: indexable(p.key) })),
].map((route) => ({ ...route, path: pathFor(route.key) }));

// The page's markup, as the browser's first render will draw it. `content`
// is the page's archived content (null for the home page and All pages).
export function render(key, content) {
  const base = import.meta.env.BASE_URL;
  const location = base + pathFor(key).slice(1);
  return renderToString(
    <PreloadedContent.Provider value={content ? { [key]: content } : null}>
      <StaticRouter basename={base} location={location}>
        <App />
      </StaticRouter>
    </PreloadedContent.Provider>,
  );
}
