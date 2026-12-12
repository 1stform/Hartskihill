// The home page (D-063): the hill at dusk. The headline on the slope, three
// cells on what is happening today, four ways onto the hill, the rates and
// hours tables, the season's events and the club. Every price, time and event
// is read from its own page; "today" is worked out from the schedule and a
// clock the tests pass in.
import { describe, expect, it } from "vitest";
import { render, within } from "./render";
import Home, { HomeFooter, HomeHeader } from "../../src/components/Home";
import { directions, mainAction, sections } from "../../src/site";
import { getConveyorRates, getRateTable } from "../../src/rates";
import { getSchedule } from "../../src/hours";
import { getEvents } from "../../src/events";
import { hillNow, seasonKey, todayAt } from "../../src/today";
import sponsors from "../../src/content/sponsors.json";

const hrefs = (root) => [...root.querySelectorAll("a")].map((a) => a.getAttribute("href"));
const text = (el) => el.textContent.replace(/\s+/g, " ").trim();
// Use matching dates for the schedule scenarios. The archived schedule
// itself is for the previous winter.
const schedule = { ...getSchedule(), season: "2026/27" };
// Wednesday, December 9, 2026, at noon: eleven days before opening day.
const before = { year: 2026, month: 12, day: 9, minutes: 720 };
// Tuesday, January 12, 2027.
const weekday = (minutes) => ({ year: 2027, month: 1, day: 12, minutes });

describe("the page's shape", () => {
  it("is one block of five sections, the hero first", () => {
    const { container } = render(<Home />);
    expect(container.children).toHaveLength(1);
    const root = container.firstElementChild;
    expect(root.className).toBe("hh hh-home");
    expect([...root.children].map((s) => s.tagName)).toEqual(Array(5).fill("SECTION"));
    expect(root.firstElementChild.className).toBe("hh-hero");
  });
  it("names every section, by its heading or its own label", () => {
    const { container } = render(<Home />);
    for (const section of container.querySelectorAll("section")) {
      const id = section.getAttribute("aria-labelledby");
      if (id) expect(container.querySelector("#" + id)?.tagName, id).toMatch(/^H[12]$/);
      else expect(section.getAttribute("aria-label")).toBeTruthy();
    }
    expect([...container.querySelectorAll("h2")].map((h) => h.textContent)).toEqual([
      "Plan your visit",
      "Rates for 2026/27",
      "Hours",
      "What’s on at the Hart",
      "A club, not a resort",
    ]);
  });
});

