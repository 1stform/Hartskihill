import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
// The faces (Gabarito and Figtree) and the design kit load from index.html.
import "./style.css";
// The home page's own sheet (D-063); every rule in it sits under .hh.
import "./home.css";
import "./mountain.css";
import "./controls.css";
import "./calendar.css";
import "./hours.css";
import "./contact.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { PreloadedContent, loadPage, needsArchive } from "./components/ContentPage";
import { keyFromPath, pageByKey, pathFor } from "./site";

const base = import.meta.env.BASE_URL;
const root = document.getElementById("root");
const app = (
  <BrowserRouter basename={base}>
    <App />
  </BrowserRouter>
);

// The address inside the app ("/rates"), with the base path taken off.
function appPath() {
  const { pathname } = location;
  return pathname.startsWith(base) ? "/" + pathname.slice(base.length) : pathname;
}

// Each page is served as prerendered HTML (D-062); `data-route` on the root
// names the page it holds. The browser hydrates it when it is the page this
// address opens, with that page's content loaded first so the first render
// matches the HTML. Anything else draws the page fresh: the dev server, the
// not-found shell (404.html), a host that falls back to the home page's
// file, and All pages opened with a search in its address.
async function start() {
  const key = keyFromPath(appPath());
  const prerendered = root.dataset.route === key && root.hasChildNodes();
  if (!prerendered || (key === "all-pages" && location.search)) {
    root.replaceChildren();
    createRoot(root).render(app);
    return;
  }
  // An old address served by a page's file ("/rates.html") takes its clean
  // path before hydrating, so the app's redirect never runs over the HTML.
  const clean = pathFor(key);
  if (appPath() !== clean && decodeURI(appPath()) !== clean)
    history.replaceState(
      history.state,
      "",
      base + clean.slice(1) + location.search + location.hash,
    );
  const content = pageByKey[key] && needsArchive(key)
    ? await loadPage(key).catch(() => null)
    : null;
  hydrateRoot(
    root,
    <PreloadedContent.Provider value={content ? { [key]: content } : null}>
      {app}
    </PreloadedContent.Provider>,
  );
}

start();
