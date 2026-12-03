import { createElement, useEffect, useState } from "react";
import { ChevronRight, Mountain as MountainIcon, Search } from "lucide-react";
import { Mountain, PatternLayer } from "./Mountain";
import { groups, pages, pathFor } from "../site";
import { customModelFor } from "../pages";
import CustomPage from "../pages/CustomPage";

const contentFiles = import.meta.glob("../content/pages/*.json", {
  import: "default",
});
// Whole-cell prices and times are set in Open Sans Bold (kit rule; D-026).
const FIGURE = /^(\$\d[\d,.]*|\d{1,2}:\d{2}\s?(am|pm))$/i;
function plainText(node) {
  if (typeof node === "string") return node;
  if (node.tag === "br") return " ";
  return (node.children || []).map(plainText).join("");
}
const isCell = (node) => node && (node.tag === "td" || node.tag === "th");
// The archive wraps some column layouts in table parts with no <table>
// (columns > tbody > tr > column). They render as divs so the HTML stays
// valid; the content JSON is unchanged (D-035).
const TABLE_PARTS = ["thead", "tbody", "tr", "td", "th"];
const cellText = (node) => plainText(node).replace(/\s+/g, " ").trim();

// Renders one archived content node. `ctx.decorate(node)` may return an extra
// class name for a node (custom layouts use it, e.g. closed hours rows); it
// never changes text, links or images.
export function ContentNode({ node, ctx = {} }) {
  if (typeof node === "string") return node;
  const { tag, children = [], kind, ...attrs } = node;
  const extra = ctx.decorate?.(node);
  const inTable = ctx.inTable || tag === "table";
  if (TABLE_PARTS.includes(tag) && !inTable) {
    // Orphan table parts carry no attributes in the archive (checked by
    // tests/unit/pages.test.jsx), so only their children need rendering.
    const contents = children.map((child, i) => (
      <ContentNode
        key={i}
        node={child}
        ctx={{ inLink: ctx.inLink, decorate: ctx.decorate }}
      />
    ));
    return <div className={"orphan-" + tag}>{contents}</div>;
  }
  // In a tbody row, the first non-empty cell holds the row's name (D-032).
  const nameIndex =
    tag === "tr" && ctx.inBody
      ? children.findIndex((child) => isCell(child) && cellText(child))
      : -1;
  const contents = children.map((child, i) => (
    <ContentNode
      key={i}
      node={child}
      ctx={{
        inLink: ctx.inLink || tag === "a",
        inTable,
        inBody: tag === "tbody" || (ctx.inBody && tag !== "thead"),
        nameCell: i === nameIndex,
        decorate: ctx.decorate,
      }}
    />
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
      // A link nested in another link (same mailto in four archived posts)
      // renders as its text inside the outer link (D-035).
      if (ctx.inLink) return <>{contents}</>;
      return (
        <a
          {...attrs}
          className={kind === "button" ? "button button-dark" : undefined}
        >
          {contents}
        </a>
      );
    case "td":
    case "th": {
      const classes = [
        kind,
        extra,
        FIGURE.test(cellText(node)) && "figure",
        ctx.nameCell && "name-cell",
      ].filter(Boolean);
      return createElement(
        tag,
        { ...attrs, className: classes.join(" ") || undefined },
        contents,
      );
    }
    default:
      return createElement(
        tag,
        {
          ...attrs,
          className: [kind, extra].filter(Boolean).join(" ") || undefined,
        },
        contents,
      );
  }
}
// One banner for every interior route. `group` renders the breadcrumb;
// `kicker` renders a short label instead; `period` keeps the trailing dot.
export function PageBanner({ title, group, kicker, period = true }) {
  return (
    <div className="page-banner pattern-range">
      <div className="wrap banner-layout">
        <div className="banner-text">
          {group ? (
            <nav className="crumb" aria-label="Breadcrumb">
              <a href="/">Home</a>
              <ChevronRight size={14} aria-hidden="true" />
              <a href={"/all-pages.html?group=" + encodeURIComponent(group)}>
                {group}
              </a>
            </nav>
          ) : (
            kicker && <p className="kicker label">{kicker}</p>
          )}
          <h1>
            {title}
            {period && <span>.</span>}
          </h1>
        </div>
        <Mountain className="banner-mark" />
      </div>
      <PatternLayer className="banner-range" />
    </div>
  );
}
export function NotFound() {
  return (
    <>
      <PageBanner title="Page not found" period={false} />
      <section className="wrap directory">
        <a className="text-link" href="/all-pages.html">
          Browse all pages
        </a>
      </section>
    </>
  );
}
export function loadPage(key) {
  const file = "../content/pages/" + key.replaceAll("/", "--") + ".json";
  const loader = contentFiles[file];
  return loader ? loader() : Promise.reject(new Error("No content for " + key));
}
export function ContentPage({ page, load = loadPage }) {
  const [blocks, setBlocks] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    load(page.key)
      .then((nodes) => {
        if (!active) return;
        // Content must be a list of nodes; anything else is a load failure
        // (D-047), never an endless "Loading" or a render error.
        if (Array.isArray(nodes)) setBlocks(nodes);
        else setFailed(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [page.key, load]);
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
  const model = blocks && !failed ? customModelFor(page.key, blocks) : null;
  return (
    <>
      <PageBanner title={page.title} group={page.group} />
      <div className={model ? "wrap interior is-custom" : "wrap interior"}>
        {model ? (
          <CustomPage pageKey={page.key} model={model} />
        ) : (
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
        )}
        <aside className="page-aside">
          <MountainIcon size={27} aria-hidden="true" />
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
      <PageBanner title="All pages" kicker="Hart Ski Hill" />
      <section className="wrap directory">
        <label htmlFor="search">Search site pages</label>
        <div className="search-box">
          <Search size={21} aria-hidden="true" />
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
            className="button button-dark"
            onClick={() => update("", "All pages")}
          >
            Clear filters
          </button>
        )}
      </section>
    </>
  );
}