describe("hero", () => {
  it("has one headline, on the slope, and the site's main action", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(text(container.querySelector("h1"))).toBe("Ride the Hart");
    expect(container.querySelector(".hh-run h1")).not.toBeNull();
    const hero = container.querySelector(".hh-hero");
    expect(hero.querySelector(".hh-lede").textContent).toContain("inside city limits");
    const action = within(hero.querySelector(".hh-actions")).getByRole("link", { name: mainAction.label });
    expect(action.getAttribute("href")).toBe("/rates");
    // The location line above the headline stays removed (D-044), and so does
    // the line that said how the hill stood today (D-066): the headline leads.
    expect(hero.querySelector(".location")).toBeNull();
    expect(hero.querySelector(".hh-status")).toBeNull();
    expect(hero.querySelector(".hh-run").firstElementChild.tagName).toBe("H1");
  });
  it("draws the trees and lamps as decoration, hidden from readers", () => {
    const { container } = render(<Home />);
    const ridge = container.querySelector(".hh-ridge");
    expect(ridge.getAttribute("aria-hidden")).toBe("true");
    expect(ridge.querySelectorAll(".hh-tree")).toHaveLength(5);
    expect(ridge.querySelectorAll(".hh-lamp")).toHaveLength(2);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("today at the hill", () => {
  const cells = (container) =>
    [...container.querySelectorAll(".hh-today-cell")].map((cell) => [
      cell.querySelector(".hh-today-label").textContent,
      cell.querySelector(".hh-today-value").textContent,
    ]);
  it("says where to look until the clock is read (the prerendered page)", () => {
    const { container } = render(<Home now={null} />);
    // The effect reads the clock after mounting; the first HTML carries none.
    expect(container.querySelector(".hh-today-cell")).not.toBeNull();
    const first = todayAt(getSchedule(), null);
    expect(first.state).toBeNull();
  });
  it("never rolls last winter's schedule forward or advertises an old opening day", () => {
    const { container } = render(<Home now={before} />);
    expect(cells(container)[0]).toEqual(["Lift hours", "250-962-8006"]);
    expect(container.querySelector(".hh-today a").getAttribute("href")).toBe("tel:+12509628006");
    expect(container.querySelector(".hh-hours .is-today")).toBeNull();
    expect(container.querySelector(".hh-today").textContent).not.toContain("Opening Day");
    expect(todayAt(getSchedule(), weekday(720)).state).toBe("unconfirmed");
  });
  it("counts down to opening day before the season", () => {
    const { container } = render(<Home schedule={schedule} now={before} />);
    expect(cells(container)).toEqual([
      ["Lifts today", "Open from December 20"],
      ["Day ticket", "$39 adult, $28 child"],
      ["Next at the hill", "Opening Day"],
    ]);
    expect(container.querySelector(".hh-today-note").textContent).toContain(
      "Lifts run 10:00 am to 4:00 pm on opening day.",
    );
    const marked = container.querySelectorAll(".hh-hours .is-today");
    expect(marked).toHaveLength(1);
    expect(text(marked[0].querySelector("th"))).toBe("Dec 20-23Opening day");
  });
  it.each([[weekday(400)], [weekday(720)], [weekday(1300)]])("follows a weekday's hours (%o)", (now) => {
    const { container } = render(<Home schedule={schedule} now={now} />);
    expect(cells(container)[0]).toEqual(["Lifts today", "9:00 am to 9:00 pm"]);
    expect(text(container.querySelector(".hh-hours .is-today th"))).toBe("Jan 5 onward (weekdays)Today");
  });
  it("uses the weekend row on a Saturday and the closed row on December 25", () => {
    const saturday = render(<Home schedule={schedule} now={{ year: 2027, month: 1, day: 16, minutes: 720 }} />);
    expect(cells(saturday.container)[0][1]).toMatch(/ to 4:00 pm$/);
    expect(text(saturday.container.querySelector(".hh-hours .is-today th"))).toBe("Jan 5 onward (weekends)Today");
    saturday.unmount();
    const closed = render(<Home schedule={schedule} now={{ year: 2026, month: 12, day: 25, minutes: 720 }} />);
    expect(cells(closed.container)[0]).toEqual(["Lifts today", "Closed today"]);
    expect(text(closed.container.querySelector(".hh-hours .is-today"))).toBe("Dec 25TodayClosed");
  });
  it("closes for the season after the last month with an event", () => {
    const { container } = render(<Home schedule={schedule} now={{ year: 2027, month: 4, day: 10, minutes: 720 }} />);
    expect(cells(container)[0]).toEqual(["Lifts today", "Closed for the season"]);
    expect(container.querySelector(".hh-hours .is-today")).toBeNull();
    expect(container.querySelector(".is-past")).toBeNull();
  });
  it("names the next event and dims the ones gone by", () => {
    const { container } = render(<Home schedule={schedule} now={{ year: 2027, month: 2, day: 10, minutes: 720 }} />);
    expect(text(container.querySelector(".hh-today-cell:last-child .hh-today-value"))).toBe(
      "Live Music with G. Michael Peters 6pm to 9pm",
    );
    const past = [...container.querySelectorAll(".hh-music li.is-past .hh-event-date")].map((d) => d.textContent);
    expect(past).toEqual(["Jan 9", "Jan 16", "Jan 23", "Jan 30", "Feb 6"]);
  });
  it("reads Prince George's clock, whatever the visitor's own", () => {
    // 05:30 UTC on January 1 is still 9:30 pm on December 31 at the hill. The
    // year is before BC moved to UTC-7 all year (March 2026), so old and new
    // time zone data give the same answer.
    expect(hillNow(new Date("2026-01-01T05:30:00Z"))).toEqual({ year: 2025, month: 12, day: 31, minutes: 21 * 60 + 30 });
    expect(seasonKey(12, 31)).toBeLessThan(seasonKey(1, 1));
  });
});

describe("four ways onto the hill", () => {
  it("quotes its prices and dates from the rates and events pages", () => {
    const { container } = render(<Home schedule={schedule} now={before} />);
    const ways = [...container.querySelectorAll(".hh-way")];
    expect(ways.map((w) => w.querySelector("h3").textContent)).toEqual([
      "First time on snow",
      "A day or a night out",
      "Here all winter",
      "Into the park",
    ]);
    expect(ways[0].textContent).toContain("for $20 a day (6 to 12 years: $15).");
    expect(ways[1].textContent).toContain("A full day is $39 for adults.");
    expect(ways[1].textContent).toContain("it’s $37.");
    expect(ways[2].textContent).toContain("A season pass is $399 for adults and $959 for a family.");
    expect(ways[2].textContent).toContain("Buddy Week in March");
    expect(ways[3].textContent).toContain("Check with the club before heading out on March 7.");
    expect(ways.map((w) => hrefs(w))).toEqual([
      ["https://www.hartsnowschool.com/", "/pre-book-equipment"],
      ["/rates"],
      ["/rates#season-passes"],
      ["/events"],
    ]);
  });
  it("leaves a price out when the rates cannot be read", () => {
    const { container } = render(<Home table={{ season: null, rows: [] }} conveyor={[]} />);
    const ways = container.querySelector(".hh-ways").textContent;
    expect(ways).not.toMatch(/\$/);
    expect(container.querySelector("#rates")).toBeNull();
    expect(container.querySelector("h1")).not.toBeNull();
  });
});

describe("rates (AC-006b)", () => {
  it("shows every row of the rates page's table, nothing retyped", () => {
    const { container } = render(<Home />);
    const table = getRateTable();
    const show = (price) => (price === "$0" ? "Free" : price);
    const rows = [...container.querySelectorAll("#rates tbody tr")].map((tr) =>
      [...tr.children].map((cell) => cell.textContent),
    );
    expect(rows.slice(0, table.rows.length)).toEqual(
      table.rows.map((r) => [r.label + (r.detail || ""), show(r.full), show(r.half), show(r.season)]),
    );
    expect(rows[0]).toEqual(["Adult", "$39", "$37", "$399"]);
    expect(rows[4]).toEqual(["Infant Passunder 5yrs", "Free", "Free", "$5"]);
    expect(rows[5]).toEqual(["Senior65 years +", "Free", "Free", "$5"]);
    expect(rows[6]).toEqual(["Family", "$109", "$99", "$959"]);
  });
  it("lists the conveyor-only tickets under their own heading", () => {
    const { container } = render(<Home />);
    const rows = [...container.querySelectorAll("#rates tbody tr")];
    const at = rows.findIndex((tr) => tr.className === "hh-sub");
    expect(rows[at].firstElementChild.textContent).toBe("Conveyor only");
    expect(rows.slice(at + 1).map((tr) => [...tr.children].map((c) => c.textContent))).toEqual(
      getConveyorRates().map((r) => [r.label, r.full, r.half, ""]),
    );
    expect(rows.slice(at + 1)).toHaveLength(2);
  });
  it("names the season the rates page gives, and links the main action", () => {
    const { container } = render(<Home />);
    const rates = container.querySelector("#rates");
    expect(rates.querySelector("h2").textContent).toBe("Rates for 2026/27");
    expect(within(rates).getByRole("link", { name: mainAction.label }).getAttribute("href")).toBe("/rates");
  });
});

describe("hours (D-061)", () => {
  it("prints the schedule's rows in the hours page's own words", () => {
    // Out of season, so no row carries a "Today" tag.
    const { container } = render(<Home now={{ year: 2027, month: 4, day: 10, minutes: 720 }} />);
    const rows = [...container.querySelectorAll("#hours tbody tr")].map((tr) =>
      [...tr.children].map((cell) => cell.textContent),
    );
    expect(rows).toEqual([
      ["Dec 20-23", "10:00 am", "4:00 pm"],
      ["Dec 24", "10:00 am", "2:00 pm"],
      ["Dec 25", "Closed"],
      ["Dec 26-30", "10:00 am", "4:00 pm"],
      ["Dec 31", "10:00 am", "2:00 pm"],
      ["Jan 1-4", "10:00 am", "4:00 pm"],
      ["Jan 5 onward (weekdays)", "9:00 am", "9:00 pm"],
      ["Jan 5 onward (weekends)", "10:00 am", "4:00 pm"],
    ]);
    expect(container.querySelector("#hours caption").textContent).toBe(
      "The 2025/26 schedule. Hours and dates are subject to change.",
    );
    expect(hrefs(container.querySelector("#hours"))).toEqual(["/hours"]);
  });
  it("leaves the hours out when the schedule cannot be read", () => {
    const { container } = render(<Home schedule={null} now={before} />);
    expect(container.querySelector("#hours")).toBeNull();
    expect(text(container.querySelector(".hh-today-value"))).toBe("Check the schedule");
    expect(getSchedule([])).toBeNull();
  });
});

describe("events", () => {
  it("reads every line of the events page", () => {
    const events = getEvents();
    expect(events).toHaveLength(23);
    expect(events[0]).toEqual({ month: 12, day: 5, endDay: null, music: null, time: null, name: "Ladies Night FUN-raiser", note: "6pm to 9pm" });
    expect(events.find((e) => e.endDay === 27)).toMatchObject({ month: 3, day: 23, name: "Buddy Week" });
    expect(events.filter((e) => e.music).map((e) => e.music)).toEqual([
      "Brian Pataky", "Chris Goodwin", "Dean Chandler", "Teresa Jordan", "John Heroux",
      "G. Michael Peters", "Haywire Honky Tonk", "Beetlekill", "Rowan Siebert", "Dean Chandler",
    ]);
    // A line with no date keeps its column's month.
    expect(events.filter((e) => !e.day).map((e) => [e.month, e.name])).toEqual([
      [2, "National Ski and Snowboard Day with the world #pushupchallenge"],
      [3, "Shred the Night"],
    ]);
    expect(getEvents([])).toEqual([]);
  });
  it("lists the hill's days and the live music nights apart", () => {
    const { container } = render(<Home />);
    const days = [...container.querySelectorAll(".hh-event-list li")];
    expect(days).toHaveLength(13);
    expect(days.slice(0, 4).map((li) => [li.querySelector(".hh-event-date").textContent, li.querySelector(".hh-event-name").textContent])).toEqual([
      ["Dec 5", "Ladies Night FUN-raiser"],
      ["Dec 20", "Opening Day"],
      ["Dec 20 to 21", "PSIC Level 1 Course"],
      ["Dec 23", "Ski with Santa"],
    ]);
    const music = container.querySelector(".hh-music");
    expect(music.querySelector("p").textContent).toBe("6pm to 9pm, while the lifts are still running.");
    expect(music.querySelectorAll("li")).toHaveLength(10);
    expect(hrefs(container.querySelector("#events"))).toEqual(["tel:+12509628006", "/events", "/events"]);
  });
  it("is left out when the events page has none", () => {
    const { container } = render(<Home events={[]} />);
    expect(container.querySelector("#events")).toBeNull();
    expect(container.querySelectorAll(".hh-today-cell")).toHaveLength(3);
    expect(container.querySelector(".hh-today-cell:last-child a").getAttribute("href")).toBe(directions);
  });
});

describe("the club and its photograph", () => {
  it("shows the club's own photograph, with alt text and a size", () => {
    const { container } = render(<Home />);
    const imgs = [...container.querySelectorAll("img")];
    expect(imgs).toHaveLength(1);
    const [photo] = imgs;
    expect(photo.closest(".hh-club")).not.toBeNull();
    expect(photo.getAttribute("src")).toBe("/media/hart-winter.webp");
    expect(photo.getAttribute("srcset")).toContain("/media/hart-winter-750.jpg 750w");
    expect(photo.getAttribute("alt")).toMatch(/Hart Ski Hill/);
    expect(photo.getAttribute("width")).toBe("1125");
    expect(photo.getAttribute("height")).toBe("1500");
    expect(photo.getAttribute("loading")).toBe("lazy");
    expect(photo.dataset.source).toBe("client");
    expect(hrefs(container.querySelector(".hh-club"))).toEqual(["/about"]);
  });
});

describe("the home page's own header and footer", () => {
  it("carries the club's reverse logo, visitor links, search and the main action", () => {
    const { container } = render(<HomeHeader />);
    const header = container.querySelector("header.hh.hh-top");
    const brand = header.querySelector("a.hh-brand");
    expect(brand.getAttribute("aria-label")).toBe("Hart Ski Hill");
    expect(brand.querySelector("img").getAttribute("src")).toBe("/brand/hart-ski-hill-horizontal-reverse-280.png");
    expect(header.querySelector(".hh-skip").getAttribute("href")).toBe("#main");
    expect(hrefs(header.querySelector("nav"))).toEqual(["/hours", "/snow-school", "/rentals", "/events", "/plan", "/about", "/contact", "/rates"]);
    expect(within(header).getByRole("link", { name: mainAction.label })).toBeTruthy();
  });
  it("opens and closes the phone menu from its button", () => {
    const { container, getByRole } = render(<HomeHeader />);
    const button = getByRole("button", { name: "Menu" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("aria-controls")).toBe(container.querySelector("nav").id);
    button.click();
    return Promise.resolve().then(() => {
      expect(getByRole("button", { name: "Close" }).getAttribute("aria-expanded")).toBe("true");
      expect(container.querySelector("nav").className).toContain("is-open");
    });
  });
  it("gives the way there, the club's contacts, the site map and the sponsors", () => {
    const { container } = render(<HomeFooter />);
    const footer = container.querySelector("footer.hh.hh-foot");
    expect(footer.querySelector("h2").textContent).toBe("We’d love to have you visit");
    expect(footer.querySelector("address a").getAttribute("href")).toBe(directions);
    expect(hrefs(footer)).toEqual(expect.arrayContaining(["tel:+12509628006", "mailto:manager@hartskihill.com", "/all-pages"]));
    for (const group of sections)
      expect(
        [...footer.querySelectorAll(`nav[aria-labelledby="hh-foot-${group.id}"] a`)].map((a) => a.textContent),
      ).toEqual(group.links.map(([, label]) => label));
    for (const sponsor of sponsors) expect(footer.textContent).toContain(sponsor.name);
  });
});

describe("the skier (D-064, D-067)", () => {
  it("lives in a layer over the header, in plain shapes, and says nothing", () => {
    const { container } = render(<HomeHeader />);
    const layer = container.querySelector("header.hh-top > .hh-skier");
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.textContent).toBe("");
    expect(layer.nextSibling).toBeNull();
    // Rounded bars for the pole, legs, coat and head, and one more for the skis.
    expect(layer.querySelectorAll(".hh-skier-fig .hh-skier-body .hh-limb")).toHaveLength(6);
    expect(layer.querySelectorAll(".hh-skier-fig .hh-skier-skis")).toHaveLength(1);
    expect(layer.querySelector("svg, img")).toBeNull();
  });
  it("is told where the letters are by an empty mark at the end of the headline", () => {
    const { container } = render(<Home />);
    const mark = container.querySelector("h1 .hh-skier-mark");
    expect(mark.getAttribute("aria-hidden")).toBe("true");
    expect(mark.textContent).toBe("");
    expect(mark.parentElement.textContent).toBe("Ride the Hart");
    expect(mark.nextSibling).toBeNull();
    // The figure itself is not in the page's body.
    expect(container.querySelector(".hh-skier-fig")).toBeNull();
  });
});
