// The home page (D-060): the kit's place plan. The hill's photograph with the
// words under it, the visit block on screen two, the day tickets and season
// passes, then the club and its snow school. One layout at every width: the
// kit's grid restacks it, so nothing here depends on the window.
import { describe, expect, it } from "vitest";
import { render, within } from "./render";
import Home from "../../src/components/Home";
import { directions, mainAction } from "../../src/site";
import { getDayRates } from "../../src/rates";

const hrefs = (root) => [...root.querySelectorAll("a")].map((a) => a.getAttribute("href"));
const sections = (container) => [...container.children].filter((el) => el.tagName === "SECTION");

describe("the page's shape", () => {
  it("is four sections, side by side under main, the hero first", () => {
    const { container } = render(<Home />);
    expect(sections(container).map((s) => s.id || s.className)).toEqual(["hero hero--place", "visit", "tickets", "club"]);
    expect(container.children).toHaveLength(4);
  });
  it("names every section, by its heading or its own label", () => {
    const { container } = render(<Home />);
    for (const section of sections(container)) {
      const id = section.getAttribute("aria-labelledby");
      if (id) expect(container.querySelector("#" + id)?.tagName, id).toMatch(/^H[12]$/);
      else expect(section.getAttribute("aria-label")).toBeTruthy();
    }
    expect([...container.querySelectorAll("h2")].map((h) => h.textContent)).toEqual([
      "Day tickets and season passes",
      "Lessons and rentals for all ages",
    ]);
  });
});

describe("hero (AC-004a, AC-006a)", () => {
  it("shows the club's own photograph of the hill, with nothing laid over it", () => {
    const { container } = render(<Home />);
    const hero = container.querySelector("section.hero.hero--place[data-enter]");
    const photo = hero.querySelector(":scope > img.hero__bg");
    expect(photo.getAttribute("src")).toBe("/media/hart-winter.webp");
    expect(photo.getAttribute("srcset")).toContain("/media/hart-winter-750.jpg 750w");
    expect(photo.getAttribute("alt")).toMatch(/Hart Ski Hill/);
    expect(photo.getAttribute("fetchpriority")).toBe("high");
    expect(photo.dataset.source).toBe("client");
    expect(hero.querySelectorAll("img")).toHaveLength(1);
  });
  it("names the category and the place, with one hard fact and one button", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(container.querySelector("h1").textContent).toBe("Community ski hill in Prince George");
    const hero = container.querySelector(".hero");
    expect(hero.querySelector(".hero__lead").textContent).toContain("15 minutes from downtown");
    const action = within(hero).getByRole("link", { name: mainAction.label });
    expect(action.getAttribute("href")).toBe("/rates");
    expect(hrefs(hero)).toEqual(["/rates"]);
    // The location line above the headline stays removed (D-044).
    expect(hero.querySelector(".location")).toBeNull();
  });
});

describe("visit (the second screen)", () => {
  it("keeps the real address, phone and the way there", () => {
    const { container } = render(<Home />);
    const visit = container.querySelector("#visit[data-place='visit']");
    const address = visit.querySelector("address.visit__address a");
    expect(address.textContent).toBe("3740 Winslow CrescentPrince George, BC");
    expect(address.getAttribute("href")).toBe(directions);
    expect(visit.querySelector("a.visit__phone").getAttribute("href")).toBe("tel:+12509628006");
    expect(within(visit).getByRole("link", { name: "Get directions" }).getAttribute("href")).toBe(directions);
    expect(within(visit).getByRole("link", { name: "See holiday hours" }).getAttribute("href")).toBe("/hours");
  });
  it("gives the hours from the hours page and how to pay", () => {
    const { container } = render(<Home />);
    const hours = [...container.querySelectorAll("#visit dl.hours > *")].map((el) => el.textContent);
    expect(hours).toEqual(["Weekdays", "9:00 am to 9:00 pm", "Weekends", "10:00 am to 4:00 pm"]);
    expect(container.querySelector("#visit .visit__rows").textContent).toContain("Cash, cheque, credit or debit");
  });
  it("holds the page's one moment, on its photograph", () => {
    const { container } = render(<Home />);
    const moments = container.querySelectorAll("[data-moment]");
    expect(moments).toHaveLength(1);
    expect(moments[0].dataset.moment).toBe("picture-develops");
    expect(moments[0].closest("#visit")).toBeTruthy();
  });
});

