import { useEffect } from "react";
import { currentKey, pageByKey } from "./site";
import { Header, Footer } from "./components/Shell";
import Home from "./components/Home";
import { ContentPage, Directory, NotFound } from "./components/ContentPage";

export function titleFor(key) {
  if (key === "index") return "Hart Ski Hill · Prince George, BC";
  const page = pageByKey[key];
  const name =
    page?.title || (key === "all-pages" ? "All pages" : "Page not found");
  return name + " · Hart Ski Hill";
}

export default function App({ pageKey = currentKey() }) {
  const page = pageByKey[pageKey];
  useEffect(() => {
    document.title = titleFor(pageKey);
  }, [pageKey]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        {pageKey === "index" ? (
          <Home />
        ) : pageKey === "all-pages" ? (
          <Directory />
        ) : page ? (
          <ContentPage page={page} />
        ) : (
          <NotFound />
        )}
      </main>
      <Footer />
    </>
  );
}
