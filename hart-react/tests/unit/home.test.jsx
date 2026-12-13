// The shared header, today's bulletin, hill photograph and visitor links.
import { describe, expect, it } from "vitest";
import { render, within } from "./render";
import Home from "../../src/components/Home";
import { address, donate, mainAction } from "../../src/site";
import { getSchedule } from "../../src/hours";
import { getEvents } from "../../src/events";
import { hillNow, seasonKey, todayAt } from "../../src/today";

const text = (el) => el.textContent.replace(/\s+/g, " ").trim();
const schedule = { ...getSchedule(), season: "2026/27" };
const before = { year: 2026, month: 12, day: 9, minutes: 720 };
const weekday = (minutes) => ({ year: 2027, month: 1, day: 12, minutes });
describe("home page structure",()=>{
  it("leads with the bulletin, hill and community before the guide, calendar and supporters",()=>{
    const {container}=render(<Home/>);
    const root=container.querySelector(".hh-home");
    expect(root.firstElementChild.getAttribute("aria-label")).toBe("Today at the hill");
    expect([...root.querySelectorAll("section")].map(s=>s.getAttribute("aria-labelledby"))).toEqual(["hh-title","family-title","hh-club","hh-events","supporters-title"]);
    expect(root.querySelector("table")).toBeNull();
  });
  it("never rolls old hours or promotions into today's report",()=>{
    const {container}=render(<Home/>);
    const strip=container.querySelector(".hh-today");
    expect(strip.querySelector("a[href='/hours']").textContent).toContain("Check hours");
    expect(strip.querySelector("a[href^='tel']").textContent).toContain("Call to check");
    expect(strip.textContent).not.toMatch(/Open|Closed/);
    expect(strip.textContent).toContain("$39 adult");
    expect(strip.querySelector("a[href^='tel']").getAttribute("href")).toBe("tel:+12509628006");
    expect(container.textContent).not.toMatch(/Buddy Week|2025\/26|Opening Day/);
    expect(container.textContent).toContain("No upcoming dates confirmed");
  });
  it("links to the guide, trip estimate, pass terms and club",()=>{
    const {container}=render(<Home/>);
    expect([...container.querySelectorAll(".home-links nav a")].map(a=>a.getAttribute("href"))).toEqual(["/plan","/rates#trip","/rates#season-passes","/about"]);
  });
});

describe("hero", () => {
  it("pairs one headline with the photograph and keeps the main action", () => {
    const { container } = render(<Home />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(text(container.querySelector("h1"))).toBe("Ride the Hart");
    expect(container.querySelector(".hh-cover h1")).not.toBeNull();
    const hero = container.querySelector(".hh-hero");
    expect(hero.querySelector(".hh-lede").textContent).toContain("over 22 acres");
    const action = within(hero.querySelector(".hh-actions")).getByRole("link", { name: mainAction.label });
    expect(action.getAttribute("href")).toBe("/rates");
    // The location line above the headline stays removed (D-044), and so does
    // the line that said how the hill stood today (D-066): the headline leads.
    expect(hero.querySelector(".location")).toBeNull();
    expect(hero.querySelector(".hh-status")).toBeNull();
    expect(hero.querySelector(".hh-cover img + h1")).not.toBeNull();
    expect(hero.querySelector("canvas, svg:not(.control-icon[aria-hidden='true'])")).toBeNull();
    expect(hero.querySelectorAll(".hh-actions a > .control-icon")).toHaveLength(2);
  });
});

describe("schedule interpretation", () => {
  it("requires a matching season",()=>expect(todayAt(getSchedule(),before).state).toBe("unconfirmed"));
  it("recognises the opening day",()=>expect(todayAt(schedule,before).opening.day).toBe(20));
  it.each([400,720,1300])("finds the weekday schedule at %d",minutes=>
    expect(todayAt(schedule,weekday(minutes)).row.open).toBe("9:00 am"));
  it("recognises holidays and weekends",()=>{
    expect(todayAt(schedule,{year:2026,month:12,day:25,minutes:720}).state).toBe("closed");
    expect(todayAt(schedule,{year:2027,month:1,day:16,minutes:720}).row.close).toBe("4:00 pm");
  });
  it("recognises the end of the season",()=>expect(todayAt(schedule,{year:2027,month:4,day:10,minutes:720},3).state).toBe("after"));
  it("reads Prince George's clock, whatever the visitor's own", () => {
    // 05:30 UTC on January 1 is still 9:30 pm on December 31 at the hill. The
    // year is before BC moved to UTC-7 all year (March 2026), so old and new
    // time zone data give the same answer.
    expect(hillNow(new Date("2026-01-01T05:30:00Z"))).toEqual({ year: 2025, month: 12, day: 31, minutes: 21 * 60 + 30 });
    expect(seasonKey(12, 31)).toBeLessThan(seasonKey(1, 1));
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
});

describe("the club and its photograph", () => {
  it("gives each community photo its own description and a way to view it", () => {
    const { container } = render(<Home />);
    const images = [...container.querySelectorAll(".family-photos button[aria-haspopup='dialog'] img")];
    expect(images).toHaveLength(5);
    expect(new Set(images.map(image => image.alt.trim()).filter(Boolean)).size).toBe(5);
    expect(container.querySelector(".family a[href^='https']").getAttribute("href")).toBe(donate);
    expect(container.querySelector(".visit-address").textContent).toContain(address.mailing);
    expect(container.querySelector(".home-links").textContent).toContain("cash, cheque, credit or debit");
    expect(container.querySelector("#hill-location iframe")).toBeNull();
  });
  it("shows the club's own photograph, with alt text and a size", () => {
    const { container } = render(<Home />);
    const imgs = [...container.querySelectorAll(".hh-hero img")];
    expect(imgs).toHaveLength(1);
    const [photo] = imgs;
    expect(photo.closest(".hh-hero")).not.toBeNull();
    expect(photo.getAttribute("src")).toBe("/media/hart-winter.webp");
    expect(photo.getAttribute("srcset")).toContain("/media/hart-winter-750.jpg 750w");
    expect(photo.getAttribute("alt")).toMatch(/Hart Ski Hill/);
    expect(photo.getAttribute("width")).toBe("1125");
    expect(photo.getAttribute("height")).toBe("1500");
    expect(photo.getAttribute("loading")).not.toBe("lazy");
    expect(photo.getAttribute("fetchpriority")).toBe("high");
    expect(photo.dataset.source).toBe("client");
    expect(container.querySelector(".hh-club a[href='/about']")).toBeTruthy();
  });
});