describe("day tickets and season passes (AC-006b)", () => {
  it("shows the prices from rates.json, nothing retyped", () => {
    const { container } = render(<Home />);
    const rates = getDayRates();
    const group = (id) =>
      [...container.querySelectorAll(`ul[aria-labelledby='${id}'] > li`)].map((li) => [
        li.querySelector(".rows__name").textContent,
        li.querySelector(".rows__value").textContent,
      ]);
    expect(group("full-day")).toEqual(rates.map((r) => [r.label, r.full]));
    expect(group("half-day")).toEqual(rates.map((r) => [r.label, r.half]));
    expect(group("season-pass")).toEqual(rates.map((r) => [r.label, r.season]));
    expect(group("full-day")).toEqual([
      ["Adult", "$39"],
      ["Student", "$36"],
      ["Youth", "$33"],
      ["Child", "$28"],
      ["Family", "$109"],
    ]);
  });
  it("says who skis free, in the rates page's own words", () => {
    const { container } = render(<Home />);
    expect(container.querySelector("#tickets .head-row__side p").textContent).toBe(
      "Free all day: Infant Pass (under 5yrs) and Senior (65 years +).",
    );
    const none = render(<Home freeRates={[]} />).container;
    expect(none.querySelector("#tickets .head-row__side p")).toBeNull();
  });
  it("links to the full rates page", () => {
    const { container } = render(<Home />);
    expect(hrefs(container.querySelector("#tickets"))).toEqual(["/rates"]);
  });
  it("leaves the season passes out when the rates have none", () => {
    const rates = getDayRates().map(({ label, full, half }) => ({ label, full, half }));
    const { container } = render(<Home dayRates={rates} />);
    expect(container.querySelector("#season-pass")).toBeNull();
    expect(container.querySelector("#full-day")).not.toBeNull();
  });
  it("is left out when there are no rates", () => {
    const { container } = render(<Home dayRates={[]} />);
    expect(container.querySelector("#tickets")).toBeNull();
    expect(container.querySelector("h1")).not.toBeNull();
  });
});

describe("lessons and rentals (D-061)", () => {
  it("links the snow school and the rental pre-booking", () => {
    const { container } = render(<Home />);
    const club = container.querySelector("#club");
    expect(club.textContent).toContain("Hart Snow School");
    expect(club.textContent).toContain("24 hours ahead");
    expect(new Set(hrefs(club))).toEqual(
      new Set(["/snow-school", "/pre-book-equipment"]),
    );
    expect(club.querySelectorAll(".trio a.pl-photo")).toHaveLength(3);
  });
});

describe("hours and the beginners' lift come from their pages (D-061)", () => {
  it("prints the schedule's regular hours and its season", () => {
    const { container } = render(<Home />);
    const visit = container.querySelector("#visit");
    expect(visit.textContent).toContain("Regular hours, 2025/26 season");
    const rows = [...visit.querySelectorAll(".hours dt")].map((dt) => [
      dt.textContent,
      dt.nextElementSibling.textContent,
    ]);
    expect(rows).toEqual([
      ["Weekdays", "9:00 am to 9:00 pm"],
      ["Weekends", "10:00 am to 4:00 pm"],
    ]);
  });
  it("leaves the hours out when the schedule cannot be read", () => {
    const { container } = render(<Home hours={null} />);
    expect(container.querySelector("#visit .hours")).toBeNull();
  });
  it("quotes the conveyor-only tickets from the rates page", () => {
    const { container } = render(<Home />);
    const note = container.querySelector(".tickets__note").textContent;
    expect(note).toContain("Adult $20 full day, $15 half day or night");
    expect(note).toContain("6 to 12 years $15 full day, $10 half day or night");
  });
});

describe("photographs (D-060)", () => {
  it("gives every image alt text, a size, and says whose it is", () => {
    const { container } = render(<Home />);
    const imgs = [...container.querySelectorAll("img")];
    // The hero, the visit photograph and the lessons trio; the strip of four
    // details carried no information and left in D-061.
    expect(imgs).toHaveLength(5);
    for (const img of imgs) {
      expect(img.getAttribute("alt")).toBeTruthy();
      expect(img.getAttribute("width")).toBeTruthy();
      expect(img.getAttribute("height")).toBeTruthy();
      expect(["client", "stand-in"]).toContain(img.dataset.source);
    }
    // Every photograph below the first screen waits to load.
    for (const img of imgs.slice(1)) expect(img.getAttribute("loading")).toBe("lazy");
  });
  it("draws nothing: no SVG on the page", () => {
    const { container } = render(<Home />);
    expect(container.querySelector("svg")).toBeNull();
  });
});
