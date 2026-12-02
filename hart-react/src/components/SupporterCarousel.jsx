import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import sponsors from "../content/sponsors.json";

export default function SupporterCarousel() {
  const trackRef = useRef(null);
  const [first, setFirst] = useState(0);
  const [visible, setVisible] = useState(1);
  const lastStart = Math.max(0, sponsors.length - visible);

  useLayoutEffect(() => {
    const track = trackRef.current;
    let timer;
    function readPosition() {
      const count = Math.min(
        sponsors.length,
        Number(getComputedStyle(track).getPropertyValue("--visible-logos")),
      );
      const stride = track.children[1]?.offsetLeft ?? track.clientWidth;
      setVisible(count);
      setFirst(
        Math.max(
          0,
          Math.min(
            sponsors.length - count,
            Math.round(track.scrollLeft / stride),
          ),
        ),
      );
    }
    // Announce the settled range after a swipe or trackpad scroll.
    function onScroll() {
      clearTimeout(timer);
      timer = setTimeout(readPosition, 100);
    }
    readPosition();
    const observer = new ResizeObserver(readPosition);
    observer.observe(track);
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      track.removeEventListener("scroll", onScroll);
    };
  }, []);

  function show(start) {
    setFirst(start);
    trackRef.current.scrollTo({
      left: trackRef.current.children[start].offsetLeft,
    });
  }

  function next() {
    show(
      first === lastStart
        ? 0
        : Math.min(lastStart, (Math.floor(first / visible) + 1) * visible),
    );
  }

  function previous() {
    show(first === 0 ? lastStart : (Math.ceil(first / visible) - 1) * visible);
  }

  function onKeyDown(event) {
    switch (event.key) {
      case "ArrowRight":
        next();
        break;
      case "ArrowLeft":
        previous();
        break;
      case "Home":
        show(0);
        break;
      case "End":
        show(lastStart);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <section
      id="supporters"
      className="wrap supporters"
      aria-labelledby="supporter-title"
      aria-roledescription="carousel"
    >
      <div className="section-top">
        <h2 id="supporter-title">
          Our supporters<span>.</span>
        </h2>
        <a className="text-link" href="/all-pages.html?group=Sponsors">
          Sponsor archive
        </a>
      </div>
      <ul
        id="supporter-logos"
        className="supporter-track"
        aria-label="Supporter logos"
        ref={trackRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {sponsors.map(({ name, src, darkBackground }) => (
          <li
            className={
              darkBackground
                ? "supporter-tile dark-logo-tile"
                : "supporter-tile"
            }
            key={src}
          >
            <img src={src} alt={name} loading="lazy" />
          </li>
        ))}
      </ul>
      {lastStart > 0 && (
        <div className="supporter-controls">
          <span role="status" aria-atomic="true">
            {first + 1}–{first + visible} of {sponsors.length}
          </span>
          <button
            type="button"
            aria-label="Previous supporters"
            aria-controls="supporter-logos"
            onClick={previous}
          >
            <ChevronLeft aria-hidden="true" size={21} />
          </button>
          <button
            type="button"
            aria-label="Next supporters"
            aria-controls="supporter-logos"
            onClick={next}
          >
            <ChevronRight aria-hidden="true" size={21} />
          </button>
        </div>
      )}
    </section>
  );
}
