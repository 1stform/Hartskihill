import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { asset, directions, keyFromPath, pages, pathFor } from "../site";

const navGroups = [
  {
    title: "Plan your visit",
    links: [
      ["rates", "Tickets & passes"],
      ["hours", "Hill hours"],
      ["rentals", "Equipment rentals"],
      ["reciprocals", "Reciprocal hills"],
      ["contact", "Getting here"],
    ],
  },
  {
    title: "The hill",
    links: [
      ["about", "About the club"],
      ["memorial-park", "Memorial Park"],
      ["news", "Club news"],
      ["all-pages", "All pages"],
    ],
  },
];
// Pages with their own top-level link; they do not mark a dropdown as current.
const topLevel = ["snow-school", "events", "contact"];
// The club logo is artwork, never re-typed. Header: the horizontal logo in
// Hart blue on snow. Footer: the stacked logo on night. On phones the header
// shows the mountain alone (`phoneSrc`), which leaves room for the header
// buttons; the link keeps its name.
function Brand({ src, phoneSrc, className, width, height }) {
  const image = <img src={asset(src)} alt="" width={width} height={height} />;
  return (
    <Link className={"brand " + className} to="/" aria-label="Hart Ski Hill">
      {phoneSrc ? (
        <picture>
          <source media="(max-width: 560px)" srcSet={asset(phoneSrc)} />
          {image}
        </picture>
      ) : (
        image
      )}
    </Link>
  );
}
// The header search: a popover under the search button. It lists the best
// matches as you type; Enter (or "See all") opens the full list on All pages.
const maxHits = 6;
function SearchPanel({ onClose }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const terms = query.trim().toLowerCase().split(/\s+/);
  const inTitle = (p) => terms.every((t) => p.title.toLowerCase().includes(t));
  // Same matching as the All pages directory; title matches come first.
  const hits = query.trim()
    ? pages
        .filter((p) =>
          terms.every((t) =>
            (p.title + " " + p.search).toLowerCase().includes(t),
          ),
        )
        .sort(
          (a, b) =>
            inTitle(b) - inTitle(a) || a.title.localeCompare(b.title),
        )
    : [];
  const all = "/all-pages?q=" + encodeURIComponent(query.trim());
  return (
    <form
      className="search-panel"
      id="site-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (!query.trim()) return;
        navigate(all);
        onClose();
      }}
    >
      <div className="search-box">
        <input
          type="search"
          autoFocus
          aria-label="Search the site"
          placeholder="Search tickets, rentals, news…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="search-status" role="status">
        {query.trim()
          ? hits.length
            ? hits.length + (hits.length === 1 ? " page" : " pages")
            : "No pages match. Try another word."
          : "Type to search the site."}
      </p>
      {hits.length > 0 && (
        <div className="search-results">
          {hits.slice(0, maxHits).map((p) => (
            <Link key={p.key} to={pathFor(p.key)} onClick={onClose}>
              {p.title}
              <span>{p.group}</span>
            </Link>
          ))}
          {hits.length > maxHits && (
            <Link className="search-all" to={all} onClick={onClose}>
              See all {hits.length} results
            </Link>
          )}
        </div>
      )}
    </form>
  );
}
export function Header() {
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState("");
  const header = useRef(null);
  const { pathname, search } = useLocation();
  const currentKey = keyFromPath(pathname);
  // Close the menus when a link takes the app to another page.
  useEffect(() => {
    setOpen("");
    setMobile(false);
  }, [pathname, search]);
  useEffect(() => {
    const outside = (event) => {
      if (!header.current?.contains(event.target)) {
        setOpen("");
        setMobile(false);
      }
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        if (open)
          header.current
            ?.querySelector(
              '[aria-expanded="true"]:is(.nav-trigger, .search-link)',
            )
            ?.focus({ preventScroll: true });
        else if (mobile)
          header.current
            ?.querySelector(".mobile-switch")
            ?.focus({ preventScroll: true });
        setOpen("");
        setMobile(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, mobile]);
  function dropdown(group) {
    const active = open === group.title;
    // The group holding the page on screen is marked, like a current link.
    const current = group.links.some(
      ([key]) => key === currentKey && !topLevel.includes(key),
    );
    return (
      <div className="nav-group">
        <button
          className={current ? "nav-trigger is-current" : "nav-trigger"}
          aria-expanded={active}
          onClick={() => setOpen(active ? "" : group.title)}
        >
          {group.title}
          <span className="caret" aria-hidden="true" />
        </button>
        {active && (
          <div className="dropdown">
            {group.links.map(([key, text]) => (
              <NavLink key={key} to={pathFor(key)} end>
                {text}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <header className="mast" ref={header}>
      <div className="mast-inner">
        <Brand
          className="brand-header"
          src="/brand/hart-ski-hill-horizontal-blue.png"
          phoneSrc="/brand/hart-ski-hill-mark-blue.png"
          width="2400"
          height="437"
        />
        <nav
          className={mobile ? "main-nav expanded" : "main-nav"}
          aria-label="Main navigation"
          id="main-nav"
        >
          {dropdown(navGroups[0])}
          <NavLink to="/snow-school">Snow school</NavLink>
          <NavLink to="/events">Events</NavLink>
          {dropdown(navGroups[1])}
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <div className="header-actions">
          <button
            className="search-link"
            aria-expanded={open === "search"}
            aria-controls="site-search"
            onClick={() => {
              setOpen(open === "search" ? "" : "search");
              setMobile(false);
            }}
          >
            Search
          </button>
          <Link
            className="button button-primary small"
            to="/rates"
            aria-label="Tickets &amp; passes"
          >
            <span className="ticket-label">
              Tickets<span className="wide-label"> &amp; passes</span>
            </span>
          </Link>
          <button
            className="mobile-switch"
            aria-controls="main-nav"
            aria-expanded={mobile}
            aria-label={mobile ? "Close menu" : "Open menu"}
            onClick={() => {
              setMobile(!mobile);
              setOpen("");
            }}
          >
            {mobile ? "Close" : "Menu"}
          </button>
        </div>
        {open === "search" && <SearchPanel onClose={() => setOpen("")} />}
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer on-night">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Brand
            className="brand-footer"
            src="/brand/hart-ski-hill-primary-blue.png"
            width="2000"
            height="1269"
          />
          <p>
            Hart Highlands Winter Club
            <br />
            Prince George, British Columbia
          </p>
        </div>
        <div>
          <h2>Visit</h2>
          <Link to="/rates">Tickets &amp; passes</Link>
          <Link to="/hours">Hill hours</Link>
          <Link to="/rentals">Rentals</Link>
          <Link to="/snow-school">Snow school</Link>
          <Link to="/all-pages">All pages</Link>
        </div>
        <div>
          <h2>Find the hill</h2>
          <a href={directions}>3740 Winslow Crescent</a>
          <a href="tel:+12509628006">250-962-8006</a>
          <Link to="/contact">Contact the club</Link>
        </div>
        <div>
          <h2>Follow along</h2>
          <a href="https://www.instagram.com/hart_ski_hill_hhwc/">Instagram</a>
          <a href="https://www.facebook.com/HartSkiHill/">Facebook</a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <p>© {new Date().getFullYear()} Hart Highlands Winter Club</p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
export function HoursLink() {
  return (
    <Link className="text-link hero-hours" to="/hours">
      Hill hours
    </Link>
  );
}
