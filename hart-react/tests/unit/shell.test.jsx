// The shared header and footer (D-060, D-061): the kit's nav-split bar, and the
// footer's Treeline strip over the club and the site map.
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "./render";
import { Header, Footer } from "../../src/components/Shell";
import { directions, mainAction, sections } from "../../src/site";

const logo = /^\/brand\/hart-ski-hill-horizontal-blue-280\.png$/;

describe("brand links (AC-002)", () => {
  it.each([
    ["Header", Header],
    ["Footer", Footer],
  ])("%s shows the club logo in a link named Hart Ski Hill", (_, Part) => {
    const { container } = render(<Part />);
    const link = within(container).getByRole("link", { name: "Hart Ski Hill" });
    expect(link.getAttribute("href")).toBe("/");
    const img = link.querySelector("img");
    expect(img.getAttribute("src")).toMatch(logo);
    expect(img.getAttribute("srcset")).toContain("hart-ski-hill-horizontal-blue-440.png 440w");
    expect(img.getAttribute("alt")).toBe("");
    expect(link.textContent.trim()).toBe("");
  });
});

describe("the bar (D-060)", () => {
  it("keeps the skip link first, then the logo, the words and the actions", () => {
    const { container } = render(<Header />);
    const bar = container.querySelector("header.nav.nav--split > .wrap.nav__bar");
    expect(bar.firstElementChild.matches("a.skip-link[href='#main']")).toBe(true);
    expect(bar.querySelector(".nav__logo")).toBeTruthy();
    const words = [...bar.querySelectorAll(".nav__links > .nav__item > .nav__link")].map((a) => a.textContent);
    expect(words).toEqual(["Hours", "Lessons", "Rentals", "The club"]);
  });
  it("gives the main action one button, the same words as everywhere", () => {
    render(<Header />);
    const action = screen.getByRole("link", { name: mainAction.label });
    expect(action.getAttribute("href")).toBe("/rates");
    expect(action.className).toContain("btn--primary");
  });
  it("lists both sections of the site map in The club's panel", () => {
    const { container } = render(<Header />);
    const cols = [...container.querySelectorAll(".nav__menu .menu-col")];
    expect(cols.map((c) => c.querySelector(".t-label").textContent)).toEqual(sections.map((g) => g.title));
    expect(cols.map((c) => [...c.querySelectorAll("a")].map((a) => a.textContent))).toEqual(
      sections.map((g) => g.links.map(([, label]) => label)),
    );
  });
  it("leaves the phone toggle to the kit's script", () => {
    const { container } = render(<Header />);
    const toggle = container.querySelector("button.nav__toggle");
    expect(toggle.getAttribute("aria-label")).toBeTruthy();
  });
});

describe("header actions (AC-008d)", () => {
  it("opens a search popover in place instead of leaving the page", () => {
    render(<Header />, { route: "/rates" });
    const button = screen.getByRole("button", { name: "Search" });
    expect(screen.queryByRole("search")).toBeNull();
    fireEvent.click(button);
    expect(location.pathname).toBe("/rates");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const input = screen.getByLabelText("Search the site");
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: "rental" } });
    const results = within(screen.getByRole("search")).getAllByRole("link");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].textContent).toContain("Equipment rentals");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("search")).toBeNull();
    expect(document.activeElement).toBe(button);
  });
  it("search: Enter opens the full results, an outside click closes", () => {
    render(<Header />, { route: "/rates" });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("search")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.change(screen.getByLabelText("Search the site"), { target: { value: "zzzz" } });
    expect(screen.getByRole("status").textContent).toContain("No pages match");
    fireEvent.change(screen.getByLabelText("Search the site"), { target: { value: "hours" } });
    fireEvent.submit(screen.getByRole("search"));
    expect(location.pathname + location.search).toBe("/all-pages?q=hours");
    expect(screen.queryByRole("search")).toBeNull();
  });
  it("closes the search from its own Close button, which hands focus back", () => {
    const { container } = render(<Header />);
    const button = screen.getByRole("button", { name: "Search" });
    fireEvent.click(button);
    expect(screen.getByRole("searchbox", { name: "Search the site" })).toBe(document.activeElement);
    fireEvent.click(screen.getByRole("button", { name: "Close search" }));
    expect(container.querySelector(".search-panel")).toBeNull();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });
});

describe("footer (D-061)", () => {
  it("holds one .wrap, the Treeline as its own ground, and no call to action", () => {
    const { container } = render(<Footer />);
    const footer = container.querySelector("footer.site-footer");
    expect([...footer.children].map((c) => c.className)).toEqual(["wrap"]);
    expect(container.querySelector(".treeline, .on-blue")).toBeNull();
    expect(container.querySelector(".btn")).toBeNull();
  });
  it("keeps the real address and phone, the street linked to the map", () => {
    const { container } = render(<Footer />);
    const visit = container.querySelector("address.footer__visit");
    const [street, phone] = visit.querySelectorAll("a");
    expect([street.textContent, street.getAttribute("href")]).toEqual(["3740 Winslow Crescent, Prince George, BC", directions]);
    expect([phone.textContent, phone.getAttribute("href")]).toEqual(["250-962-8006", "tel:+12509628006"]);
  });
  it("lists the site map's two sections, each a named navigation", () => {
    render(<Footer />);
    for (const group of sections) {
      const nav = screen.getByRole("navigation", { name: group.title });
      expect([...nav.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(
        group.links.map(([key]) => "/" + key),
      );
    }
  });
  it("credits the photographs in one line that opens their own page", () => {
    const { container } = render(<Footer />);
    const credits = container.querySelectorAll(".credits");
    expect(credits).toHaveLength(1);
    expect(credits[0].getAttribute("href")).toBe("/credits.html");
  });
});

describe("footer links (AC-014c)", () => {
  it("keeps visit, contact and social links", () => {
    const { container } = render(<Footer />);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const href of ["/rates", "/hours", "/rentals", "/all-pages", directions, "tel:+12509628006", "/contact", "https://www.instagram.com/hart_ski_hill_hhwc/", "https://www.facebook.com/HartSkiHill/"])
      expect(hrefs).toContain(href);
  });
});

describe("words, not icons (D-053, D-060)", () => {
  it("names the header buttons in words", () => {
    render(<Header />);
    expect(screen.getByRole("button", { name: "Search" }).textContent).toBe("Search");
  });
  it("draws no picture of its own: the only SVG is the kit's menu bars", () => {
    const { container } = render(
      <>
        <Header />
        <Footer />
      </>,
    );
    const svgs = [...container.querySelectorAll("svg")];
    expect(svgs.every((svg) => svg.closest("button.nav__toggle"))).toBe(true);
  });
});
