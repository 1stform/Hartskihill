import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Home from "../../src/components/Home";
import { directions, donate } from "../../src/site";
import sponsors from "../../src/content/sponsors.json";

const hrefs = (root) => [...root.querySelectorAll("a")].map((a) => a.getAttribute("href"));

describe("hero (AC-004a, AC-006a)", () => {
  it("is a split hero: copy on night, the photo, and the kit spruce (AC-004a)", () => {
    const { container } = render(<Home />);
    const hero = container.querySelector("section.hero");
    expect(hero.classList.contains("on-night")).toBe(true);
    const copy = hero.querySelector(".hero-copy");
    for (const selector of ["h1", ".hero-intro", ".hero-actions"])
      expect(copy.querySelector(selector), selector).not.toBeNull();
    const photo = hero.querySelector(".hero-photo img");
    expect(photo.getAttribute("src")).toBe("/media/hart-winter.webp");
    expect(photo.closest(".hero-copy")).toBeNull();
    const trees = copy.querySelector(".pattern-layer.hero-trees");
    expect(trees).not.toBeNull();
    expect(trees.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("clipPath")).toBeNull();
    // The location line above the headline was removed at the user's request (D-044).
    expect(hero.querySelector(".location")).toBeNull();
    expect(hero.textContent).not.toContain("Prince George, British Columbia");
  });
  it("has one h1 and the three hero links", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const hero = container.querySelector(".hero");
    const link = (name) => within(hero).getByRole("link", { name }).getAttribute("href");
    expect(link("Tickets & passes")).toBe("/rates.html");
    expect(link("Plan your visit")).toBe("#plan");
    expect(link("Hill hours")).toBe("/hours.html");
    expect(container.querySelector("#plan")).not.toBeNull();
    expect(hero.querySelector("img").getAttribute("fetchpriority")).toBe("high");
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
  it("is left out when there are no rates", () => {
    const { container } = render(<Home dayRates={[]} />);
    expect(container.querySelector(".day-rates")).toBeNull();
    expect(container.querySelector("h1")).not.toBeNull();
  });
});

describe("sections and links (AC-006d–g, AC-004d)", () => {
  it("links the plan cards", () => {
    const { container } = render(<Home />);
    expect([...container.querySelectorAll(".visit-card")].map((a) => a.getAttribute("href"))).toEqual([
      "/rates.html",
      "/snow-school.html",
      "/rentals.html",
    ]);
  });
  it("has the club links and patterns", () => {
    const { container } = render(<Home />);
    const club = container.querySelector(".club");
    expect(club.classList.contains("pattern-night-run")).toBe(true);
    expect(hrefs(club)).toEqual(expect.arrayContaining(["/about.html", donate]));
    expect(club.querySelector('img[alt="Hart Ski Hill"]').getAttribute("src")).toBe(
      "/brand/hart-ski-hill-primary-night.svg",
    );
    const local = container.querySelector(".local");
    expect(local.classList.contains("pattern-treeline")).toBe(true);
    expect(hrefs(local)).toEqual(["/events.html", "/memorial-park.html", directions]);
    expect(container.querySelector(".hero").classList.contains("on-night")).toBe(true);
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
      "/all-pages.html?group=Sponsors",
    );
    const toggle = screen.getByRole("button", { name: "Pause logos" });
    expect(toggle.getAttribute("aria-controls")).toBe("supporter-logos");
  });
});

describe("accessibility (AC-011b, AC-011c)", () => {
  it("gives every image alt text and hides decorative svgs", () => {
    const { container } = render(<Home />);
    for (const img of container.querySelectorAll("img")) expect(img.hasAttribute("alt")).toBe(true);
    for (const svg of container.querySelectorAll("svg"))
      if (!svg.hasAttribute("aria-label")) expect(svg.getAttribute("aria-hidden")).toBe("true");
    for (const layer of container.querySelectorAll(".pattern-layer"))
      expect(layer.getAttribute("aria-hidden")).toBe("true");
  });
});
