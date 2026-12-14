import { test, expect } from "@playwright/test";
import { open } from "./helpers";

test("topic-specific previews are editable and never submit or store a message", async ({ page }) => {
  await open(page, "/contact", 390);
  const form = page.locator(".contact-message");
  await page.getByRole("link", { name: "Write to us" }).click();
  // The hash navigation can refresh the favicon. Measure the form interaction itself.
  await page.waitForLoadState("networkidle");
  const requests = [];
  page.on("request", req => {
    if (req.method() === "GET" && req.url() === new URL("/brand/hart-ski-hill-avatar-blue.png", page.url()).href) return;
    requests.push(req.url());
  });
  const preview = form.getByRole("button", { name: "Preview message" });
  await preview.click();
  await expect(form.locator(":invalid").first()).toBeVisible();
  await form.getByLabel("Your name").fill("Taylor");
  await form.getByLabel("Email address").fill("taylor@example.org");
  await form.getByLabel("Topic").selectOption("schools");
  await form.getByLabel("School name").fill("Example school");
  await form.getByLabel("Message", { exact: true }).fill("Two classes in February");
  await form.getByLabel("Topic").selectOption("rentals");
  await expect(form.getByLabel("School name")).toHaveCount(0);
  await expect(form.getByLabel("Message", { exact: true })).toHaveValue("");
  await form.getByRole("textbox", { name: "Equipment" }).fill("Boots");
  await form.getByLabel("Message", { exact: true }).fill("Which sizes can I rent?");
  await preview.click();
  await expect(form).toContainText("Boots");
  await expect(form).not.toContainText("Example school");
  await expect(form).toContainText("Preview only");
  await form.getByRole("button", { name: "Edit message" }).click();
  await expect(form.getByRole("textbox", { name: "Equipment" })).toHaveValue("Boots");
  await form.getByLabel("Topic").selectOption("schools");
  await expect(form.getByLabel("School name")).toHaveValue("Example school");
  await expect(page).toHaveURL(/contact#message$/);
  expect(requests).toEqual([]);
  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
  expect(stored).not.toMatch(/Taylor|taylor@example.org|Example school|Two classes in February/);
  await page.reload();
  await expect(form.getByLabel("Your name")).toHaveValue("");
});

test("street map uses local sources once, zooms and returns to the hill", async ({ page }) => {
  const sources = [];
  page.on("request", req => {
    if (req.url().endsWith(".geojson")) sources.push(new URL(req.url()).pathname);
  });
  await open(page, "/contact", 1440);
  await expect(page.locator("main")).not.toContainText("Open Government License");
  const scale = page.locator(".location-scale");
  const pin = page.locator(".location-pin");
  await expect(pin).toBeVisible();
  const original = await scale.innerText();
  const canvas = await page.locator(".location-canvas canvas").elementHandle();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(scale).not.toHaveText(original);
  await expect(pin).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Reset map to Hart Ski Hill" }).click();
  await expect(scale).toHaveText(original);
  expect(await canvas.evaluate(node => node.isConnected)).toBe(true);
  expect(sources.sort()).toEqual(["/map/parks.geojson", "/map/streets.geojson"]);
  for (const name of ["Google Maps", "Apple Maps"]) {
    await expect(page.getByRole("link", { name, exact: true })).toHaveAttribute("href", /53\.9836278,-122\.7925074$/);
  }
});

test("the street map fits the city and offers a return button after panning the hill offscreen", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/contact", 768);
  const frame = page.locator(".location-frame");
  const pin = frame.locator(".location-pin");
  const scale = frame.locator(".location-scale");
  const city = frame.getByRole("button", { name: "Show all of Prince George" });
  const back = frame.getByRole("button", { name: "Back to Hart Ski Hill" });
  const zoomOut = frame.getByRole("button", { name: "Zoom out" });
  await expect(city).toBeVisible();
  const initial = await scale.innerText();
  await expect(back).toBeHidden();
  await city.click();
  await expect(scale).toHaveText(/km$/);
  await expect(zoomOut).toBeDisabled();
  await expect(pin).toBeInViewport({ ratio: 1 });
  for (const width of [320, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(pin).toBeInViewport({ ratio: 1 });
    await expect(city).toBeDisabled();
  }

  await frame.getByRole("button", { name: "Reset map to Hart Ski Hill" }).click();
  await expect(scale).toHaveText(initial);
  const box = await frame.boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * .7, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 12, y, { steps: 10 });
  await page.mouse.up();
  await expect(back).toBeVisible();
  await expect(pin).not.toBeInViewport();
  await back.click();
  await expect(back).toBeHidden();
  await expect(pin).toBeInViewport({ ratio: 1 });
  await expect(scale).toHaveText(initial);

  for (let step = 0; step < 7 && await zoomOut.isEnabled(); step++) await zoomOut.click();
  await expect(zoomOut).toBeDisabled();
  await expect(scale).toHaveText(/km$/);
  await expect(pin).toBeInViewport({ ratio: 1 });
});

