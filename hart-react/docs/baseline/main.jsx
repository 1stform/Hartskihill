import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-700.css";
import "./style.css";
import { currentKey, pageByKey } from "./site";
import { Header, Footer } from "./components/Shell";
import Home from "./components/Home";
import { ContentPage, Directory } from "./components/ContentPage";

const key = currentKey();
const page = pageByKey[key];
document.title =
  key === "index"
    ? "Hart Ski Hill · Prince George, BC"
    : (page?.title || (key === "all-pages" ? "All pages" : "Page not found")) +
      " · Hart Ski Hill";
function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        {key === "index" ? (
          <Home />
        ) : key === "all-pages" ? (
          <Directory />
        ) : page ? (
          <ContentPage page={page} />
        ) : (
          <section className="wrap directory">
            <h1>Page not found</h1>
            <a className="text-link" href="/all-pages.html">
              Browse all pages
            </a>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
