import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test.use({ reducedMotion: "reduce" });

test.describe("supporters carousel (AC-014a)", () => {
  test("buttons page through and wrap", async ({ page }) => {
    await open(page, "/", 1440);
    const status = page.locator(".supporter-controls [role=status]");
    await expect(status).toHaveText("1–5 of 14");
    const next = page.getByRole("button", { name: "Next supporters" });
    const previous = page.getByRole("button", { name: "Previous supporters" });
    await next.click();
    await expect(status).toHaveText("6–10 of 14");
    await next.click();
    await expect(status).toHaveText("10–14 of 14");
    await next.click();
    await expect(status).toHaveText("1–5 of 14");
    await previous.click();
    await expect(status).toHaveText("10–14 of 14");
  });
  test("keyboard moves the range", async ({ page }) => {
    await open(page, "/", 1440);
    const status = page.locator(".supporter-controls [role=status]");
    const track = page.locator("#supporter-logos");
    await track.focus();
    await page.keyboard.press("ArrowRight");
    await expect(status).toHaveText("6–10 of 14");
    await page.keyboard.press("ArrowLeft");
    await expect(status).toHaveText("1–5 of 14");
    await page.keyboard.press("End");
    await expect(status).toHaveText("10–14 of 14");
    await page.keyboard.press("Home");
    await expect(status).toHaveText("1–5 of 14");
  });
  test("hides the controls when every logo fits", async ({ page }) => {
    // At 1200px the track width follows the viewport, so a 1px resize fires
    // the track's ResizeObserver (at 1440px the track is capped at 1240px).
    await open(page, "/", 1200);
    await expect(page.locator(".supporter-controls")).toBeVisible();
    await page.addStyleTag({ content: "#supporter-logos { --visible-logos: 20 !important; }" });
    await page.setViewportSize({ width: 1199, height: 900 });
    await expect(page.locator(".supporter-controls")).toHaveCount(0);
  });
  test("links to the sponsor archive", async ({ page }) => {
    await open(page, "/", 1440);
    await expect(page.getByRole("link", { name: "Sponsor archive" })).toHaveAttribute("href", "/all-pages.html?group=Sponsors");
  });
});