test("the street map fills the screen and keeps the city in view on return", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/contact", 320);
  const frame = page.locator(".location-frame");
  const expand = frame.getByRole("button", { name: "Full screen", exact: true });
  const dialog = page.getByRole("dialog", { name: "Hart Ski Hill street map" });
  const canvas = await frame.locator("canvas").elementHandle();
  await expand.click();
  const exit = dialog.getByRole("button", { name: "Exit full screen" });
  await expect(exit).toBeFocused();
  await expect(dialog.locator(".maplibregl-cooperative-gestures")).toHaveCount(0);
  for (const [width, height] of [[320, 900], [844, 390], [768, 1024]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => dialog.locator("canvas").boundingBox()).toEqual({ x: 0, y: 0, width, height });
    await expect(exit).toBeInViewport({ ratio: 1 });
  }
  await dialog.getByRole("button", { name: "Show all of Prince George" }).click();
  await expect(dialog.locator(".location-scale")).toHaveText(/km$/);
  await exit.click();
  await expect(expand).toBeFocused();
  await expect(frame.locator(".maplibregl-cooperative-gestures")).toHaveCount(1);
  expect(await canvas.evaluate(node => node.isConnected)).toBe(true);
  await expect(frame.getByRole("button", { name: "Zoom out" })).toBeDisabled();
  await page.setViewportSize({ width: 320, height: 900 });
  await expect.poll(async () => {
    const pin = await frame.locator(".location-pin").boundingBox();
    return pin.x + pin.width <= (await expand.boundingBox()).x;
  }).toBe(true);
});

test("phones without native fullscreen can expand the map and escape back to the page", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(document, "fullscreenEnabled", { value: false }));
  await open(page, "/contact", 390);
  const expand = page.getByRole("button", { name: "Full screen", exact: true });
  await expand.click();
  await expect(page.getByRole("dialog", { name: "Hart Ski Hill street map" })).toBeVisible();
  await expect.poll(() => page.locator(".location-canvas canvas").boundingBox())
    .toEqual({ x: 0, y: 0, width: 390, height: 900 });
  await page.keyboard.press("Escape");
  await expect(expand).toBeFocused();
  await expect(page.locator(".location-dialog")).toBeHidden();
});

test("a blocked interactive map leaves a readable street map and directions", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 810 });
  await page.route("**/map/streets.geojson", route => route.fulfill({ status: 503, body: "Offline" }));
  const unavailable = page.waitForResponse("**/map/streets.geojson");
  await page.goto("/contact");
  expect((await unavailable).status()).toBe(503);
  await expect(page.locator(".location-canvas canvas")).toHaveCount(0);
  const fallback = page.locator(".location-static");
  await expect(fallback).toBeVisible();
  await fallback.evaluate(img => img.decode());
  expect(await fallback.evaluate(img => img.naturalWidth)).toBeGreaterThan(300);
  await expect(page.locator(".location-controls")).toBeHidden();
  await expect(page.getByRole("button", { name: "Full screen", exact: true })).toBeHidden();
  await expect(page.locator(".map-links a")).toHaveCount(2);
  await expect(page.locator(".location-pin")).toHaveCount(0);
});

test("all four visitor pages share the same map buttons and hill pin", async ({ page }) => {
  for (const width of [320, 1440]) {
    let reference;
    for (const path of ["/contact", "/about", "/plan", "/"]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(path);
      const pair = page.locator(".map-links a.btn");
      await expect(pair).toHaveText(["Google Maps", "Apple Maps"]);
      await expect(pair.locator("svg.icon-pin")).toHaveCount(2);
      await page.evaluate(() => document.fonts.ready);
      const buttons = await pair.evaluateAll(links => links.map(link => {
        const css = getComputedStyle(link);
        const { height, width, top } = link.getBoundingClientRect();
        return {
          top, width, height, href: link.href, font: css.fontFamily, size: css.fontSize,
          color: css.color, radius: getComputedStyle(link, "::before").borderRadius,
        };
      }));
      expect(buttons[0].width).toBeCloseTo(buttons[1].width, 0);
      expect(buttons[0].top).toBe(buttons[1].top);
      for (const button of buttons) expect(button.height).toBeGreaterThanOrEqual(44);
      const styles = buttons.map(({ top, width, ...button }) => button);
      reference ??= styles;
      expect(styles, path).toEqual(reference);
    }
  }
});
