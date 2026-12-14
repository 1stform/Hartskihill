import { expect, test } from "@playwright/test";
import { localDate } from "../../src/bulletin.mjs";
import { open } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

function bulletin() {
  const feed = JSON.parse(readFileSync("public/hill.json", "utf8"));
  const day = localDate();
  feed.report = {
    status: "Open",
    lifts: "Magic carpet",
    snow: 45,
    temperature: -8,
    note: "Fresh tracks",
  };
  feed.reported = feed.updated = new Date().toISOString();
  feed.hours = [
    {
      from: day,
      to: day,
      days: "Daily",
      open: "00:00",
      half: "13:00",
      close: "23:59",
      closed: false,
    },
  ];
  feed.events = [1, 2, 3, 4].map((i) => ({
    title: "Hill night " + i,
    date: "2099-01-0" + i,
    start: "",
    end: "",
    note: "",
  }));
  return feed;
}

test("the status strip, next three events and posted half day use the staff feed", async ({
  page,
}) => {
  const feed = bulletin();
  await page.route("**/hill.json", (r) => r.fulfill({ json: feed }));
  await open(page, "/", 375);
  const strip = page.locator(".hh-today");
  await expect(strip).toContainText("-8 °C");
  await expect(strip).toContainText("Magic carpet");
  await expect(page.locator(".calendar-day")).toHaveCount(3);
  await expect(page.locator(".calendar-day").last()).toContainText("Hill night 3");
  await page.goto("/rates");
  await expect(page.locator(".rate-rules")).toContainText("1 pm");
});

test("pass value, family savings and extras persist across visits in this tab", async ({
  page,
}) => {
  await open(page, "/rates", 375);
  const result = page.locator(".comparison-result");
  await expect(result).toContainText("11 visits");
  await expect(result).toContainText("$69");
  await page.getByLabel("Ticket type").selectOption("half");
  await expect(result).toContainText("$45");
  await page.getByText("All prices", { exact: true }).click();
  await expect(page.locator("#price-list h2")).toBeInViewport();
  await page.getByText("Trip calculator", { exact: true }).click();
  for (const rider of ["Adult", "Adult", "Child", "Child"])
    await page.getByLabel("Add one " + rider + " ticket").click();
  await expect(page.locator("output")).toHaveText("Estimated total $134");
  await expect(page.getByText(/Switch to a family/)).toHaveCount(0);
  await page.getByLabel(/The club confirmed/).check();
  await page.getByText("Switch to a family ticket and save $25").click();
  await page.getByLabel("Add one rental").click();
  await page.getByLabel("Price per rental").fill("28");
  await page.getByLabel("Visit date").fill("2099-01-01");
  await page.getByText("View hill map").click();
  await page.getByRole("link", { name: "Trip calculator" }).click();
  await expect(page.locator("output")).toHaveText("Estimated total $137");
  await expect(page.getByLabel("Visit date")).toHaveValue("2099-01-01");
  await page.reload();
  await expect(page.locator("output")).toHaveText("Estimated total $137");
  await page.getByText("Reset", { exact: true }).click();
  await expect(page.locator("output")).toHaveText("Estimated total $0");
});

test("equipment choices, lessons, map links and an unsent item report", async ({ page }) => {
  await open(page, "/rentals", 320);
  await page.getByRole("button", { name: "Snowboard", exact: true }).click();
  await page.getByLabel("Height (cm)").fill("170");
  await page.getByLabel("Foot length (cm)").fill("25.5");
  await expect(page.locator(".fit-result")).toContainText("Snowboard · 150 cm");
  await expect(page.locator(".fit-result")).toContainText("Mondo 25.5");
  await page.goto("/snow-school");
  await page.getByRole("button", { name: "Intermediate" }).click();
  await page.getByLabel("Rider age").selectOption("6–12");
  await expect(page.locator(".lesson-advice")).toContainText("children’s group");
  await page.goto("/contact#lost");
  await page.getByLabel("Missing item").fill("Ski & strap");
  await page.getByLabel("Date and location").fill("Friday at the lodge");
  await page.getByLabel("Your name").fill("Taylor");
  await page.getByLabel("Email address").fill("taylor@example.org");
  await page.getByLabel("Message", { exact: true }).fill("Green strap");
  await page.getByRole("button", { name: "Preview message" }).click();
  await expect(page.locator(".message-review")).toContainText("Ski & strap");
  await expect(page.locator(".message-review")).toContainText("Friday at the lodge");
  await expect(page.locator(".contact-message a")).toHaveCount(0);
  await expect(page.locator(".map-links a")).toHaveCount(2);
});

test("forecast loads on demand and lift alerts respond to changes in the open tab", async ({
  page,
}) => {
  const feed = bulletin();
  feed.hours = [];
  await page.route("**/hill.json", (r) => r.fulfill({ json: feed }));
  let weather = 0;
  await page.route("https://api.open-meteo.com/**", (r) => {
    weather++;
    return r.fulfill({
      json: {
        daily: {
          time: [localDate()],
          temperature_2m_min: [-12],
          temperature_2m_max: [-5],
          snowfall_sum: [3],
        },
      },
    });
  });
  await open(page, "/hours", 375);
  expect(weather).toBe(0);
  await page.getByText("Show 3-day forecast").click();
  await expect(page.locator(".forecast")).toContainText("3 cm new snow");
  await page.getByText("Watch for lift changes").click();
  await page.waitForLoadState("networkidle");
  feed.report.status = "Closed";
  feed.updated = new Date().toISOString();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByRole("alert")).toContainText("Closed");
  await expect(page.locator(".measurements")).not.toContainText("Magic carpet");
});

