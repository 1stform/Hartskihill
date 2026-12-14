import pages from "virtual:hart-routes";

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
export const address = {
  street: "3740 Winslow Crescent",
  town: "Prince George, BC",
  mailing: "PO Box 10058, Prince George, BC V2K 5Y1",
};
// The club’s map pin, in [longitude, latitude] order, from the original contact page.
export const hillPoint = [-122.7925074, 53.9836278];
export const phone = { text: "250-962-8006", href: "tel:+12509628006" };
export const email = "manager@hartskihill.com";
// The site's one main action, word for word in the header, the hero, the
// close and the phone bar.
export const mainAction = { label: "Tickets and passes", to: "/rates" };
export const rentalStore = "https://hartskirentals.booqable.shop/";
export const school = "https://www.hartsnowschool.com/";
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

// The footer, breadcrumb, header search suggestions and not-found page share these groups.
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
      ["plan", "First visit & map"],
    ],
  },
  {
    id: "club",
    title: "The club",
    links: [
      ["about", "About the club"],
      ["events", "Events"],
      ["memorial-park", "Memorial Park"],
      ["news", "News archive"],
      ["auction", "Auction archive"],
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
  credits: "Photography and street map sources for the Hart Ski Hill website.",
  plan: "Plan your first ski day at the Hart. Explore the hill, find equipment pickup and learn what to bring.",
  rates:
    "Day ticket and season pass prices for 2026/27. Buy day tickets at the rental shop or upstairs at the concession. Season passes are available online.",
  hours:
    "Opening times and conditions can change. Check the lift report before leaving home. All times are local to Prince George.",
  "snow-school":
    "Ski and snowboard lessons are booked with the Hart Snow School. School District 57 programs have their own form.",
  rentals:
    "Reserve skis or a snowboard at least 24 hours ahead. Cancellations and refunds require 48 hours’ notice. Riders under 18 need a parent or guardian to sign.",
  "pre-book-equipment":
    "Book and pay online at least 24 hours ahead. Cancellations and refunds require 48 hours’ notice. Lift tickets are separate.",
  reciprocals:
    "Hills in British Columbia, Alberta, Yukon, Saskatchewan and Manitoba with a reciprocal arrangement. Contact each hill for details.",
  contact:
    "Find Hart Ski Hill in Prince George, get directions or contact the club.",
  about:
    "A not-for-profit winter club in the Hart Highlands of Prince George, BC.",
  events:
    "Club events, courses and live music. Save confirmed dates to your calendar.",
  "memorial-park":
    "The Thea May Palmer Memorial Park on Crown Drive, and the people who built it.",
  news: "Club news from 2017 and 2018.",
  auction: "Past auction information. Check with the club for current fundraisers.",
};

// Pages kept for the record. They leave the visitor guide for the Archive
// group, and open with a note giving their date.
const oldRates = {
  note: "These corporate rates are for the 2022/23 season and are kept for the record. This season’s prices are on",
  link: ["rates", "Tickets & passes"],
};
export const archived = {
  events1: {note:"Past event calendar and fundraiser. For confirmed dates, see", link:["events", "Events"]},
  auction: {note:"Archived announcement. No auction dates are confirmed here."},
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
  "2627-rates",
  "photos",
  "nbc-freestyle",
  "news/category/all",
]);
export const groupOf = (page) => (archived[page.key] ? "Archive" : page.group);
// Preserve historical URLs and internal search while keeping them out of web search.
export function indexable(key) {
  if (["index", "plan", "all-pages"].includes(key)) return true;
  const page = pageByKey[key];
  return !!page && !unlisted.has(key) && ["Visitor guide", "The hill"].includes(groupOf(page));
}
// The pages search and All pages list.
export const guide = { key:"plan", group:"Visitor guide", title:"Your first visit",
  search:"trail map lifts parking beginner what to wear hill map directions equipment clothing guide" };
export const listed = [...pages.filter((p) => !unlisted.has(p.key)), guide];

// Visitor vocabulary that isn't necessarily in the archived page titles.
const searchWords = {
  plan: "faq questions trail aerial hill map first timer terrain park guide beginner magic carpet moguls lift lines",
  about: "volunteer team sponsors partnerships history fundraising",
  hours: "alerts webcam forecast opening closing times schedule lifts open today holidays weather snow conditions temperature depth closed half day",
  rates: "rates prices cost day lift tickets passes season family adult kids child night skiing calculator trip cost",
  contact: "lost and found missing items directions address location parking map getting here phone number email contact form message inquiry",
  "snow-school": "lessons classes learn beginners ski snowboard kids children private prices cost",
  rentals: "rent equipment sizing guide boots skis snowboard prices cost gear",
  "pre-book-equipment": "book reserve rental shop online",
  events: "calendar activities live music",
};

export function searchPages(query, group = "All pages", fullText = {}) {
  const words = (text) => text.toLowerCase().match(/[a-z0-9]+/g) || [];
  const input = words(query);
  const useful = input.filter((w) => !/^(a|an|the|of|for|is|are|do|i|how|much|where|can|my|to|does)$/.test(w));
  const terms = useful.length ? useful : input;
  const matches = (text) => {
    const haystack = words(text);
    return terms.every((word) => haystack.some((w) => w.startsWith(word)
      || (word.endsWith("s") && w === word.slice(0, -1))));
  };
  function score(page) {
    const title = page.title;
    const direct = matches(title);
    const keywords = title + " " + (searchWords[page.key] || "");
    const rank = direct ? 3 : matches(keywords) ? 2 : matches(keywords + " " + (fullText[page.key] || page.search || "")) ? 1 : 0;
    if (!rank || !terms.length) return rank;
    const current = ["Visitor guide", "The hill"].includes(groupOf(page));
    return rank + (current ? 4 : 0) + (title.toLowerCase() === query.trim().toLowerCase() ? 10 : 0);
  }
  return listed
    .filter((page) => group === "All pages" || group === groupOf(page))
    .map((page) => ({ page, rank: score(page) }))
    .filter(({ rank }) => rank)
    .sort((a, b) => b.rank - a.rank || a.page.title.localeCompare(b.page.title))
    .map(({ page }) => page);
}
