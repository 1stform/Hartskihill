import { expect, test } from "@playwright/test";
import { open } from "./helpers";

// The supporters strip (SPEC-016) has left the home page: the kit's place plan
// gives every section one idea, and the home page closes on tickets, lessons
// and the season passes (D-060). The sponsors keep their own pages, reached
// from All pages, and nothing on the home page moves on its own.
test.describe("supporters (SPEC-016, D-060)", () => {
  test("the home page has no logo strip and nothing that loops", async ({ page }) => {
    await open(page, "/", 1440);
    await expect(page.locator(".supporter-rail, #supporters")).toHaveCount(0);
    const loops = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === Infinity).length,
    );
    expect(loops).toBe(0);
  });
  test("the latest sponsors page is listed on All pages and thanks them", async ({ page }) => {
    await open(page, "/all-pages", 1440);
    await page.locator('.directory a[href="/2425-sponsors"]').first().click();
    await expect(page).toHaveURL(/\/2425-sponsors$/);
    await expect(page.locator("main")).toContainText("We sincerely thank all of our sponsors");
  });
});
