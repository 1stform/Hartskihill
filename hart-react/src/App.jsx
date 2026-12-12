import { useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Guide from "./components/Guide";
import { guide, archived, keyFromPath, pageByKey, pathFor, summaries } from "./site";
import { Header, Footer, ActionBar } from "./components/Shell";
import { startKit } from "./kit";
import { HillProvider } from "./components/Hill";
import Home, { HomeFooter, HomeHeader } from "./components/Home";
import { ContentPage, Directory, NotFound } from "./components/ContentPage";

export function titleFor(key) {
  if (key === "index") return "Hart Ski Hill: community ski hill in Prince George";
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
    document.title = titleFor(key);
    const meta = document.querySelector('meta[name="description"]');
    if (!meta) return;
    siteDescription ??= meta.getAttribute("content");
    meta.setAttribute("content", descriptionFor(key) || siteDescription);
  }, [key]);
  useEffect(() => startKit(), []);
  // After an in-app navigation, start at the top of the new page and move
  // keyboard focus to it, as a full page load would. Anchors (#…) are
  // scrolled to by the page once its content is in.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!hash) window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);
  // Old addresses ("/rates.html", "/news/x/index.html", trailing slashes)
  // redirect to the clean path, so existing links and bookmarks still work.
  if (pathname !== pathFor(key) && decodeURI(pathname) !== pathFor(key))
    return <Navigate replace to={{ pathname: pathFor(key), search, hash }} />;
  // The home page wears its own header and footer (D-063). The kit's header
  // stays mounted but hidden there: its script wires the phone menu once, when
  // the app starts, so it has to be in the page whichever page opens first.
  const home = key === "index";
  return (
    <HillProvider>
      {home && <HomeHeader />}
      <Header hidden={home} />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plan" element={<Guide />} />
          <Route path="/all-pages" element={<Directory />} />
          <Route path="*" element={<PageRoute />} />
        </Routes>
      </main>
      {home ? <HomeFooter /> : <Footer />}
      <ActionBar />
    </HillProvider>
  );
}
