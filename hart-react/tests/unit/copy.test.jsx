import { describe, expect, it } from "vitest";
import { fireEvent, render, waitFor } from "./render";
import fs from "node:fs";
import App from "../../src/App";
import { ContentPage, Directory } from "../../src/components/ContentPage";
import { pageByKey } from "../../src/site";

const fixture = JSON.parse(fs.readFileSync("tests/fixtures/template-copy.json", "utf8"));

// textContent with <br> as a space, whitespace collapsed (never innerText).
function norm(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll("br").forEach((br) => br.replaceWith(" "));
  return clone.textContent.replace(/\s+/g, " ").trim();
}
// Innermost elements whose normalised text equals the string.
function count(root, text) {
  return [...root.querySelectorAll("*")].filter(
    (el) => norm(el) === text && ![...el.children].some((child) => norm(child) === text),
  ).length;
}
function shortfalls(root, region) {
  const extra = fixture.additions[region] || {};
  return Object.entries(fixture.counts[region])
    .map(([text, n]) => [text, n + (extra[text] || 0), count(root, text)])
    .filter(([, need, have]) => have < need);
}
const settle = (container) =>
  waitFor(() => expect(container.querySelector('[role="status"]')?.textContent).not.toBe("Loading page…"));

describe("template copy is kept (AC-014m)", () => {
  it("keeps the home, footer and skip-link copy", () => {
    const { container } = render(<App />, { route: "/" });
    expect(shortfalls(container.querySelector(fixture.regions.home), "home")).toEqual([]);
    expect(shortfalls(container.querySelector("footer"), "footer")).toEqual([]);
    expect(shortfalls(container, "skip")).toEqual([]);
    for (const alt of fixture.alts.home)
      expect(container.querySelector(`main img[alt="${alt}"]`), alt).not.toBeNull();
    for (const label of fixture.ariaLabels.home)
      expect(container.querySelector(`[aria-label="${label}"]`), label).not.toBeNull();
    for (const [selector, value] of Object.entries(fixture.roleDescriptions.home))
      expect(container.querySelector(selector).getAttribute("aria-roledescription")).toBe(value);
  });
  it("keeps the header copy in every state", () => {
    const { container } = render(<App />, { route: "/" });
    const header = container.querySelector("header");
    const trigger = (name) => [...header.querySelectorAll(".nav-trigger")].find((b) => norm(b) === name);
    expect(shortfalls(header, "header")).toEqual([]);
    fireEvent.click(trigger("Plan your visit"));
    expect(shortfalls(header, "headerPlanOpen")).toEqual([]);
    fireEvent.click(trigger("The hill"));
    expect(shortfalls(header, "headerHillOpen")).toEqual([]);
    fireEvent.click(trigger("The hill"));
    fireEvent.click(header.querySelector(".mobile-switch"));
    expect(shortfalls(header, "headerMobileOpen")).toEqual([]);
  });
  it("keeps the interior template copy", async () => {
    const rates = render(<ContentPage page={pageByKey.rates} />);
    await settle(rates.container);
    expect(shortfalls(rates.container.querySelector(".page-banner"), "ratesBanner")).toEqual([]);
    expect(shortfalls(rates.container.querySelector(".page-aside"), "ratesAside")).toEqual([]);
    for (const label of fixture.ariaLabels.rates)
      expect(rates.container.querySelector(`[aria-label="${label}"]`), label).not.toBeNull();
    rates.unmount();

    const photos = render(<ContentPage page={pageByKey.photos} />);
    await settle(photos.container);
    expect(shortfalls(photos.container, "photosFigure")).toEqual([]);
    for (const alt of fixture.alts.photosFigure)
      expect(photos.container.querySelector(`img[alt="${alt}"]`)).not.toBeNull();
    photos.unmount();

    const park = render(<ContentPage page={pageByKey["memorial-park"]} />);
    await settle(park.container);
    for (const label of fixture.ariaLabels.memorialPark)
      expect(park.container.querySelector(`[aria-label="${label}"]`), label).not.toBeNull();
    park.unmount();
  });
  it("keeps the directory and not-found copy", () => {
    const dir = render(<Directory />);
    expect(shortfalls(dir.container.querySelector(".page-banner"), "directoryBanner")).toEqual([]);
    expect(shortfalls(dir.container.querySelector("section.directory"), "directoryLabels")).toEqual([]);
    expect(dir.container.querySelector("#search").getAttribute("placeholder")).toBe(fixture.directoryPlaceholder);
    for (const label of fixture.ariaLabels.directory)
      expect(dir.container.querySelector(`[aria-label="${label}"]`), label).not.toBeNull();
    dir.unmount();
    const missing = render(<App />, { route: "/no-such-page" });
    expect(shortfalls(missing.container.querySelector("main"), "notFound")).toEqual([]);
  });
  it("shows the loading message while content is pending", () => {
    const { container } = render(<ContentPage page={pageByKey.rates} load={() => new Promise(() => {})} />);
    expect(container.querySelector('[role="status"]').textContent).toBe(fixture.contentPending);
  });
  it("keeps the meta description", () => {
    const html = fs.readFileSync("index.html", "utf8");
    expect(html).toContain(`content="${fixture.metaDescription}"`);
  });
});

describe("the copy check catches removals (AC-014m negative checks)", () => {
  const removing = (pick) => {
    const { container } = render(<App />, { route: "/" });
    const main = container.querySelector("main");
    expect(count(main, "Tickets & passes")).toBeGreaterThanOrEqual(1); // hero link present
    expect(shortfalls(main, "home")).toEqual([]);
    pick(main).remove();
    return shortfalls(main, "home").map(([text]) => text);
  };
  it("flags a removed club statement", () => {
    expect(removing((m) => m.querySelector(".club h2"))).toContain("A hill built by a community.");
  });
  it("flags a removed plan line", () => {
    expect(removing((m) => m.querySelectorAll(".plan-copy")[1])).toContain("Find your size and reserve your gear.");
  });
  it("flags a removed hero link", () => {
    expect(removing((m) => m.querySelector(".hero .button"))).toContain("Tickets & passes");
  });
});
