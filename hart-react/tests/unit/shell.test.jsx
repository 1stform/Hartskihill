import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Header, Footer } from "../../src/components/Shell";
import { directions } from "../../src/site";

const trigger = (name) => screen.getByRole("button", { name });
const expanded = (name) => trigger(name).getAttribute("aria-expanded");
const groups = {
  "Plan your visit": ["Tickets & passes", "Hill hours", "Equipment rentals", "Reciprocal hills", "Getting here"],
  "The hill": ["About the club", "Memorial Park", "Club news", "All pages"],
};
const dropdownLinks = (container) =>
  [...container.querySelectorAll(".dropdown a")].map((a) => a.textContent);

describe("brand links (AC-002)", () => {
  it.each([
    ["Header", Header, "/brand/hart-ski-hill-horizontal-blue.svg"],
    ["Footer", Footer, "/brand/hart-ski-hill-primary-night.svg"],
  ])("%s shows the kit logo in a link named Hart Ski Hill", (_, Part, src) => {
    const { container } = render(<Part />);
    const link = within(container).getByRole("link", { name: "Hart Ski Hill" });
    expect(link.getAttribute("href")).toBe("/");
    const img = link.querySelector("img");
    expect(img.getAttribute("src")).toBe(src);
    expect(img.getAttribute("alt")).toBe("");
    expect(link.textContent.trim()).toBe("");
  });
});

describe("dropdowns (AC-008a, AC-008b)", () => {
  it.each(Object.entries(groups))("%s opens, closes and lists its links", (name, links) => {
    const { container } = render(<Header />);
    expect(expanded(name)).toBe("false");
    fireEvent.click(trigger(name));
    expect(expanded(name)).toBe("true");
    expect(dropdownLinks(container)).toEqual(links);
    fireEvent.click(trigger(name));
    expect(expanded(name)).toBe("false");
    expect(container.querySelector(".dropdown")).toBeNull();
  });
  it.each(Object.keys(groups))("%s closes on Escape and returns focus", (name) => {
    const { container } = render(<Header />);
    fireEvent.click(trigger(name));
    container.querySelector(".dropdown a").focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(expanded(name)).toBe("false");
    expect(document.activeElement).toBe(trigger(name));
  });
  it.each(Object.keys(groups))("%s closes on an outside pointerdown", (name) => {
    render(<Header />);
    fireEvent.click(trigger(name));
    fireEvent.pointerDown(document.body);
    expect(expanded(name)).toBe("false");
  });
  it("opening one dropdown closes the other", () => {
    render(<Header />);
    fireEvent.click(trigger("Plan your visit"));
    fireEvent.click(trigger("The hill"));
    expect(expanded("Plan your visit")).toBe("false");
    expect(expanded("The hill")).toBe("true");
  });
});

describe("mobile menu (AC-008c, AC-014b)", () => {
  it("toggles the menu and its label", () => {
    const { container } = render(<Header />);
    const nav = container.querySelector("#main-nav");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(nav.classList.contains("expanded")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(nav.classList.contains("expanded")).toBe(false);
    expect(screen.getByRole("button", { name: "Open menu" })).toBeTruthy();
  });
  it("closes on Escape and returns focus to the switch", () => {
    const { container } = render(<Header />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    container.querySelector("#main-nav a").focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(container.querySelector("#main-nav").classList.contains("expanded")).toBe(false);
    expect(document.activeElement).toBe(container.querySelector(".mobile-switch"));
  });
  it("closes on an outside pointerdown", () => {
    const { container } = render(<Header />);
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    fireEvent.pointerDown(document.body);
    expect(container.querySelector("#main-nav").classList.contains("expanded")).toBe(false);
  });
});

describe("header actions (AC-008d)", () => {
  it("has search and tickets links", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Search all pages" }).getAttribute("href")).toBe("/all-pages.html#search");
    const tickets = screen.getAllByRole("link", { name: "Tickets & passes" });
    expect(tickets.some((a) => a.getAttribute("href") === "/rates.html")).toBe(true);
  });
});

describe("footer links (AC-014c)", () => {
  it("keeps visit, contact and social links", () => {
    const { container } = render(<Footer />);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const href of ["/rates.html", "/hours.html", "/rentals.html", "/all-pages.html", directions, "tel:+12509628006", "/contact.html", "https://www.instagram.com/hart_ski_hill_hhwc/", "https://www.facebook.com/HartSkiHill/"])
      expect(hrefs).toContain(href);
    expect(screen.getByRole("link", { name: /3740 Winslow Crescent/ }).getAttribute("href")).toBe(directions);
  });
});

describe("decorative icons (AC-011b)", () => {
  it.each([["Header", Header], ["Footer", Footer]])("%s hides unlabeled svgs", (_, Part) => {
    const { container } = render(<Part />);
    fireEvent.click(screen.queryByRole("button", { name: "Plan your visit" }) || document.body);
    for (const svg of container.querySelectorAll("svg"))
      if (!svg.hasAttribute("aria-label")) expect(svg.getAttribute("aria-hidden")).toBe("true");
  });
});
