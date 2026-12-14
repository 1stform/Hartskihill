import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { hillServer } from "../../scripts/hill-server.mjs";
import { localDate } from "../../src/bulletin.mjs";
import { open } from "./helpers";

test("pass checkout offers the right five Square links after agreement", async ({page}) => {
  await open(page,"/2627-rates",375);
  await expect(page.locator(".pass-shop button:disabled")).toHaveCount(5);
  await expect(page.locator(".actionbar")).toBeHidden();
  await page.getByLabel("I agree to the terms above.").check();
  const links = page.locator(".pass-shop li a");
  await expect(links).toHaveCount(5);
  for (const [name,id] of Object.entries({
    Adult:"G3XHAN2BWW46VAJ4J2DZOPNQ", Family:"SDZOYLCGPAOAHGQPYHMSTAN6",
    Child:"ETE6QIIYNBMYK47RVV4NO6CH", Student:"SCVJXV33EGADBF3UBNMYKFXB", Youth:"GO5MN2N2MTPY3WJ7F2LMEOSG"
  })) {
    await expect(page.getByRole("link",{name:new RegExp("Buy "+name)})).toHaveAttribute("href",new RegExp("https://checkout.square.site/.+"+id+"$"));
  }
  await page.goto("/rates");
  await page.getByText("I AGREE",{exact:true}).click();
  await expect(links).toHaveCount(5);
  await expect(page.locator(".pass-notice")).toHaveCount(0);
});

test("the planner map supports keyboard and touch, and the calculator never guesses costs",async({page})=>{
  await open(page,"/plan#map",375);
  await expect(page.locator("#map h2")).toBeInViewport();
  await page.locator(".hill-map").getByRole("button",{name:"4 Rental shop"}).click();
  await expect(page.locator(".place-info a")).toHaveAttribute("href","/pre-book-equipment");
  const carpet = page.locator(".map-legend button").first();
  await carpet.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".place-info strong")).toHaveText("Beginner");
  await page.getByRole("link",{name:"Trip calculator"}).click();
  await expect(page.locator("#trip-title")).toBeInViewport();
  await page.getByLabel("Add one Adult ticket").click();
  await page.getByLabel("Add one rental").click();
  await expect(page.locator("output")).toHaveText("Subtotal $39");
  await page.getByLabel("Price per rental").fill("20.50");
  await page.getByLabel("Add one lesson").click();
  await page.getByLabel("Price per lesson").fill("30");
  await expect(page.locator("output")).toHaveText("Estimated total $89.50");
  await page.getByText("Reset",{exact:true}).click();
  await expect(page.locator("output")).toHaveText("Estimated total $0");
});

test("staff edits reach a visitor, including event download and one-day closure",async({page})=>{
  const key = randomBytes(32).toString("hex");
  const file = join(mkdtempSync(join(tmpdir(),"hart-staff-")),"data.json");
  const server = hillServer({key,file});
  await new Promise(ok => server.listen(0,"127.0.0.1",ok));
  const host = "http://127.0.0.1:"+server.address().port;
  try {
    await page.setViewportSize({width:375,height:812});
    await page.goto(host+"/staff");
    await page.getByLabel("Staff key").fill(key);
    await page.getByRole("button",{name:"Sign in"}).click();
    await page.getByLabel("Lift status").selectOption("Closed");
    await page.getByLabel("Snow depth").fill("35");
    await page.getByLabel("Temperature").fill("-6");
    await page.getByLabel("Notice for visitors").fill("Test closure");
    await page.locator("#add-hours").click();
    await page.getByLabel("Start date").last().fill(localDate());
    await page.getByLabel("End date").last().fill(localDate());
    await page.getByLabel("Closed",{exact:true}).last().check();
    await page.locator("#prices [data-label='Adult'] input").first().fill("42");
    await page.locator("#add-event").click();
    await page.getByLabel("Event name").last().fill("Example night");
    await page.getByLabel("Event date").last().fill(localDate());
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
    await page.locator("#save").click();
    await expect(page.locator("#message")).toContainText("saved");
    await page.locator("#logout").click();
    await expect(page.getByLabel("Staff key")).toBeVisible();
    await page.route("**/hill.json", async route=>route.fulfill({json:await (await fetch(host+"/hill.json")).json()}));
    await page.goto("/");
    await expect(page.locator(".hh-today")).toContainText("Test closure");
    await expect(page.locator(".hh-today")).toContainText("$42 adult");
    await page.goto("/hours");
    await expect(page.locator(".measurements")).toContainText("35 cm");
    await expect(page.locator(".report-line")).toHaveText("Closed");
    await page.goto("/events");
    const pending = page.waitForEvent("download");
    await page.getByRole("link", { name: /Add to calendar.*Example night/ }).click();
    const file = await (await pending).path();
    expect(readFileSync(file,"utf8")).toContain("SUMMARY:Example night");
    await page.goto("/rates#trip");
    await page.getByLabel("Add one Adult ticket").click();
    await expect(page.locator("output")).toHaveText("Estimated total $42");
    await expect(page.locator(".price-table table").first().locator("tbody tr").first()).toContainText("$42");
  } finally { server.close(); }
});

for (const path of ["/plan","/rentals","/2627-rates","/pre-book-equipment","/rates#trip","/hours","/events"]) {
  test("mobile accessibility and reflow on "+path,async({page})=>{
    await open(page,path,320);
    await expect(page.locator("main h1")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    const report = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    expect(report.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  });
}

test("quick actions follow mobile route changes and hide next to the same action", async ({page}) => {
  await open(page,"/",390);
  await page.locator(".hh-shortcuts [href='/rentals']").click();
  const bar = page.locator(".actionbar");
  await expect(page.locator("main .visit-links a").first()).toBeVisible();
  await expect(bar).toBeHidden();
  const reserve = page.getByRole("link", { name: "Continue to reservations" });
  await reserve.evaluate(link => link.scrollIntoView({ block: "center" }));
  await expect(reserve).toBeInViewport();
  await expect(bar).toBeHidden();
  await page.locator("#sizing-guide").evaluate(heading => heading.scrollIntoView());
  await expect(reserve).not.toBeInViewport();
  await expect(bar.getByRole("link",{name:"Reserve equipment"})).toBeVisible();
  await bar.getByRole("link").click();
  await expect(page).toHaveURL(/pre-book-equipment$/);
  await expect(bar).toBeHidden();
  await expect(page.locator(".visit-links a").first()).toBeInViewport();
  await expect(page.locator(".visit-links a").first()).toHaveAttribute("href","https://hartskirentals.booqable.shop/");
});
