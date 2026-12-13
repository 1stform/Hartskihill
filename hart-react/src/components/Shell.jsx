import { countAction } from "../metrics";
import { useSearch } from "./useSearch";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  address,
  asset,
  directions,
  groupOf,
  keyFromPath,
  email,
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
  if (external)
    return (
      <a
        className="btn btn--primary"
        href={external[0]}
        onClick={() =>
          countAction(page === "snow-school" ? "school-booking" : "rental-checkout")
        }
      >
        {external[1]}
      </a>
    );
  const [to, label] = {
    rentals: ["/pre-book-equipment", "Reserve equipment"],
    "2627-rates": ["#choose-pass", "Choose a season pass"],
  }[page] || [mainAction.to, mainAction.label];
  return to.startsWith("#") ? (
    <a className="btn btn--primary" href={to}>
      {label}
    </a>
  ) : (
    <Link className="btn btn--primary" to={to}>
      {label}
    </Link>
  );
}

function Brand({ className, lazy, reverse }) {
  const logo = "/brand/hart-ski-hill-horizontal-" + (reverse ? "reverse" : "blue");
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
// Search shares its index with the full directory. Enter opens all results.
const maxHits = 6;
export function SearchPanel({ onClose }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { hits: matches, limited, pending } = useSearch(query);
  const hits = query.trim() ? matches : [];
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
        <button
          type="button"
          className="search-close"
          aria-label="Close search"
          onClick={() => onClose(true)}
        >
          Close
        </button>
      </div>
      {limited && <p>Archive unavailable. Showing topic matches.</p>}
      <p className="search-status" role="status">
        {query.trim()
          ? hits.length
            ? hits.length + (hits.length === 1 ? " page" : " pages")
            : pending
              ? "Searching…"
              : "No pages match. Try another word."
          : "Popular pages"}
      </p>
      {!query.trim() && (
        <div className="search-results">
          {sections[0].links
            .filter(([key]) => ["rates", "hours", "rentals", "contact"].includes(key))
            .map(([key, text]) => (
              <Link key={key} to={pathFor(key)} onClick={onClose}>
                {text}
              </Link>
            ))}
          <Link to="/all-pages" onClick={onClose}>
            All pages
          </Link>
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
// The skier (D-064, D-067) is drawn the way the trees and lamps are: plain
// shapes, no picture. Each limb is a rounded bar between two joints on a 100
// unit square, facing downhill in a tuck. src/skier.js moves it.
const SKIER = [
  ["pole", [83, 47], [28, 85], 2.5],
  ["leg", [46, 90], [60, 68], 11],
  ["leg", [60, 68], [38, 52], 13],
  ["coat", [38, 52], [60, 30], 15],
  ["coat", [60, 31], [82, 47], 8],
  ["head", [71, 16], [71, 16], 19],
];
const round = (n) => Math.round(n * 100) / 100;
function limbStyle([, [ax, ay], [bx, by], thick]) {
  const length = Math.hypot(bx - ax, by - ay) + thick;
  return {
    left: `${round((ax + bx) / 2 - length / 2)}%`,
    top: `${round((ay + by) / 2 - thick / 2)}%`,
    width: `${round(length)}%`,
    height: `${thick}%`,
    transform: `rotate(${round((Math.atan2(by - ay, bx - ax) * 180) / Math.PI)}deg)`,
  };
}

// The skier lives in a layer over the header, so it can come in at the top
// left, touch the logo's mountain and go on down to the headline and the
// snow. It stays hidden until the script has measured the run, and it says
// nothing, so it is hidden from readers. A mark at the end of the headline
// (.hh-skier-mark, in Hero) tells the script where the letters are.
function Skier() {
  const figure = useRef(null);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    let gone = false;
    let stop = () => {};
    import("../skier").then(({ default: ride }) => {
      if (!gone) stop = ride(figure.current);
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  return (
    <div className="hh hh-skier" aria-hidden="true">
      <i className="hh-skier-fig" ref={figure}>
        <i className="hh-skier-body">
          {SKIER.map((part, i) => (
            <i key={i} className={`hh-limb hh-limb-${part[0]}`} style={limbStyle(part)} />
          ))}
        </i>
        <i className="hh-skier-skis" />
      </i>
    </div>
  );
}

const words = [
  ["hours", "Hours"],
  ["snow-school", "Lessons"],
  ["rentals", "Rentals"],
  ["events", "Events"],
  ["plan", "Plan a visit"],
  ["about", "The club"],
];

export function Header() {
  const [panel, setPanel] = useState(null);
  const location = useLocation();
  const home = location.pathname === "/";
  useEffect(() => setPanel(null), [location]);
  const header = useRef(null);
  const menuButton = useRef(null);
  const searchButton = useRef(null);
  const open = panel === "menu";
  useEffect(() => {
    if (!panel) return;
    const outside = (event) => {
      if (!header.current?.contains(event.target)) setPanel(null);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      setPanel(null);
      (open ? menuButton : searchButton).current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [panel, open]);
  return (
    <>
      <header className="hh hh-top" ref={header}>
        <a className="hh-skip skip-link" href="#main">
          Skip to content
        </a>
        <Brand className="hh-brand" reverse />
        <button
          type="button"
          ref={menuButton}
          className="hh-menu-btn"
          aria-expanded={open}
          aria-controls="hh-nav"
          onClick={() => setPanel(open ? null : "menu")}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav
          className={"hh-nav" + (open ? " is-open" : "")}
          id="hh-nav"
          aria-label="Main"
          onClick={(e) => {
            if (e.target.closest("a")) setPanel(null);
          }}
        >
          {words.map(([key, word]) => (
            <NavLink key={key} to={pathFor(key)}>
              {word}
            </NavLink>
          ))}
          <NavLink to="/contact">Contact</NavLink>
          <NavLink className="hh-nav-pass" to={mainAction.to}>
            {mainAction.label}
          </NavLink>
        </nav>
        <button
          type="button"
          className="hh-search"
          ref={searchButton}
          aria-controls="site-search"
          aria-expanded={panel === "search"}
          onClick={() => setPanel(panel === "search" ? null : "search")}
        >
          Search
        </button>
        {panel === "search" && (
          <SearchPanel
            onClose={(refocus) => {
              setPanel(null);
              if (refocus === true) searchButton.current?.focus();
            }}
          />
        )}
      </header>
      {home && <Skier />}
    </>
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

            <address className="footer__visit">
              <a href={directions}>
                {address.street}, {address.town}
              </a>
              <br />
              <a href={phone.href}>{phone.text}</a>
              <a href={"mailto:" + email}>{email}</a>
            </address>
          </div>
          <details className="footer-index">
            <summary>Explore the hill</summary>
            <div>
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
          </details>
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
          <Link className="credits" to="/credits">
            Photo credits
          </Link>
        </div>
      </div>
    </footer>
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
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.isConnected) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        update();
      },
      { rootMargin: "-68px 0px -64px 0px" },
    );
    const scan = () => {
      observer.disconnect();
      visible.clear();
      const matches = [...document.querySelectorAll("main a[href], footer a[href]")].filter(
        (a) => a.href === target,
      );
      matches.forEach((a) => observer.observe(a));
      if (!matches.length) update();
    };
    scan();
    const changes = new MutationObserver(scan);
    changes.observe(document.querySelector("main"), { childList: true, subtree: true });
    bar.addEventListener("focusout", update);
    return () => {
      observer.disconnect();
      changes.disconnect();
      bar.removeEventListener("focusout", update);
    };
  }, [mounted, currentKey, here]);
  if (!mounted) return null;
  return createPortal(
    <div
      className="actionbar"
      ref={ref}
      role="navigation"
      aria-label="Quick actions"
      data-current={here ? "" : undefined}
      data-bar={show ? "shown" : "hidden"}
      inert={!show || here}
    >
      <BookingAction page={currentKey} />
    </div>,
    document.body,
  );
}
