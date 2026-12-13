import { test, expect } from "@playwright/test";
import { open } from "./helpers";

test("phone shortcuts reach visitor pages without opening the menu", async ({ page }) => {
  await open(page, "/", 375);
  await expect(page.locator(".hh-actions").getByText("Book a lesson")).toHaveAttribute(
    "href", "https://www.hartsnowschool.com/",
  );
  const shortcuts = page.locator(".hh-shortcuts");
  for (const key of ["hours", "rentals", "events"]) {
    const link = shortcuts.locator(`[href="/${key}"]`);
    await expect(link).toBeInViewport();
    await link.click();
    await expect(page).toHaveURL(new RegExp("/" + key + "$"));
    await page.goBack();
  }
  await expect(shortcuts.getByText("Directions")).toHaveAttribute("href", /openstreetmap/);
});

test("visitors can check the lift report, weather and lesson booking from the page headings", async ({ page }) => {
  for (const width of [375, 1440]) {
    await open(page, "/hours", width);
    await page.locator(".visit-links a[href='#weather']").click();
    await expect(page.locator("#weather")).toBeInViewport();
    await page.locator(".visit-links a[href='#report-title']").click();
    await expect(page.locator("#report-title")).toBeInViewport();
    await open(page, "/snow-school", width);
    const book = page.locator(".visit-links").getByRole("link", { name: "Book a lesson" });
    await expect(book).toBeInViewport();
    await expect(book).toHaveAttribute("href", "https://www.hartsnowschool.com/");
  }
});

test("homepage search and menu are mutually exclusive and dismissible", async ({ page }) => {
  await open(page, "/", 375);
  await page.getByRole("button", { name: "Menu" }).click();
  const search = page.getByRole("button", { name: "Search" });
  await search.click();
  await expect(page.locator("#hh-nav")).toBeHidden();
  await page.getByRole("searchbox").fill("directions");
  await expect(page.locator(".search-results a").first()).toHaveAttribute("href", "/contact");
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});

test("compare day tickets, switch duration and jump to the pass terms", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-12T18:00:00Z"));
  await open(page, "/rates", 320);
  const table = page.locator(".price-table table").first();
  const offer = table.locator("thead th").last();
  await expect(offer).toBeHidden();
  await page.getByLabel(/Show early bird/).check();
  await expect(offer).toHaveText(/Early Bird/);
  await expect(table.locator("tbody tr").first().locator("td").last()).toBeVisible();
  await page.getByLabel(/Show early bird/).uncheck();
  await page.locator(".ticket-estimate summary").click();
  await page.getByRole("button", { name: "Add one Adult ticket" }).click();
  await page.getByRole("button", { name: "Add one Child ticket" }).click();
  await expect(page.locator("output")).toHaveText("Estimated total $67");
  await page.getByRole("radio",{name:"Half day or night"}).check();
  await expect(page.locator("output")).toHaveText("Estimated total $63");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.locator("output")).toHaveText("Estimated total $0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByText("How to buy a season pass").click();
  await expect(page.locator("#season-passes h2").first()).toBeInViewport();
  await expect(page.locator("#season-passes a[href$='.pdf']")).toHaveCount(1);
});


test("booking shortcuts keep sizing instructions and the pass waiver accessible", async ({ page }) => {
  await open(page, "/", 375);
  await page.getByRole("link", { name: "Buy a season pass", exact: true }).click();
  await expect(page.locator("#season-passes")).toBeFocused();
  await expect(page.locator("#season-passes h2").first()).toBeInViewport();
  await page.goto("/rentals");
  await page.locator("main").getByRole("link", { name: "Reserve equipment" }).click();
  await expect(page.locator('main a[href="https://hartskirentals.booqable.shop/"]')).toBeVisible();
  await page.locator('main a[href="/rentals#sizing-guide"]').click();
  await expect(page.locator("#sizing-guide")).toBeInViewport();
});
