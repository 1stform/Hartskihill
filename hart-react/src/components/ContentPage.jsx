import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { asset, groups, pages, pathFor } from "../site";
import { customModelFor } from "../pages";
import CustomPage from "../pages/CustomPage";
import SiteLink from "./SiteLink";
import { AboutLead } from "./Club";
import sponsors from "../content/sponsors.json";

// Logos drawn in white for dark grounds (flagged in sponsors.json) get a
// night ground wherever page content shows them.
const lightLogos = new Set(
  sponsors.filter((s) => s.darkBackground).map((s) => s.src),
);

const contentFiles = import.meta.glob("../content/pages/*.json", {
  import: "default",
});
// Whole-cell prices and times are set bold, with tabular figures (D-026).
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

// Each table's scroll region is a landmark and needs its own name: the first
// on a page is "Scrollable table", later ones are numbered.
const TableLabels = createContext(null);
function tableLabels(nodes, map = new Map()) {
  for (const n of nodes) {
    if (!n || typeof n === "string") continue;
    if (n.tag === "table")
      map.set(
        n,
        map.size ? "Scrollable table " + (map.size + 1) : "Scrollable table",
      );
    else tableLabels(n.children || [], map);
  }
  return map;
}

// Renders one archived content node. `ctx.decorate(node)` may return an extra
// class name for a node (custom layouts use it, e.g. closed hours rows); it
// never changes text, links or images.
export function ContentNode({ node, ctx = {} }) {
  const labels = useContext(TableLabels);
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
  // A list whose children are not list items (the news sidebar holds
  // headings and paragraphs) renders as a div, so the HTML stays valid; the
  // content JSON is unchanged (D-035).
  if (
    (tag === "ul" || tag === "ol") &&
    children.some((child) => typeof child !== "string" && child.tag !== "li")
  )
    return (
      <div
        {...attrs}
        className={["loose-list", kind, extra].filter(Boolean).join(" ")}
      >
        {contents}
      </div>
    );
  switch (tag) {
    case "columns":
      return <div className="content-columns">{contents}</div>;
    case "column":
      return <div>{contents}</div>;
    case "img":
      return (
        <img
          {...attrs}
          src={asset(attrs.src)}
          className={lightLogos.has(attrs.src) ? "light-logo" : undefined}
          loading="lazy"
          decoding="async"
        />
      );
    case "video":
      return (
        <video
          {...attrs}
          src={asset(attrs.src)}
          poster={asset(attrs.poster)}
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
          aria-label={labels?.get(node) || "Scrollable table"}
        >
          <table>{contents}</table>
        </div>
      );
    case "a":
      // A link nested in another link (same mailto in four archived posts)
      // renders as its text inside the outer link (D-035).
      if (ctx.inLink) return <>{contents}</>;
      // Links to the site's own pages navigate inside the app (SiteLink).
      return (
        <SiteLink
          {...attrs}
          className={kind === "button" ? "button button-dark" : undefined}
        >
          {contents}
        </SiteLink>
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
// The title band that opens every interior route. `group` adds the
// breadcrumb back to the home page and the page's category.
export function PageBanner({ title, group }) {
  return (
    <div className="page-banner on-blue">
      <div className="wrap">
        {group && (
          <nav className="crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to={"/all-pages?group=" + encodeURIComponent(group)}>
              {group}
            </Link>
          </nav>
        )}
        <h1>{title}</h1>
      </div>
    </div>
  );
}
export function NotFound() {
  return (
    <>
      <PageBanner title="Page not found" />
      <section className="wrap directory not-found">
        <p className="not-found-lead">
          We couldn’t find that page. It may have moved, or the address may
          have a typo.
        </p>
        <div className="not-found-actions">
          <Link className="button button-dark" to="/">
            Back to the home page
          </Link>
          <Link className="text-link" to="/all-pages">
            Browse all pages
          </Link>
        </div>
        <h2>Most visited</h2>
        <div className="directory-links">
          {["rates", "hours", "rentals", "snow-school", "events", "contact"].map(
            (key) => (
              <Link to={pathFor(key)} key={key}>
                {pages.find((p) => p.key === key).title}
              </Link>
            ),
          )}
        </div>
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
  const { hash } = useLocation();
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
  // Scroll to an anchor (e.g. /rentals#sizing-guide) once the content is in.
  useEffect(() => {
    if (blocks && hash)
      document
        .getElementById(decodeURIComponent(hash.slice(1)))
        ?.scrollIntoView();
  }, [blocks, hash]);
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
  const labels = useMemo(() => (blocks ? tableLabels(blocks) : null), [blocks]);
  return (
    <TableLabels.Provider value={labels}>
      <PageBanner title={page.title} group={page.group} />
      <div className={model ? "wrap interior is-custom" : "wrap interior"}>
        {model && page.key === "about" && <AboutLead />}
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
                  src={asset("/media/hart-winter.webp")}
                  alt="Skiers lining up at the tow at Hart Ski Hill"
                />
                <figcaption>Hart Ski Hill, Prince George</figcaption>
              </figure>
            )}
          </article>
        )}
        <aside className="page-aside">
          <h2>At the hill</h2>
          {related
            .filter((k) => k !== page.key)
            .map((key) => (
              <Link key={key} to={pathFor(key)}>
                {pages.find((p) => p.key === key).title}
              </Link>
            ))}
          <Link to="/all-pages">All pages</Link>
        </aside>
      </div>
    </TableLabels.Provider>
  );
}
export function Directory() {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  // The search and category live in the URL, so links such as a breadcrumb's
  // "/all-pages?group=Sponsors" update the list even on this page.
  const query = params.get("q") || "";
  const group = groups.includes(params.get("group"))
    ? params.get("group")
    : "All pages";
  const terms = query.trim().toLowerCase().split(/\s+/);
  const hits = pages.filter(
    (p) =>
      (group === "All pages" || group === p.group) &&
      terms.every((term) =>
        (p.title + " " + p.search).toLowerCase().includes(term),
      ),
  );
  function update(q, g) {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (g !== "All pages") next.set("group", g);
    setParams(next, { replace: true });
  }
  return (
    <>
      <PageBanner title="All pages" />
      <section className="wrap directory">
        <label htmlFor="search">Search site pages</label>
        <div className="search-box">
          <input
            id="search"
            type="search"
            autoFocus={hash === "#search"}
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
                    <Link to={pathFor(p.key)} key={p.key}>
                      {p.title}
                    </Link>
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
