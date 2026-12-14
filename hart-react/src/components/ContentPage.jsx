import { Button, ChoiceGroup } from "./Button";
import { countAction } from "../metrics";
import { usePageAnchor } from "./usePageAnchor";
import { useSearch } from "./useSearch";
import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  archived,
  asset,
  donate,
  routeFor,
  email,
  phone,
  rentalStore,
  school,
  groupOf,
  groups,
  pathFor,
  sectionFor,
  sections,
  summaries,
} from "../site";
import { customModelFor } from "../pages";
import TicketEstimate, { EarlyBirdRates } from "./TicketEstimate";
import { useHill } from "./Hill";
import { Conditions, TodaySummary } from "./Hours";
import { Calendar } from "./Calendar";
import { getRateTable, withPrices } from "../rates";
import { PassShop, Pickup } from "./Booking";
import CustomPage from "../pages/CustomPage";
import SiteLink from "./SiteLink";
import PassComparison from "./PassComparison";
import { Rentals, Lessons } from "./VisitTools";
import Contact from "./Contact";
import { ClubStory } from "./Club";
import sponsors from "../content/sponsors.json";
import webpFor from "../media-webp.json";

// Logos drawn in white for dark grounds (flagged in sponsors.json) get a
// night ground wherever page content shows them.
const lightLogos = new Set(
  sponsors.filter((s) => s.darkBackground).map((s) => s.src),
);

const contentFiles = import.meta.glob(["../content/pages/*.json", "!../content/pages/rates.json"], {
  import: "default",
});
// Content already in hand, by page key: the prerender passes each page's
// content in so the page's HTML is written whole, and the browser passes the
// same content in before it hydrates that HTML, so its first render matches
// (D-062). Pages not in it load their content as before.
export const PreloadedContent = createContext(null);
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

// A table with a header row and four or more columns is stacked on a phone:
// each row becomes a block, each value under its column's name (D-061). The
// names come from the header row; the roles keep the table a table to
// assistive technology when CSS changes its display.
function headerCells(table) {
  const kidsOf = (n) => (n && typeof n !== "string" ? n.children || [] : []);
  const head = kidsOf(table).find((c) => c?.tag === "thead");
  if (!head) return null;
  const row = kidsOf(head).find((c) => c?.tag === "tr");
  const cells = kidsOf(row).filter(isCell).map(cellText);
  return cells.length >= 4 ? cells : null;
}

