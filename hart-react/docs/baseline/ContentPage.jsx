import { createElement, useEffect, useState } from "react";
import { ChevronRight, Mountain, Search } from "lucide-react";
import { groups, pages, pathFor } from "../site";

const contentFiles = import.meta.glob("../content/pages/*.json", {
  import: "default",
});
function ContentNode({ node }) {
  if (typeof node === "string") return node;
  const { tag, children = [], kind, ...attrs } = node;
  const contents = children.map((child, i) => (
    <ContentNode key={i} node={child} />
  ));
  switch (tag) {
    case "columns":
      return <div className="content-columns">{contents}</div>;
    case "column":
      return <div>{contents}</div>;
    case "img":
      return <img {...attrs} loading="lazy" decoding="async" />;
    case "video":
      return (
        <video
          {...attrs}
          aria-label="Memorial Park film"
          controls
          preload="metadata"
        />
      );
    case "br":
      return <br />;
    case "table":
      return (
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Scrollable table"
        >
          <table>{contents}</table>
        </div>
      );
    case "a":
      return (
        <a {...attrs} className={kind === "button" ? "button dark" : undefined}>
          {contents}
        </a>
      );
    default:
      return createElement(tag, { ...attrs, className: kind }, contents);
  }
}
export function PageBanner({ title, group }) {
  return (
    <div className="page-banner">
      <div className="wrap">
        <nav className="crumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <ChevronRight size={14} />
          <a href={"/all-pages.html?group=" + encodeURIComponent(group)}>
            {group}
          </a>
        </nav>
        <h1>
          {title}
          <span>.</span>
        </h1>
      </div>
    </div>
  );
}
export function ContentPage({ page }) {
  const [blocks, setBlocks] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const file = "../content/pages/" + page.key.replaceAll("/", "--") + ".json";
    contentFiles[file]()
      .then((nodes) => {
        if (active) setBlocks(nodes);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [page.key]);
  useEffect(() => {
    if (blocks && location.hash)
      document
        .getElementById(decodeURIComponent(location.hash.slice(1)))
        ?.scrollIntoView();
  }, [blocks]);
  const related =
    page.group === "Visitor guide"
      ? [
          "hours",
          "rates",
          "rentals",
          "pre-book-equipment",
          "snow-school",
          "contact",
        ]
      : ["about", "events", "memorial-park", "news", "contact"];
  return (
    <>
      <PageBanner title={page.title} group={page.group} />
      <div className="wrap interior">
        <article className={"page-copy page-" + page.key.split("/")[0]}>
          {page.heading &&
            ![
              "news",
              "events",
              "rentals",
              "rates",
              "photos",
              "about",
              "snow-school",
              "hours",
              "reciprocals",
              "contact",
              "events1",
              "index",
            ].includes(page.key) &&
            !page.key.startsWith("news/") &&
            page.heading.toLowerCase() !== page.title.toLowerCase() && (
              <h2>{page.heading}</h2>
            )}
          {failed ? (
            <p>
              Page content could not be loaded.{" "}
              <a href={location.href}>Reload this page</a>.
            </p>
          ) : !blocks ? (
            <p role="status">Loading page…</p>
          ) : (
            blocks.map((node, i) => <ContentNode key={i} node={node} />)
          )}
          {page.key === "photos" && (
            <figure className="hill-photo">
              <img
                src="/media/hart-winter.webp"
                alt="Skiers lining up at the tow at Hart Ski Hill"
              />
              <figcaption>Hart Ski Hill, Prince George</figcaption>
            </figure>
          )}
        </article>
        <aside className="page-aside">
          <Mountain size={27} />
          <h2>At the hill</h2>
          {related
            .filter((k) => k !== page.key)
            .map((key) => (
              <a key={key} href={pathFor(key)}>
                {pages.find((p) => p.key === key).title}
              </a>
            ))}
          <a href="/all-pages.html">All pages</a>
        </aside>
      </div>
    </>
  );
}
export function Directory() {
  const params = new URLSearchParams(location.search);
  const [query, setQuery] = useState(params.get("q") || "");
  const [group, setGroup] = useState(
    groups.includes(params.get("group")) ? params.get("group") : "All pages",
  );
  const terms = query.trim().toLowerCase().split(/\s+/);
  const hits = pages.filter(
    (p) =>
      (group === "All pages" || group === p.group) &&
      terms.every((term) =>
        (p.title + " " + p.search).toLowerCase().includes(term),
      ),
  );
  function update(q, g) {
    setQuery(q);
    setGroup(g);
    const url = new URL(location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    if (g !== "All pages") url.searchParams.set("group", g);
    else url.searchParams.delete("group");
    history.replaceState(null, "", url);
  }
  return (
    <>
      <div className="page-banner">
        <div className="wrap">
          <p className="kicker">
            <span />
            Hart Ski Hill
          </p>
          <h1>
            All pages<span>.</span>
          </h1>
        </div>
      </div>
      <section className="wrap directory">
        <label htmlFor="search">Search site pages</label>
        <div className="search-box">
          <Search size={21} />
          <input
            id="search"
            type="search"
            autoFocus={location.hash === "#search"}
            placeholder="Search tickets, rentals, news…"
            value={query}
            onChange={(e) => update(e.target.value, group)}
          />
        </div>
        <div className="filters" aria-label="Page categories">
          {["All pages", ...groups].map((g) => (
            <button
              key={g}
              aria-pressed={g === group}
              onClick={() => update(query, g)}
            >
              {g}
            </button>
          ))}
        </div>
        <p className="count" role="status">
          {hits.length} {hits.length === 1 ? "page" : "pages"}
        </p>
        {groups.map((groupName) => {
          const rows = hits
            .filter((p) => p.group === groupName)
            .sort((a, b) => a.title.localeCompare(b.title));
          return (
            rows.length > 0 && (
              <section key={groupName}>
                <h2>{groupName}</h2>
                <div className="directory-links">
                  {rows.map((p) => (
                    <a href={pathFor(p.key)} key={p.key}>
                      {p.title}
                    </a>
                  ))}
                </div>
              </section>
            )
          );
        })}
        {!hits.length && (
          <button
            className="button dark"
            onClick={() => update("", "All pages")}
          >
            Clear filters
          </button>
        )}
      </section>
    </>
  );
}
