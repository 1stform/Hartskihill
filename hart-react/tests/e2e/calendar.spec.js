import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { open } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-13T20:00:00Z"));
});

test("site search uses the same upcoming events and hours as the visitor pages", async ({ page }) => {
  const feed = JSON.parse(readFileSync("public/hill.json", "utf8"));
  feed.events.push({ date: "2026-12-28", title: "Lantern parade", start: "", end: "", note: "" });
  feed.extras.scheduleNote = "Lantern evening hours";
  await page.route("**/hill.json", route => route.fulfill({ json: feed }));
  await open(page, "/");
  await page.getByRole("button", { name: "Search" }).click();
  const field = page.getByRole("searchbox", { name: "Search the site" });
  await field.fill("Lantern parade");
  await expect(page.locator(".search-results a[href='/events']")).toBeVisible();
  await field.press("Enter");
  await expect(page.locator(".directory-links a[href='/events']")).toBeVisible();
  const query = page.getByLabel("Search site pages");
  await query.fill("Lantern evening");
  await expect(page.locator(".directory-links a[href='/hours']")).toBeVisible();
  await query.fill("opening day");
  await expect(page.locator(".directory-links a[href='/events']")).toHaveCount(0);
  await query.fill("2025/26");
  await expect(page.locator(".directory-links a[href='/hours']")).toHaveCount(0);
});

test("each home event opens its own entry, including on a direct visit", async ({ page }) => {
  await open(page, "/", 390);
  const rows = page.locator(".home-events .calendar-day");
  await expect(rows).toHaveCount(3);
  const titles = await rows.locator("h3").allTextContents();
  for (const title of titles) {
    await rows.filter({ hasText: title }).click();
    await expect(page).toHaveURL(/\/events#event-/);
    const active = page.locator('.hill-calendar .calendar-day[aria-current="location"]:focus');
    await expect(active.locator("h3")).toHaveText(title);
    await expect(active).toBeInViewport();
    await page.reload();
    await expect(active.locator("h3")).toHaveText(title);
    await expect(active).toBeInViewport();
    await page.goBack();
  }
  await page.getByRole("link", { name: "See the calendar" }).click();
  await expect(page).toHaveURL(/\/events$/);
  await expect(page.locator(".calendar-day h3").first()).toHaveText(titles[0]);
});

test("month buttons filter the live schedule and keep a shareable address", async ({ page }) => {
  await open(page, "/events", 320);
  const filters = page.getByRole("group", { name: "Filter events by month" });
  const rows = page.locator(".calendar-day");
  const count = await rows.count();
  await expect(filters.getByRole("button")).toHaveCount(5);
  const january = filters.getByRole("button", { name: "Jan 2027" });
  await january.focus();
  await page.keyboard.press("Space");
  await expect(january).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/events\?month=2027-01$/);
  await expect(rows.first().locator("time")).toHaveAttribute("datetime", "2027-01-01");
  await expect(rows.locator('time:not([datetime^="2027-01"])')).toHaveCount(0);
  await page.reload();
  await expect(january).toHaveAttribute("aria-pressed", "true");
  const save = rows.filter({ hasText: "Dean Chandler" }).getByRole("link", { name: /Add to calendar/ });
  await expect(save.locator(".icon-calendarAdd")).toBeVisible();
  const file = page.waitForEvent("download");
  await save.click();
  expect(readFileSync(await (await file).path(), "utf8")).toContain("SUMMARY:Live music with Dean Chandler");
  await filters.getByRole("button", { name: "All months" }).click();
  await expect(page).toHaveURL(/\/events$/);
  await expect(rows).toHaveCount(count);
});

test("buttons and date columns stay aligned without crowding the first event", async ({ page }) => {
  await open(page, "/events");
  for (const width of [320, 375, 600, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 880 });
    const layout = await page.locator(".hill-calendar").evaluate(root => {
      const rects = selector => Array.from(root.querySelectorAll(selector), el => el.getBoundingClientRect());
      const controls = rects(".month-buttons button");
      return {
        gap: rects(".calendar-day")[0].top - controls.at(-1).bottom,
        labels: new Set(rects(".event-info").map(rect => rect.left)).size,
        small: [...controls, ...rects(".calendar-save")].filter(r => r.width < 44 || r.height < 44).length,
        outside: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(layout.gap).toBeGreaterThanOrEqual(12);
    expect(layout).toMatchObject({ labels: 1, small: 0, outside: 0 });
  }
});
