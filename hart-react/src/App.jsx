import { useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { countAction } from "./metrics";
import PhotoCredits from "./components/PhotoCredits";
import Guide from "./components/Guide";
import { guide, archived, indexable, keyFromPath, pageByKey, pathFor, summaries } from "./site";
import { Header, Footer, ActionBar } from "./components/Shell";
import { HillProvider } from "./components/Hill";
import Home from "./components/Home";
import { ContentPage, Directory, NotFound } from "./components/ContentPage";

export function titleFor(key) {
  if (key === "index") return "Hart Ski Hill: community ski hill in Prince George";
  if (key === "credits") return "Photo and map credits · Hart Ski Hill";
  const page = key === guide.key ? guide : pageByKey[key];
  const name =
    page?.title || (key === "all-pages" ? "All pages" : "Page not found");
  return name + " · Hart Ski Hill";
}

// The page's description for search results: its one-line summary, or the
// note of a page kept for the record; other pages keep the site's own.
let siteDescription;
export function descriptionFor(key) {
  return summaries[key] || archived[key]?.note || null;
}

function PageRoute() {
  const key = keyFromPath(useLocation().pathname);
  const page = pageByKey[key];
  // `key` remounts the page so a new route never shows the last page's body.
  return page ? <ContentPage key={page.key} page={page} /> : <NotFound />;
}

export default function App() {
  const { pathname, search, hash } = useLocation();
  const key = keyFromPath(pathname);
  const main = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    countAction(key === "index" ? "home" : key);
    document.title = titleFor(key);
    const meta = document.querySelector('meta[name="description"]');
    if (!meta) return;
    siteDescription ??= document.head.dataset.description || meta.content;
    meta.content = descriptionFor(key) || siteDescription;
    const share = (field, text) =>
      document.querySelector('meta[property="og:' + field + '"]')?.setAttribute("content", text);
    share("title", document.title);
    share("description", meta.content);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.href = new URL(import.meta.env.BASE_URL + pathFor(key).slice(1), new URL(canonical.href).origin).href;
      share("url", canonical.href);
    }
    const robots = document.querySelector('meta[name="robots"]');
    if (indexable(key)) robots?.remove();
    else if (!robots) {
      const tag = document.createElement("meta");
      tag.name = "robots";
      tag.content = "noindex";
      document.head.appendChild(tag);
    }
  }, [key]);
  // After an in-app navigation, start at the top of the new page and move
  // keyboard focus to it, as a full page load would. Anchors (#…) are
  // scrolled to by the page once its content is in.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!hash) window.scrollTo(0, 0);
    if (!hash || !main.current?.contains(document.activeElement)) {
      main.current?.focus({ preventScroll: true });
    }
  }, [pathname]);
  // Old addresses ("/rates.html", "/news/x/index.html", trailing slashes)
  // redirect to the clean path, so existing links and bookmarks still work.
  if (pathname !== pathFor(key) && decodeURI(pathname) !== pathFor(key))
    return <Navigate replace to={{ pathname: pathFor(key), search, hash }} />;
  return (
    <HillProvider>
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/credits" element={<PhotoCredits />} />
          <Route path="/plan" element={<Guide />} />
          <Route path="/all-pages" element={<Directory />} />
          <Route path="*" element={<PageRoute />} />
        </Routes>
      </main>
      <Footer />
      <ActionBar />
    </HillProvider>
  );
}
