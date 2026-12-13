import { expect, test } from "@playwright/test";
import { open } from "./helpers";
import AxeBuilder from "@axe-core/playwright";

test("desktop landmark labels match their accessible names", async ({ page }) => {
  await open(page, "/plan#map", 1440);
  await expect(page.locator(".hill-map .pin-name:visible")).toHaveCount(7);
  const audit = await new AxeBuilder({ page })
    .include(".hill-map")
    .withRules(["label-content-name-mismatch"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("the aerial map keeps the active landmark in sync with the view and legend", async ({
  page,
}) => {
  await open(page, "/plan#map", 375);
  const diagram = page.locator(".hill-map");
  const details = page.locator("#map-details");
  const views = page.getByRole("group", { name: "Map view" });
  await expect(
    page.locator("#map a[href='https://skimap.org/skiareas/view/2204']"),
  ).toBeVisible();
  await expect(diagram.locator("button")).toHaveCount(7);
  await views.getByText("Park area").click();
  await expect(diagram.locator("button")).toHaveCount(4);
  await diagram.getByRole("button", { name: /Moguls/ }).click();
  await expect(details.locator("h3")).toHaveText("Moguls");
  await expect(page.locator(".map-locations [aria-pressed=true]")).toContainText("Moguls");
  const base = page.locator(".map-locations").getByText(/Rental shop/);
  await base.press("Enter");
  await expect(views.getByText("Base area")).toHaveAttribute("aria-pressed", "true");
  await expect(diagram.locator("button")).toHaveCount(3);
  await expect(diagram.locator("[aria-pressed=true]")).toContainText("Rental shop");
  await expect(details.locator("a")).toHaveAttribute("href", "/pre-book-equipment");
  await views.getByText("Whole hill").click();
  await expect(details.locator("h3")).toContainText("Rental shop");
});

test("the drawing and clickable lift positions agree in the full view and close-ups", async ({
  page,
}) => {
  await open(page, "/plan#map", 1440);
  const image = page.locator(".hill-map canvas");
  const checkLine = async (x, y, label) => {
    const box = await image.boundingBox();
    await expect
      .poll(() =>
        image.evaluate(
          (c, [x, y]) => {
            const [r, g, b] = c
              .getContext("2d")
              .getImageData(x * c.width, y * c.height, 1, 1).data;
            return r > 150 && g < 100 && b < 90;
          },
          [x, y],
        ),
      )
      .toBe(true);
    await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
    await expect(page.locator("#map-details h3")).toHaveText(label);
  };
  await checkLine(167.7 / 600, 170.9 / 405, "Left lift line");
  await checkLine(418.7 / 600, 185.4 / 405, "Right lift line");
  await page.locator(".map-views").getByText("Park area").click();
  await page.locator(".map-locations").getByText("Moguls").click();
  await checkLine((418.7 - 283) / 322, (185.4 - 13) / ((322 * 405) / 600), "Right lift line");
  await page.locator(".map-views").getByText("Base area").click();
  await checkLine(167.7 / 390, (170.9 - 131) / ((390 * 405) / 600), "Left lift line");
});
