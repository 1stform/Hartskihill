import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  address,
  asset,
  directions,
  groupOf,
  keyFromPath,
  searchPages,
  mainAction,
  pathFor,
  phone,
  sections,
  rentalStore,
  school,
} from "../site";

function BookingAction({ page }) {
  const external = {
    "snow-school": [school, "Book a lesson"],
    "pre-book-equipment": [rentalStore, "Reserve equipment"],
  }[page];
  if (external) return <a className="btn btn--primary" href={external[0]}>{external[1]}</a>;
  const [to, label] = {
    rentals: ["/pre-book-equipment", "Reserve equipment"],
    "2627-rates": ["#choose-pass", "Choose a season pass"],
  }[page] || [mainAction.to, mainAction.label];
  return to.startsWith("#")
    ? <a className="btn btn--primary" href={to}>{label}</a>
    : <Link className="btn btn--primary" to={to}>{label}</Link>;
}

// The header follows the design kit's nav-split (sections.md, D-060): four
// words on the left, the club's logo in the middle, Search and the main action
// on the right. "The club" opens a panel with the site's two sections
// (site.js `sections`, D-061).
const words = [
  ["hours", "Hours"],
  ["snow-school", "Lessons"],
  ["rentals", "Rentals"],
];
// The club logo is artwork, never re-typed: the horizontal logo in the bar,
// the stacked logo in the footer.
const logo = "/brand/hart-ski-hill-horizontal-blue";
function Brand({ className, lazy }) {
  return (
    <Link className={className} to="/" aria-label="Hart Ski Hill">
      <img
        src={asset(`${logo}-280.png`)}
        srcSet={`${asset(`${logo}-280.png`)} 280w, ${asset(`${logo}-440.png`)} 440w`}
        sizes="(max-width: 639px) 132px, 198px"
        alt=""
        width="280"
        height="51"
        loading={lazy ? "lazy" : undefined}
      />
    </Link>
  );
}
// The header search. On a desktop it is a popover under the word "Search"; on
// a phone the button is a magnifier and the field expands from it across the
// header, with a Close button (D-059). It lists the best matches as you type;
// Enter (or "See all") opens the full list on All pages.
const maxHits = 6;
export function SearchPanel({ onClose }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const hits = query.trim() ? searchPages(query) : [];
  const all = "/all-pages?q=" + encodeURIComponent(query.trim());
  return (
    <form
      className="search-panel"
      id="site-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (!query.trim()) return;
        event.currentTarget.closest(".nav.is-open")?.querySelector(".nav__toggle")?.click();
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
        <button
          type="button"
          className="search-close"
          aria-label="Close search"
          onClick={() => onClose(true)}
        >
          Close
        </button>
      </div>
      <p className="search-status" role="status">
        {query.trim()
          ? hits.length
            ? hits.length + (hits.length === 1 ? " page" : " pages")
            : "No pages match. Try another word."
          : "Popular pages"}
      </p>
      {!query.trim() && (
        <div className="search-results">
          {sections[0].links.filter(([key]) => ["rates", "hours", "rentals", "contact"].includes(key))
            .map(([key, text]) => (
              <Link key={key} to={pathFor(key)} onClick={onClose}>{text}</Link>
            ))}
          <Link to="/all-pages" onClick={onClose}>All pages</Link>
        </div>
      )}
      {hits.length > 0 && (
        <div className="search-results">
          {hits.slice(0, maxHits).map((p) => (
            <Link key={p.key} to={pathFor(p.key)} onClick={onClose}>
              {p.title}
              <span>{groupOf(p)}</span>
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
export function Header({ hidden = false }) {
  const [search, setSearch] = useState(false);
  const header = useRef(null);
  const { pathname, search: query } = useLocation();
  const currentKey = keyFromPath(pathname);
  // Close the search when a link takes the app to another page.
  useEffect(() => setSearch(false), [pathname, query]);
  useEffect(() => {
    if (!search) return;
    const outside = (event) => {
      if (!header.current?.contains(event.target)) setSearch(false);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      setSearch(false);
      header.current
        ?.querySelector(".search-link")
        ?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [search]);
  // "The club" is current on the pages of the club's own list.
  const inClub = sections[1].links.some(
    ([key]) => key === currentKey.split("/")[0],
  );
  return (
    <header className="nav nav--split" ref={header} hidden={hidden}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Brand className="nav__logo" />
        <nav className="nav__links" aria-label="Main">
          {words.map(([key, word]) => (
            <div className="nav__item" key={key}>
              <NavLink className="nav__link" to={pathFor(key)} end>
                {word}
              </NavLink>
            </div>
          ))}
          <div className="nav__item">
            <Link
              className="nav__link"
              to="/about"
              aria-current={inClub ? "page" : undefined}
            >
              The club
            </Link>
            <div className="nav__menu">
              <div className="wrap grid">
                {sections.map((group) => (
                  <div className="menu-col span-3" key={group.id}>
                    <p className="t-label">{group.title}</p>
                    {group.links.map(([key, text]) => (
                      <NavLink key={key} to={pathFor(key)} end>
                        {text}
                      </NavLink>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </nav>
        <div className="nav__actions">
          <button
            type="button"
            className="nav__link search-link"
            aria-expanded={search}
            aria-controls="site-search"
            onClick={() => setSearch(!search)}
          >
            Search
          </button>
          <BookingAction page={currentKey} />
        </div>
        {/* The phone sheet is the kit's (assets/system.js): it owns this
            button, its aria-expanded and its drawing, so React never
            re-renders what is inside it. */}
        <button
          className="nav__toggle"
          type="button"
          aria-expanded="false"
          aria-label="Menu"
          dangerouslySetInnerHTML={{
            __html:
              '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
          }}
        />
        {search && (
          <SearchPanel
            onClose={(refocus) => {
              setSearch(false);
              // The Close button hands focus back to the button that opened it.
              if (refocus === true)
                header.current
                  ?.querySelector(".search-link")
                  ?.focus({ preventScroll: true });
            }}
          />
        )}
      </div>
    </header>
  );
}
// The footer: the kit's Treeline on a strip of Hart blue, the site's one
// pattern (D-054, D-061), then the club, the two sections of the site map and
// a line of small print. It holds no call to action: the header and the
// page already carry the main one.
export function Footer() {
  // One .wrap, as the kit builds a footer: the club and the site map on the
  // grid's columns, then the small print. The Treeline strip is the footer's
  // own ground, drawn above the wrap (style.css), so it holds nothing.
  return (
    <footer className="site-footer">
      <div className="wrap">
        <h2 className="sr-only">Site map</h2>
        <div className="grid site-footer__body">
          <div className="site-footer__club span-4">
            <Brand className="nav__logo footer__logo" lazy />
            <p>
              The not-for-profit Hart Highlands Winter Club has run the hill for
              57 years.
            </p>
            <address className="footer__visit">
              <a href={directions}>
                {address.street}, {address.town}
              </a>
              <br />
              <a href={phone.href}>{phone.text}</a>
            </address>
          </div>
          {sections.map((group, i) => (
            <nav
              className={"site-footer__col span-3" + (i === 0 ? " start-7" : "")}
              aria-labelledby={"footer-" + group.id}
              key={group.id}
            >
              <h3 id={"footer-" + group.id}>{group.title}</h3>
              <ul>
                {group.links.map(([key, text]) => (
                  <li key={key}>
                    <Link to={pathFor(key)}>{text}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="site-footer__legal">
          <span>
            {/* The year is the build's in the prerendered HTML; the browser's own
                year replaces it without a hydration warning. */}
            <span suppressHydrationWarning>
              © {new Date().getFullYear()} Hart Highlands Winter Club
            </span>
            <a href="https://www.instagram.com/hart_ski_hill_hhwc/">Instagram</a>
            <a href="https://www.facebook.com/HartSkiHill/">Facebook</a>
            <Link to="/all-pages">All pages</Link>
          </span>
          <Credits />
        </div>
      </div>
    </footer>
  );
}
// The photographs' sources: one line that opens their own page
// (public/credits.html, from photos.mjs credits); the hill photograph on the
// first screen is the club's own.
function Credits() {
  return (
    <a className="credits" href={asset("/credits.html")}>
      Photographs via Wikimedia Commons
    </a>
  );
}
// The kit only measures matching actions on the first page load. Observe
// each new page, including links that arrive with asynchronous content.
export function ActionBar() {
  const currentKey = keyFromPath(useLocation().pathname);
  const here = ["rates", "index", "2627-rates", "plan"].includes(currentKey);
  const ref = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!mounted || here) return;
    const bar = ref.current;
    const target = bar.querySelector("a").href;
    if (typeof IntersectionObserver === "undefined") {
      setShow(true);
      return;
    }
    const visible = new Set();
    const update = () => setShow(!visible.size || bar.contains(document.activeElement));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.isConnected) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      update();
    }, { rootMargin: "-68px 0px -64px 0px" });
    const scan = () => {
      observer.disconnect();
      visible.clear();
      const matches = [...document.querySelectorAll("main a[href], footer a[href]")]
        .filter(a => a.href === target);
      matches.forEach(a => observer.observe(a));
      if (!matches.length) update();
    };
    scan();
    const changes = new MutationObserver(scan);
    changes.observe(document.querySelector("main"), {childList:true, subtree:true});
    bar.addEventListener("focusout",update);
    return () => {
      observer.disconnect();
      changes.disconnect();
      bar.removeEventListener("focusout",update);
    };
  }, [mounted, currentKey, here]);
  if (!mounted) return null;
  return createPortal(
    <div className="actionbar" ref={ref} role="navigation" aria-label="Quick actions"
      data-current={here ? "" : undefined} data-bar={show ? "shown" : "hidden"} inert={!show || here}>
      <BookingAction page={currentKey} />
    </div>,
    document.body,
  );
}
