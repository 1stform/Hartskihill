// The shared header and footer (D-060, D-061): the kit's nav-split bar, and the
// footer's Treeline strip over the club and the site map.
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "./render";
import { Header, Footer } from "../../src/components/Shell";
import { directions, mainAction, sections } from "../../src/site";



describe("brand links (AC-002)", () => {
  it.each([
    ["Header", Header],
    ["Footer", Footer],
  ])("%s shows the club logo in a link named Hart Ski Hill", (_, Part) => {
    const { container } = render(<Part />);
    const link = within(container).getByRole("link", { name: "Hart Ski Hill" });
    expect(link.getAttribute("href")).toBe("/");
    const img = link.querySelector("img");
    const tone = "blue";
    expect(img.getAttribute("src")).toBe("/brand/hart-ski-hill-horizontal-"+tone+"-280.png");
    expect(img.getAttribute("srcset")).toContain("hart-ski-hill-horizontal-"+tone+"-440.png 440w");
    expect(img.getAttribute("alt")).toBe("");
    expect(link.textContent.trim()).toBe("");
  });
});

describe("the bar (D-060)", () => {
  it("keeps the skip link first, then the logo, the words and the actions", () => {
    const { container } = render(<Header />);
    const bar = container.querySelector("header.hh-top");
    expect(bar.firstElementChild.matches("a.skip-link[href='#main']")).toBe(true);
    expect(bar.querySelector(".hh-brand")).toBeTruthy();
    const words = [...bar.querySelectorAll(".hh-nav a")].map((a) => a.textContent);
    expect(words).toEqual(["Hours", "Lessons", "Rentals", "Events", "Plan a visit", "The club", "Contact", mainAction.label]);
  });
  it("gives the main action one button, the same words as everywhere", () => {
    render(<Header />);
    const action = screen.getByRole("link", { name: mainAction.label });
    expect(action.getAttribute("href")).toBe("/rates");
    expect(action.className).toContain("hh-nav-pass");
  });
  it("links directly to each destination exactly once", () => {
    const {container} = render(<Header />);
    expect([...container.querySelectorAll(".hh-nav a")].map(a=>a.getAttribute("href"))).toEqual(
      ["/hours","/snow-school","/rentals","/events","/plan","/about","/contact","/rates"]);
  });
  it("opens the phone menu and returns focus on Escape", () => {
    const {getByRole} = render(<Header />);
    const toggle=getByRole("button",{name:"Menu"});
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(document,{key:"Escape"});
    expect(document.activeElement).toBe(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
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
  it("search: Enter opens the full results, an outside click closes", async () => {
    render(<Header />, { route: "/rates" });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("search")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    fireEvent.change(screen.getByLabelText("Search the site"), { target: { value: "zzzz" } });
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("No pages match"));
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
    expect(footer.querySelector("details, summary")).toBeNull();
    expect(footer.querySelectorAll("nav a")).toHaveLength(13);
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
  it("credits First Form in place of the photo link", () => {
    const { container } = render(<Footer />);
    expect(container.querySelector("a[href='/credits']")).toBeNull();
    expect(screen.getByRole("link", { name: "Made by First Form" }).getAttribute("href"))
      .toBe("https://1stform.ca/");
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

describe("named header and footer controls", () => {
  it("names the header buttons in words", () => {
    render(<Header />);
    expect(screen.getByRole("button", { name: "Search" }).textContent).toBe("Search");
  });
  it("keeps the menu, search, ticket and social symbols out of the accessibility tree", () => {
    const { container } = render(
      <>
        <Header />
        <Footer />
      </>,
    );
    const svgs = [...container.querySelectorAll("svg")];
    expect(container.querySelectorAll("header svg")).toHaveLength(3);
    expect(container.querySelectorAll("footer svg")).toHaveLength(2);
    for (const svg of svgs) {
      expect(svg.matches(":is(button, a) > .control-icon[aria-hidden='true'][focusable='false']")).toBe(true);
      expect(svg.querySelector("path").getAttribute("d")).toBeTruthy();
    }
  });
});
