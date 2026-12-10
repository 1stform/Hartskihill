import pages from "./content/catalog.json";

export { pages };
// Pages live at clean paths ("/rates", "/news/welcome-jess"). React Router
// handles every route inside the one app; nothing is copied per page.
export const pathFor = (key) => (key === "index" ? "/" : "/" + key);
// The served URL of a file in public/ ("/media/x.png"). Content keeps
// root paths; this adds the base path when the site runs under a sub-path
// (GitHub Pages). Other URLs pass through unchanged.
export const asset = (url) =>
  typeof url === "string" && url.startsWith("/") && !url.startsWith("//")
    ? import.meta.env.BASE_URL + url.slice(1)
    : url;
// The page key for a URL path. Old ".html" addresses from the previous site
// map to the same key, and App redirects them to the clean path.
export function keyFromPath(pathname) {
  let path;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    path = pathname;
  }
  return (
    path
      .replace(/^\/+|\/+$/g, "")
      .replace(/(^|\/)index\.html$/, "")
      .replace(/\.html$/, "") || "index"
  );
}
// For a link found in page content: the in-app route it points to, or null
// when it leaves the app (other sites, mail, phone, files in /media).
export function routeFor(href) {
  if (typeof href !== "string" || !href.startsWith("/") || href.startsWith("//"))
    return null;
  const match = href.match(/^([^?#]*)(.*)$/);
  const [, pathname, rest] = match;
  if (/^\/(media|brand|assets)\//.test(pathname)) return null;
  const key = keyFromPath(pathname);
  const known = key === "index" || key === "all-pages" || key in pageByKey;
  return known ? pathFor(key) + rest : null;
}
// The way to the hill: a map search for the street, never coordinates or a
// route (the design kit's map rule; D-060).
export const directions =
  "https://www.openstreetmap.org/search?query=3740%20Winslow%20Crescent%2C%20Prince%20George";
// The club's real address and phone, kept exactly as the club gives them.
export const address = { street: "3740 Winslow Crescent", town: "Prince George, BC" };
export const phone = { text: "250-962-8006", href: "tel:+12509628006" };
export const email = "manager@hartskihill.com";
// The site's one main action, word for word in the header, the hero, the
// close and the phone bar.
export const mainAction = { label: "Buy tickets and passes", to: "/rates" };
export const donate =
  "https://checkout.square.site/merchant/ML52P9BRBGM6W/checkout/DNLZ4ZOUNHYC2VFIZRXIMEEQ";
export const groups = [
  "Visitor guide",
  "The hill",
  "News archive",
  "Sponsors",
  "Archive",
];
export const pageByKey = Object.fromEntries(
  pages.map((page) => [page.key, page]),
);

// The site's map, in one place (D-061). The header's panel, the footer, the
// section links under an inner page's title and the not-found page all read
// it, so a page is added or renamed here once.
export const sections = [
  {
    id: "visit",
    title: "Plan your visit",
    links: [
      ["rates", "Tickets & passes"],
      ["hours", "Hill hours"],
      ["snow-school", "Lessons"],
      ["rentals", "Rentals"],
      ["pre-book-equipment", "Pre-book equipment"],
      ["reciprocals", "Reciprocal hills"],
      ["contact", "Getting here"],
    ],
  },
  {
    id: "club",
    title: "The club",
    links: [
      ["about", "About the club"],
      ["events", "Events"],
      ["memorial-park", "Memorial Park"],
      ["news", "Club news"],
      ["auction", "Auction"],
    ],
  },
];
// The section a page belongs to, for its section links and breadcrumb.
export function sectionFor(key) {
  const base = key.split("/")[0];
  return sections.find((s) => s.links.some(([k]) => k === base)) || null;
}

// One line under an inner page's title, saying what the page holds. Each is
// drawn from the page's own content; it is also the page's meta description.
export const summaries = {
  rates:
    "Day ticket and season pass prices for 2026/27. Season passes are bought online once you accept the exclusion of liability.",
  hours:
    "Opening times for the 2025/26 holidays and the rest of the season. Hours and dates are subject to change.",
  "snow-school":
    "Ski and snowboard lessons are booked with the Hart Snow School. School District 57 programs have their own form.",
  rentals:
    "Ski and snowboard rentals, the sizing guide and what to enter when you book online. Renters under 18 need a parent or guardian to sign.",
  "pre-book-equipment":
    "Pre-book and prepay rental equipment online 24 hours ahead for a faster pickup.",
  reciprocals:
    "Hills in British Columbia, Alberta, Yukon, Saskatchewan and Manitoba with a reciprocal arrangement. Contact each hill for details.",
  contact:
    "The club’s mailing and street addresses, phone and email, and its board of directors.",
  about:
    "The not-for-profit club that has run the hill for 57 years.",
  events:
    "Fundraisers, live music, instructor courses and holiday days at the hill.",
  "memorial-park":
    "The Thea May Palmer Memorial Park on Crown Drive, and the people who built it.",
  news: "Club news from 2017 and 2018.",
  auction: "Items coming up for auction on the club’s auction site.",
};

// Pages kept for the record. They leave the visitor guide for the Archive
// group, and open with a note giving their date.
const oldRates = {
  note: "These corporate rates are for the 2022/23 season and are kept for the record. This season’s prices are on",
  link: ["rates", "Tickets & passes"],
};
export const archived = {
  "covid-19-safety-plan": {
    note: "This plan was last updated on November 29, 2021. It is kept for the record.",
  },
  "canfor-rates": oldRates,
  "northwood-rates": oldRates,
};
// Pages the archive left empty, or that repeat another page. Their addresses
// still open, but search and All pages leave them out.
export const unlisted = new Set([
  "index",
  "photos",
  "nbc-freestyle",
  "news/category/all",
]);
export const groupOf = (page) => (archived[page.key] ? "Archive" : page.group);
// The pages search and All pages list.
export const listed = pages.filter((p) => !unlisted.has(p.key));
