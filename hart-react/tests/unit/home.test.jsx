import { describe, expect, it } from "vitest";
import { render, screen, within } from "./render";
import Home from "../../src/components/Home";
import { directions, donate } from "../../src/site";
import sponsors from "../../src/content/sponsors.json";

const hrefs = (root) => [...root.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("hero (AC-004a, AC-006a)", () => {
  it("sets the copy beside the hill's photograph, with no drawn artwork (AC-004a)", () => {
    const { container } = render(<Home />);
    const top = container.querySelector(".home-top");
    const hero = top.querySelector(".home-column > section.hero");
    for (const selector of ["h1", ".hero-intro", ".hero-actions"])
      expect(hero.querySelector(selector), selector).not.toBeNull();
    expect(hero.classList.contains("on-night")).toBe(false);
    // The photograph is a sibling of the scrolling column, so it can stay in view.
    const photo = top.querySelector(":scope > figure.hill-view img");
    expect(photo.getAttribute("src")).toBe("/media/hart-winter.webp");
    expect(photo.getAttribute("alt")).toMatch(/Hart Ski Hill/);
    expect(photo.getAttribute("fetchpriority")).toBe("high");
    expect(container.querySelectorAll("main img, .home-top img")).toHaveLength(1);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.querySelector(".pattern-layer")).toBeNull();
    // The location line above the headline was removed at the user's request (D-044).
    expect(hero.querySelector(".location")).toBeNull();
    expect(hero.textContent).not.toContain("Prince George, British Columbia");
  });
  it("has one h1 and the two hero links", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h1").textContent).toBe("Ride the Hart.");
    const hero = container.querySelector(".hero");
    expect(hrefs(hero)).toEqual(["/rates", "/hours"]);
    const link = (name) => within(hero).getByRole("link", { name }).getAttribute("href");
    expect(link("Tickets & passes")).toBe("/rates");
    expect(link("Hill hours")).toBe("/hours");
  });
});

describe("day-ticket strip (AC-006b)", () => {
  it("shows the prices from rates.json", () => {
    const { container } = render(<Home />);
    const rows = [...container.querySelectorAll(".rate-table tbody tr")].map((tr) =>
      [...tr.children].map((c) => c.textContent),
    );
    expect(rows).toEqual([
      ["Adult", "$39", "$37"],
      ["Student", "$36", "$34"],
      ["Youth", "$33", "$31"],
      ["Child", "$28", "$26"],
      ["Family", "$109", "$99"],
    ]);
    expect(container.querySelectorAll(".rate-label")).toHaveLength(5);
    expect(container.querySelectorAll(".rate-price")).toHaveLength(10);
  });
  it("says who skis free, in the rates page's own words", () => {
    const { container } = render(<Home />);
    expect(container.querySelector(".rate-free").textContent).toBe(
      "Free all day: Infant Pass (under 5yrs) and Senior (65 years +).",
    );
    expect(render(<Home freeRates={[]} />).container.querySelector(".rate-free")).toBeNull();
  });
  it("links to the full rates page", () => {
    const { container } = render(<Home />);
    expect(hrefs(container.querySelector(".day-rates"))).toEqual(["/rates"]);
    expect(container.querySelector(".day-rates").classList.contains("on-night")).toBe(false);
  });
  it("is left out when there are no rates", () => {
    const { container } = render(<Home dayRates={[]} />);
    expect(container.querySelector(".day-rates")).toBeNull();
    expect(container.querySelector("h1")).not.toBeNull();
  });
});

describe("sections and links (AC-006d–g, AC-004d)", () => {
  it("lists the rest of a visit once, one line each", () => {
    const { container } = render(<Home />);
    const plan = container.querySelector("#plan");
    expect(hrefs(plan)).toEqual(["/snow-school", "/rentals", "/events", "/memorial-park", directions]);
    for (const a of plan.querySelectorAll("a")) {
      expect(a.querySelector(".plan-title").textContent).toBeTruthy();
      expect(a.querySelector(".plan-copy").textContent).toBeTruthy();
    }
    // The list repeats nothing the hero and the price list already link to.
    const above = [".hero", ".day-rates"].flatMap((sel) => hrefs(container.querySelector(sel)));
    expect(hrefs(plan).filter((href) => above.includes(href))).toEqual([]);
  });
  it("has the club statement on Hart blue, with its two links", () => {
    const { container } = render(<Home />);
    const club = container.querySelector(".club");
    expect(club.classList.contains("on-blue")).toBe(true);
    expect(hrefs(club)).toEqual(["/about", donate]);
    expect(club.querySelector("img")).toBeNull();
  });
  it("lists every supporter once for assistive technology (AC-006g, AC-016a)", () => {
    const { container } = render(<Home />);
    const list = container.querySelector("ul#supporter-logos");
    expect(list.getAttribute("aria-label")).toBe("Supporter logos");
    expect(list.getAttribute("aria-hidden")).toBeNull();
    const items = list.querySelectorAll("li");
    expect(items).toHaveLength(sponsors.length);
    expect([...items].map((li) => li.querySelector("img").getAttribute("alt"))).toEqual(sponsors.map((s) => s.name));
    const lists = container.querySelectorAll(".supporter-list");
    expect(lists).toHaveLength(2);
    const copy = [...lists].find((ul) => ul !== list);
    expect(copy.getAttribute("aria-hidden")).toBe("true");
    const copyImgs = copy.querySelectorAll("img");
    expect(copyImgs).toHaveLength(sponsors.length);
    for (const img of copyImgs) expect(img.getAttribute("alt")).toBe("");
    expect(screen.getByRole("link", { name: "Sponsor archive" }).getAttribute("href")).toBe(
      "/all-pages?group=Sponsors",
    );
    const toggle = screen.getByRole("button", { name: "Pause logos" });
    expect(toggle.getAttribute("aria-controls")).toBe("supporter-logos");
  });
});

describe("accessibility (AC-011b, AC-011c)", () => {
  it("gives every image alt text and labels every section", () => {
    const { container } = render(<Home />);
    for (const img of container.querySelectorAll("img")) expect(img.hasAttribute("alt")).toBe(true);
    for (const section of container.querySelectorAll("section")) {
      const id = section.getAttribute("aria-labelledby");
      expect(container.querySelector("#" + id)?.tagName, id).toMatch(/^H[12]$/);
    }
  });
});