for (const route of ["/", "/about", "/contact", "/snow-school"]) {
  test("accessible at narrow width " + route, async ({ page }) => {
    await open(page, route, 320);
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test("package prices follow staff quotes and the chosen package survives a reload", async ({
  page,
}) => {
  const feed = bulletin();
  Object.assign(feed.extras, { ski: 27, board: 32.5, group: 75, rental: 20 });
  await page.route("**/hill.json", (r) => r.fulfill({ json: feed }));
  await open(page, "/rates#trip", 375);
  await page.getByLabel("Add one rental").click();
  await expect(page.locator("output")).toContainText("$20");
  await page.getByRole("combobox", { name: "Equipment", exact: true }).selectOption("board");
  await page.getByLabel("Add one lesson").click();
  await expect(page.locator("output")).toContainText("Subtotal $32.50");
  await page.getByLabel("Lesson format").selectOption("group");
  await expect(page.locator("output")).toContainText("Estimated total $107.50");
  await expect(page.locator("output")).toBeInViewport();
  await page.reload();
  await expect(page.locator("output")).toContainText("Estimated total $107.50");
});

test("a first opening alert works from unconfirmed and a failed feed clears the report", async ({
  page,
}) => {
  let feed = { ...JSON.parse(readFileSync("public/hill.json", "utf8")), hours: [], events: [] };
  const refresh = () =>
    page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.route("**/hill.json", (r) =>
    feed ? r.fulfill({ json: feed }) : r.fulfill({ status: 503 }),
  );
  await open(page, "/hours", 375);
  await page.getByText("Watch for lift changes").click();
  await page.waitForLoadState("networkidle");
  feed = bulletin();
  feed.hours = [];
  await refresh();
  await expect(page.getByRole("alert")).toContainText("Open");
  await page.goto("/");
  await expect(page.locator(".calendar-day")).toHaveCount(3);
  feed = null;
  await refresh();
  await expect(page.locator(".hh-today")).toContainText("Offline");
  await expect(page.locator(".calendar-day")).toHaveCount(0);
  await expect(page.locator(".hh-today")).not.toContainText("Magic carpet");
});

test("after closing, the strip and schedule point to the same next opening", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-14T01:45:00Z"));
  await open(page, "/", 1040);
  const strip = page.locator(".hh-today");
  expect((await strip.innerText()).match(/Closed/g)).toHaveLength(1);
  await expect(strip.locator("time")).toHaveAttribute("datetime", "2026-12-19");
  await expect(strip.locator("time")).toContainText("10 am");
  const scheduleLink = strip.getByRole("link", { name: "Full schedule" });
  // Check the first pixel where the extra links return and the opening label expands.
  for (const width of [761, 768, 820, 821, 941, 1040]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(strip.locator(".strip-ticket")).toBeInViewport({ ratio: 1 });
    await expect(scheduleLink).toBeInViewport({ ratio: 1 });
    expect((await strip.boundingBox()).height, `strip at ${width}px`).toBeLessThanOrEqual(48);
  }
  await scheduleLink.click();
  await expect(page).toHaveURL(/\/hours#schedule$/);
  await expect(page.locator("#schedule")).toBeInViewport();
  await expect(page.locator(".lift-schedule")).toContainText("Dates and hours may change.");
  await expect(page.locator(".hours-today time")).toHaveAttribute("datetime", "2026-12-19");
  const schedule = page.getByRole("table", { name: "Lift schedule" });
  const next = schedule.getByRole("row", { name: /Next opening/ });
  await expect(next).toContainText("Dec 19–23");
  await expect(next.getByRole("cell")).toHaveText(["10 am to 4 pm", "1 pm"]);
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    const box = await schedule.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("the phone strip links to today's hours and the next posted day skips Christmas", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-24T23:30:00Z"));
  await open(page, "/", 375);
  const strip = page.locator(".hh-today");
  await expect(strip.locator("time")).toHaveAttribute("datetime", "2026-12-26");
  await expect(strip.locator(".strip-weather")).toBeVisible();
  await strip.locator(".strip-hours").click();
  await expect(page.locator(".report-line")).toHaveText("Closed");
  await expect(page.locator(".hours-today time")).toHaveAttribute("datetime", "2026-12-26");
  await expect(page.getByRole("row", { name: /Dec 25/ })).toContainText("Closed");
});

test("photo and map credits use the shared navigation and keep the old address", async ({ page }) => {
  await open(page, "/all-pages", 390);
  await expect(page.locator("footer a[href='/credits']")).toHaveCount(0);
  await expect(page.locator("footer").getByRole("link", { name: "Made by First Form" }))
    .toHaveAttribute("href", "https://1stform.ca/");
  await page.getByRole("link", { name: "Photo and map credits" }).click();
  await expect(page).toHaveURL(/\/credits$/);
  await open(page, "/credits.html", 390);
  await expect(page.locator("header.hh-top")).toHaveCount(1);
  await expect(page.locator("main h1")).toHaveText("Photo and map credits");
  await expect(page.getByRole("link", { name: /Open Government License/ }))
    .toHaveAttribute("href", /CityofPrinceGeorge_Open_Government_License_Open_Data\.pdf$/);
  await expect(page.locator("main a[href*='commons.wikimedia.org']")).toHaveCount(8);
  await expect(page).toHaveURL(/\/credits$/);
});