function actionIcon(href) {
  if (href === donate) return "heart";
  if (/\.pdf(?:$|[?#])/i.test(href)) return "file";
  if (href?.startsWith("mailto:")) return "mail";
  return routeFor(href) ? "next" : "external";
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
  const heads = tag === "table" ? headerCells(node) : ctx.heads;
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
  // The column each cell of a row stands in, for its label when stacked.
  let column = -1;
  const contents = children.map((child, i) => {
    if (tag === "tr" && isCell(child)) column += 1;
    return (
      <ContentNode
        key={i}
        node={child}
        ctx={{
          inLink: ctx.inLink || tag === "a",
          inTable,
          inBody: tag === "tbody" || (ctx.inBody && tag !== "thead"),
          nameCell: i === nameIndex,
          decorate: ctx.decorate,
          heads,
          label:
            tag === "tr" && isCell(child) && heads ? heads[column] : undefined,
        }}
      />
    );
  });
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
    case "img": {
      const img = (
        <img
          {...attrs}
          src={asset(attrs.src)}
          className={lightLogos.has(attrs.src) ? "light-logo" : undefined}
          loading="lazy"
          decoding="async"
        />
      );
      // The archive's file stays the image's address; a browser that reads
      // WebP fetches the smaller copy (scripts/webp.mjs, D-062). The picture
      // draws no box of its own, so layouts still see only the image.
      const webp = webpFor[attrs.src];
      return webp ? (
        <picture style={{ display: "contents" }}>
          <source type="image/webp" srcSet={asset(webp)} />
          {img}
        </picture>
      ) : (
        img
      );
    }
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
          <table
            className={heads ? "table-stack" : undefined}
            role={heads ? "table" : undefined}
          >
            {contents}
          </table>
        </div>
      );
    case "thead":
    case "tbody":
    case "tr":
      return createElement(
        tag,
        {
          ...attrs,
          className: [kind, extra].filter(Boolean).join(" ") || undefined,
          role: heads ? (tag === "tr" ? "row" : "rowgroup") : undefined,
        },
        contents,
      );
    case "a":
      // A link nested in another link (same mailto in four archived posts)
      // renders as its text inside the outer link (D-035).
      if (ctx.inLink) return <>{contents}</>;
      // Links to the site's own pages navigate inside the app (SiteLink).
      return kind === "button" ? (
        <Button as={SiteLink} primary icon={actionIcon(attrs.href)} {...attrs}>
          <span>{contents}</span>
        </Button>
      ) : <SiteLink {...attrs}>{contents}</SiteLink>;
    case "td":
    case "th": {
      const classes = [
        kind,
        extra,
        FIGURE.test(cellText(node)) && "figure",
        ctx.nameCell && "name-cell",
      ].filter(Boolean);
      const role = !ctx.heads
        ? undefined
        : !ctx.inBody
          ? "columnheader"
          : ctx.nameCell
            ? "rowheader"
            : "cell";
      return createElement(
        tag,
        {
          ...attrs,
          className: classes.join(" ") || undefined,
          role,
          "data-label": ctx.inBody && !ctx.nameCell ? ctx.label : undefined,
        },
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
// The head of every interior route: a breadcrumb, the title, one line on what
// the page holds, and the links of the page's section, so the next page is
// one step away on any screen (D-061). It replaces the Hart blue title band
// and the "At the hill" rail.
function VisitLinks({ pageKey }) {
  switch (pageKey) {
    case "pre-book-equipment":
      return <a href={rentalStore} onClick={()=>countAction("rental-checkout")}>Reserve equipment online</a>;
    case "rates":
      return (
        <>
          <a href="#price-list">All prices</a>
          <Link to="/rates#trip">Trip calculator</Link>
          <a href="#season-passes"><span className="pass-link"><span>How to buy a </span>season pass</span></a>
        </>
      );
    case "snow-school":
      return <a href={school} onClick={() => countAction("school-booking")}>Book a lesson</a>;
    case "hours":
      return (
        <>
          <a href="#schedule">Schedule</a>
          <a href="#report-title">Lift report</a>
          <a href="#weather">Weather</a>
        </>
      );
    case "rentals":
      return <>
        <Link to="/pre-book-equipment">Reserve equipment</Link>
        <Link to="/rentals#sizing-guide">Sizing guide</Link>
      </>;
    case "contact":
      return <>
        <a href={phone.href}>{phone.text}</a>
        <a href={"mailto:" + email}>{email}</a>
        <Link to="/contact#message">Write to us</Link>
        <Link to="/contact#lost">Lost &amp; found</Link>
      </>;
    default:
      return null;
  }
}

export function PageHeader({ title, pageKey, summary, group }) {
  const section = pageKey ? sectionFor(pageKey) : null;
  const links = <div className="visit-links"><VisitLinks pageKey={pageKey} /></div>;
  return (
    <header className={"page-head" + (["hours", "contact", "about"].includes(pageKey) ? " " + pageKey + "-head" : "")}>
      <div className="wrap">
        <nav className="crumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          {section ? (
            <>
              <span aria-hidden="true">/</span>
              <span>{section.title}</span>
            </>
          ) : (
            group && (
              <>
                <span aria-hidden="true">/</span>
                <Link
                  to={"/all-pages?group=" + encodeURIComponent(group)}
                >
                  {group}
                </Link>
              </>
            )
          )}
        </nav>
        <h1>{title}</h1>
        {pageKey === "hours" && <TodaySummary />}
        {summary && pageKey !== "hours" && pageKey !== "contact" ? (
          <div className="page-head__intro">
            <p className="page-head__lead">{summary}</p>
            {links}
          </div>
        ) : links}
      </div>
    </header>
  );
}

// A page that holds several news posts (the news page, a month of the
// archive) lists them: title, date and opening line, each linking to the post
// itself, instead of printing every post in full (D-061). What else the page
// holds (the archive's month links) follows the list.
const isPost = (n) => n && n.tag === "article" && n.kind === "post";
function postSummary(post) {
  const nodes = (post.children || []).filter((c) => c && typeof c !== "string");
  const heading = nodes.find((c) => c.tag === "h2");
  const link = (heading?.children || []).find((c) => c?.tag === "a");
  const date = nodes.find((c) => c.tag === "p" && /\d{1,2}\/\d{1,2}\/\d{4}/.test(cellText(c)));
  const body = nodes.find((c) => c.kind === "paragraph");
  let excerpt = body ? cellText(body) : "";
  if (excerpt.length > 220)
    excerpt = excerpt.slice(0, 220).replace(/\s+\S*$/, "") + "…";
  return {
    title: cellText(heading || ""),
    href: link?.href,
    date: date ? cellText(date) : "",
    excerpt,
  };
}
function NewsIndex({ nodes }) {
  const posts = nodes.filter(isPost).map(postSummary);
  const rest = nodes.filter((n) => !isPost(n));
  return (
    <>
      <ol className="news-list">
        {posts.map((post) => (
          <li key={post.href || post.title}>
            <h2>
              <SiteLink href={post.href}>{post.title}</SiteLink>
            </h2>
            {post.date && <p className="news-list__date">{post.date}</p>}
            {post.excerpt && <p>{post.excerpt}</p>}
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <div className="news-more">
          {rest.map((node, i) => (
            <ContentNode key={i} node={node} />
          ))}
        </div>
      )}
    </>
  );
}

export function NotFound() {
  return (
    <>
      <PageHeader title="Page not found" />
      <div className="wrap directory not-found">
        <p className="not-found-lead">
          We couldn’t find that page. It may have moved, or the address may
          have a typo.
        </p>
        <div className="not-found-actions">
          <Button primary icon="previous" to="/">Back to the home page</Button>
          <Link className="link" to="/all-pages">
            Browse all pages
          </Link>
        </div>
        <h2>{sections[0].title}</h2>
        <div className="directory-links">
          {sections[0].links.map(([key, text]) => (
            <Link to={pathFor(key)} key={key}>
              {text}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
// These pages use the club and bulletin components in place of the historical
// site copies. Keep the original models available to the archive renderer.
const visitorPages = {
  hours: Conditions,
  events: Calendar,
  about: ClubStory,
  "snow-school": Lessons,
};

function VisitorPage({ page, View }) {
  const { ready } = useHill();
  usePageAnchor(!["events", "hours"].includes(page.key) || ready);
  return (
    <>
      <PageHeader title={page.title} pageKey={page.key} summary={summaries[page.key]} group={groupOf(page)} />
      <div className="wrap interior is-custom">
        <View />
      </div>
    </>
  );
}

export function needsArchive(key) {
  return key !== "index" && !visitorPages[key];
}

export function loadPage(key) {
  if (key === "rates") return Promise.resolve(withPrices());
  const file = "../content/pages/" + key.replaceAll("/", "--") + ".json";
  const loader = contentFiles[file];
  return loader ? loader() : Promise.reject(new Error("No content for " + key));
}
export function ContentPage({ page, load }) {
  const View = visitorPages[page.key];
  if (View) return <VisitorPage page={page} View={View} />;
  return <ArchivePage page={page} load={load} Layout={page.key === "contact" ? Contact : CustomPage} />;
}

export function ArchivePage({ page, load = loadPage, Layout = CustomPage }) {
  const preloaded = useContext(PreloadedContent)?.[page.key];
  const initial = Array.isArray(preloaded) ? preloaded : null;
  const [source, setBlocks] = useState(initial);
  const hill = useHill();
  const blocks = useMemo(() => page.key === "rates" && source
    ? withPrices(source, hill.data.prices) : source, [page.key, source, hill.data.prices]);
  const [failed, setFailed] = useState(false);
  usePageAnchor(blocks);
  useEffect(() => {
    if (initial) return;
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
  }, [page.key, load, initial]);
  const checkout = page.key === "2627-rates";
  const booking = page.key === "pre-book-equipment";
  const model = blocks && !failed ? customModelFor(page.key, blocks) : null;
  const labels = useMemo(() => (blocks ? tableLabels(blocks) : null), [blocks]);
  const isIndex = blocks && blocks.filter(isPost).length > 1;
  return (
    <TableLabels.Provider value={labels}>
      <PageHeader
        title={page.title}
        pageKey={page.key}
        summary={summaries[page.key]}
        group={groupOf(page)}
      />
      <div className={model ? "wrap interior is-custom" : "wrap interior"}>
        {archived[page.key] && (
          <p className="archive-note" role="note">
            {archived[page.key].note}
            {archived[page.key].link && (
              <>
                {" "}
                <Link to={pathFor(archived[page.key].link[0])}>
                  {archived[page.key].link[1]}
                </Link>
                .
              </>
            )}
          </p>
        )}
        {page.key.startsWith("news") && <p className="archive-note">News archive · 2017–18. <Link to="/events">See upcoming events</Link>.</p>}
        {page.group === "Sponsors" && <p className="archive-note">Past season · <Link to="/#supporters">Current sponsors</Link> · <Link to="/about#sponsor">Partner with the club</Link></p>}
        {model && page.key === "rentals" && <Rentals />}
        {model && page.key === "rates" && (
          <>
            <PassComparison blocks={blocks} />
            <TicketEstimate blocks={blocks} />
            <EarlyBirdRates headers={headerCells(blocks[1])} />
          </>
        )}
        {checkout && blocks && <PassShop blocks={blocks} table={getRateTable(withPrices(undefined, hill.data.prices))} />}
        {booking && blocks && <Pickup />}
        {(checkout || booking) && blocks ? null : model ? (
          <Layout pageKey={page.key} model={model} />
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
            ) : isIndex ? (
              <NewsIndex nodes={blocks} />
            ) : (
              blocks.map((node, i) => <ContentNode key={i} node={node} />)
            )}
            {page.key === "photos" && (
              <figure className="hill-photo">
                <img
                  src={asset("/media/hart-winter.webp")}
                  alt="Skiers lining up at the tow at Hart Ski Hill"
                />
              </figure>
            )}
          </article>
        )}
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
  const {hits, limited, pending} = useSearch(query,group);
  useEffect(() => {
    if (!query.trim() || hits.length || limited || pending) return;
    const timer = setTimeout(() => countAction("empty-search"), 1000);
    return () => clearTimeout(timer);
  }, [query, group, hits.length, limited, pending]);
  function update(q, g) {
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (g !== "All pages") next.set("group", g);
    setParams(next, { replace: true });
  }
  return (
    <>
      <PageHeader title="All pages" />
      <div className="wrap directory">
        {/* The search and the categories: a rail beside the list on a desktop. */}
        <div className="directory-tools">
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
          <ChoiceGroup
            className="filters"
            label="Page categories"
            options={["All pages", ...groups].map(value => ({ value, label: value }))}
            value={group}
            onChange={value => update(query, value)}
          />
          {limited && <p>Archive unavailable. Showing topic matches.</p>}
          <p className="count" role="status">
            {hits.length} {hits.length === 1 ? "page" : "pages"}
          </p>
          <Link className="directory-credits" to="/credits">Photo and map credits</Link>
        </div>
        <div className="directory-results">
          {group === "Sponsors" && !query && (
            <p><Link to="/#supporters">See the current sponsors and community partners</Link></p>
          )}
          {groups.map((groupName) => {
            const rows = hits
              .filter((p) => groupOf(p) === groupName);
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
            <Button primary icon="reset" onClick={() => update("", "All pages")}>
              Clear filters
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
