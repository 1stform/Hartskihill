import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  Clock3,
  Menu,
  X,
  Search,
  Ticket,
  MapPin,
  Instagram,
  Facebook,
} from "lucide-react";
import { directions, pathFor } from "../site";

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
function Brand() {
  return (
    <a className="brand" href="/" aria-label="Hart Ski Hill home">
      <img src="/media/hart-mark.png" alt="" />
      <span>HART SKI HILL</span>
    </a>
  );
}
export function Header() {
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState("");
  const header = useRef(null);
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
            ?.querySelector('[aria-expanded="true"].nav-trigger')
            ?.focus();
        else if (mobile)
          header.current?.querySelector(".mobile-switch")?.focus();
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
    return (
      <div className="nav-group">
        <button
          className="nav-trigger"
          aria-expanded={active}
          onClick={() => setOpen(active ? "" : group.title)}
        >
          {group.title}
          <ChevronDown size={15} />
        </button>
        {active && (
          <div className="dropdown">
            {group.links.map(([key, text]) => (
              <a key={key} href={pathFor(key)}>
                {text}
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <header className="mast" ref={header}>
      <div className="mast-inner">
        <Brand />
        <nav
          className={mobile ? "main-nav expanded" : "main-nav"}
          aria-label="Main navigation"
          id="main-nav"
        >
          {dropdown(navGroups[0])}
          <a href="/snow-school.html">Snow school</a>
          <a href="/events.html">Events</a>
          {dropdown(navGroups[1])}
          <a href="/contact.html">Contact</a>
        </nav>
        <div className="header-actions">
          <a
            className="search-link"
            href="/all-pages.html#search"
            aria-label="Search all pages"
          >
            <Search size={21} />
          </a>
          <a className="button small primary" href="/rates.html">
            <Ticket size={18} />
            <span>
              Tickets<span className="wide-label"> &amp; passes</span>
            </span>
          </a>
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
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p>
            Hart Highlands Winter Club
            <br />
            Prince George, British Columbia
          </p>
        </div>
        <div>
          <h2>Visit</h2>
          <a href="/rates.html">Tickets &amp; passes</a>
          <a href="/hours.html">Hill hours</a>
          <a href="/rentals.html">Rentals</a>
          <a href="/all-pages.html">All pages</a>
        </div>
        <div>
          <h2>Find the hill</h2>
          <a href={directions}>
            <MapPin size={16} />
            3740 Winslow Crescent
          </a>
          <a href="tel:+12509628006">250-962-8006</a>
          <a href="/contact.html">Contact the club</a>
        </div>
        <div>
          <h2>Follow along</h2>
          <a href="https://www.instagram.com/hart_ski_hill_hhwc/">
            <Instagram size={16} />
            Instagram
          </a>
          <a href="https://www.facebook.com/HartSkiHill/">
            <Facebook size={16} />
            Facebook
          </a>
        </div>
      </div>
    </footer>
  );
}
export function HoursLink() {
  return (
    <a className="hero-secondary" href="/hours.html">
      <Clock3 size={17} />
      Hill hours
    </a>
  );
}
