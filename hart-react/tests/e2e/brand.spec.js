import { expect, test } from "@playwright/test";
import { installHelpers, KIT, open, WIDTHS } from "./helpers";

// Relative luminance of an "rgb(r, g, b)" colour.
const window_luminance = (color) => {
  const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// The brand under the design kit (D-060): the club's logo and colours, the
// kit's dealt type (Gabarito and Figtree), photographs in place of drawings,
// and the Treeline pattern kept to the inner pages' title band.
test.describe("logos (AC-002b)", () => {
  for (const width of [375, 1440]) {
    test(`kit logo rules at ${width}px`, async ({ page }) => {
      await open(page, "/rates", width);
      await installHelpers(page);
      await page.locator("footer .nav__logo img").evaluate(img => {
        img.loading = "eager";
        return img.decode();
      });
      const result = await page.evaluate(() => {
        const { box, overlaps, inside, elementSet, ground } = window.__hart;
        return [...document.querySelectorAll("header .hh-brand img, footer .nav__logo img")].map((img) => {
          const r = img.getBoundingClientRect();
          // Clear space: a quarter of the logo's height on every side.
          const grown = box(img, 0.25 * r.height);
          const section = img.closest("header, footer");
          const intruders = elementSet(section)
            .filter((el) => el !== img && !el.contains(img) && !img.contains(el) && !el.matches(".skip-link"))
            .filter((el) => overlaps(grown, box(el)))
            .map((el) => el.tagName + "." + el.className);
          const cs = getComputedStyle(img);
          return {
            src: new URL(img.currentSrc).pathname,
            width: r.width,
            ratio: r.width / r.height,
            natural: img.naturalWidth / img.naturalHeight,
            intruders,
            insideSection: inside(grown, box(section)),
            ground: ground(img.parentElement),
            look: [cs.filter, cs.opacity, cs.mixBlendMode],
          };
        });
      });
      expect(result).toHaveLength(2);
      for (const logo of result) {
        // The horizontal logo, scaled from the kit's artwork for the screen.
        const reverse = logo === result[0];
        expect(logo.src).toMatch(new RegExp("^/brand/hart-ski-hill-horizontal-" + (reverse ? "reverse" : "blue") + "-(280|440)\\.png$"));
        expect(logo.width, logo.src).toBeGreaterThanOrEqual(width < 640 ? 120 : 170);
        // The artwork is never stretched, tinted or faded.
        expect(Math.abs(logo.ratio - logo.natural), logo.src).toBeLessThan(0.02);
        expect(logo.intruders, logo.src).toEqual([]);
        expect(logo.insideSection, logo.src).toBe(true);
        expect(logo.ground, logo.src).toBe(reverse ? "rgb(15, 25, 70)" : KIT.snow);
        expect(logo.look, logo.src).toEqual(["none", "1", "normal"]);
      }
    });
  }
  for (const width of [375, 1440]) {
    test(`the home page wears the kit's reverse logo on dusk blue at ${width}px (D-063)`, async ({ page }) => {
      await open(page, "/", width);
      await installHelpers(page);
      const logos = await page.evaluate(() =>
        [...document.querySelectorAll("header.hh-top .hh-brand img, footer.hh-foot .hh-brand img")].map((img) => {
          const r = img.getBoundingClientRect();
          const cs = getComputedStyle(img);
          return {
            src: new URL(img.currentSrc).pathname,
            width: r.width,
            // Against the file's own size (its width and height attributes).
            stretch: Math.abs(r.width / r.height - img.getAttribute("width") / img.getAttribute("height")),
            ground: window.__hart.ground(img.parentElement),
            look: [cs.filter, cs.opacity, cs.mixBlendMode],
          };
        }),
      );
      expect(logos.length).toBeGreaterThanOrEqual(1);
      for (const logo of logos) {
        expect(logo.src).toMatch(/^\/brand\/hart-ski-hill-horizontal-reverse-(280|440)\.png$/);
        expect(logo.width, logo.src).toBeGreaterThanOrEqual(120);
        expect(logo.stretch, logo.src).toBeLessThan(0.02);
        // White artwork, so never on a light ground.
        expect(window_luminance(logo.ground), logo.ground).toBeLessThan(0.1);
        expect(logo.look, logo.src).toEqual(["none", "1", "normal"]);
      }
    });
  }
  test("the kit PNG artwork loads", async ({ request }) => {
    for (const name of ["horizontal-blue", "horizontal-blue-280", "horizontal-blue-440", "horizontal-reverse-280", "horizontal-reverse-440", "mark-blue", "primary-blue", "avatar-blue"]) {
      const res = await request.get(`/brand/hart-ski-hill-${name}.png`);
      expect(res.status(), name).toBe(200);
      expect(res.headers()["content-type"], name).toContain("image/png");
    }
  });
  test("every page title opens a page head, in night, on the first screen (D-061)", async ({ page }) => {
    for (const path of ["/rates", "/all-pages", "/no-such-page"]) {
      for (const width of [375, 1440]) {
        await open(page, path, width);
        const head = await page.evaluate(() => {
          const el = document.querySelector(".page-head");
          const h1 = el.querySelector("h1");
          return {
            color: getComputedStyle(h1).color,
            fits: h1.scrollWidth <= h1.clientWidth + 1,
            // The title band it replaced took most of a phone's first screen.
            short: el.getBoundingClientRect().height < innerHeight * 0.6,
          };
        });
        expect(head, path + width).toEqual({ color: "rgb(17, 28, 68)", fits: true, short: true });
      }
    }
  });
});

test.describe("type (AC-003d–f, D-060)", () => {
  const styleOf = (page, selector) =>
    page.$eval(selector, (el) => {
      const cs = getComputedStyle(el);
      return {
        family: cs.fontFamily.replace(/["']/g, ""),
        weight: cs.fontWeight,
        style: cs.fontStyle,
        spacing: parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize),
        numbers: cs.fontVariantNumeric,
      };
    });
  test("page titles share the hill lettering and article headings stay upright", async ({ page }) => {
    const check = async (selector) => {
      const s = await styleOf(page, selector);
      const display = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--display-weight").trim(),
      );
      expect(s.family.startsWith(selector === "h1" ? "Archivo" : "Gabarito"), selector).toBe(true);
      expect([s.weight, s.style], selector).toEqual(selector === "h1" ? ["800","italic"] : [display,"normal"]);
      expect(s.spacing, selector).toBeLessThan(0);
      expect(s.spacing, selector).toBeGreaterThanOrEqual(-0.04);
    };
    await open(page, "/rates");
    await check("h1");
    await check("article h2");
  });

  test("the home page is set in Archivo alone, its headlines condensed and leaning (D-063)", async ({ page }) => {
    await open(page, "/");
    const faces = await page.$$eval(".hh h1, .hh h2, .hh h3, .hh p, .hh a, .hh td, .hh th", (els) =>
      [...new Set(els.map((el) => getComputedStyle(el).fontFamily.replace(/["']/g, "").split(",")[0]))],
    );
    expect(faces).toEqual(["Archivo"]);
    for (const selector of ["#hh-title", "#hh-club"]) {
      const cs = await page.$eval(selector, (el) => {
        const c = getComputedStyle(el);
        return { style: c.fontStyle, stretch: parseFloat(c.fontStretch), weight: Number(c.fontWeight) };
      });
      expect(cs.style, selector).toBe("italic");
      expect(cs.stretch, selector).toBeLessThan(100);
      expect(cs.weight, selector).toBeGreaterThanOrEqual(700);
    }
    await open(page,"/rates");
    const prices = await page.$$eval(".price-table .figure", (els) => els.map((el) => getComputedStyle(el).fontVariantNumeric));
    expect(prices.length).toBeGreaterThanOrEqual(20);
    expect(prices.every((n) => n === "tabular-nums")).toBe(true);
  });

  test("only short report labels and eyebrows are capitalized (D-053)", async ({ page }) => {
    for (const path of ["/", "/rates", "/hours", "/contact", "/all-pages"]) {
      await open(page, path);
      await installHelpers(page);
      const capitals = await page.evaluate(() =>
        window.__hart
          .elementSet(document.body)
          .filter((el) => !el.matches(".eyebrow, .hh-today span") && getComputedStyle(el).textTransform !== "none")
          .map((el) => el.tagName + "." + el.className),
      );
      expect(capitals, path).toEqual([]);
    }
  });

  test("text, prices, times and names", async ({ page }) => {
    const styles = (selector) =>
      page.$$eval(selector, (els) =>
        els.map((el) => {
          const cs = getComputedStyle(el);
          return [cs.fontFamily.replace(/["']/g, ""), cs.fontWeight, cs.fontStyle, cs.fontVariantNumeric];
        }),
      );
    const all = (list, weight, numbers) =>
      list.every(([f, w, style, n]) => f.startsWith("Figtree") && w === weight && style === "normal" && (!numbers || n === numbers));
    for (const [path, pattern, min, rows] of [
      ["/rates", /^\$\d[\d,.]*$/, 30, 9],
      ["/hours", /^\d{1,2}:\d{2}\s?(am|pm)$/i, 20, 8],
    ]) {
      await open(page, path);
      const cells = await page.$$eval("main table td, main table th", (els) =>
        els.map((el) => ({ text: el.textContent.replace(/\s+/g, " ").trim(), figure: el.classList.contains("figure") })),
      );
      const matching = cells.filter((c) => pattern.test(c.text));
      expect(matching.length, path).toBeGreaterThanOrEqual(min);
      expect(matching.every((c) => c.figure), path).toBe(true);
      const firstCells = await page.$$eval("main table tbody tr", (trs) =>
        trs
          .map((tr) => [...tr.children].find((c) => /^T[DH]$/.test(c.tagName) && c.textContent.trim()))
          .filter(Boolean)
          .map((c) => c.classList.contains("name-cell")),
      );
      expect(firstCells.length, path).toBeGreaterThanOrEqual(rows);
      expect(firstCells.every(Boolean), path).toBe(true);
      expect(all(await styles("main tbody .figure"), "500", "tabular-nums"), path).toBe(true);
      expect(all(await styles("main tbody .name-cell"), "500"), path).toBe(true);
    }
  });

  test("the display and reading families load on inner pages and Archivo on the home page", async ({ page }) => {
    const loaded = () =>
      page.evaluate(() =>
        [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")))].sort(),
      );
    await open(page, "/rates");
    expect(await loaded()).toEqual(["Archivo", "Figtree", "Gabarito"]);
    await open(page, "/");
    expect(await loaded()).toContain("Archivo");
  });
});

test.describe("the hill on the first screen (AC-004b, D-063)", () => {
  const measure = (page) =>
    page.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const sky = box(".hh-sky");
      const run = new DOMMatrix(getComputedStyle(document.querySelector(".hh-run")).transform);
      const props = [...document.querySelectorAll(".hh-ridge .hh-prop")].map((el) => el.getBoundingClientRect());
      const cs = (s) => getComputedStyle(document.querySelector(s));
      return {
        left: sky.left,
        right: document.documentElement.clientWidth - sky.right,
        top: sky.top - box(".hh-today").bottom,
        tilt: (Math.atan2(run.b, run.a) * 180) / Math.PI,
        props: props.length,
        // Every tree and lamp stands in the sky, its foot near the snow line.
        standing: props.every((r) => r.height > 10 && r.top >= sky.top && r.bottom <= sky.bottom + 12),
        sky: cs(".hh-sky").backgroundColor,
        heading: cs("#hh-title").color,
        snow: cs(".hh-snowfield").backgroundColor,
        lede: cs(".hh-lede").color,
      };
    });
  for (const width of [375, 768, 1024, 1440]) {
    test(`the dusk sky runs edge to edge, the headline on the slope, at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      const m = await measure(page);
      expect(Math.abs(m.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.right)).toBeLessThanOrEqual(1);
      // The sky starts under the page's own dusk-blue header.
      expect(Math.abs(m.top)).toBeLessThanOrEqual(1);
      // The headline runs down the hill at the slope's five degrees.
      expect(m.tilt).toBeGreaterThan(4.9);
      expect(m.tilt).toBeLessThan(5.1);
      expect(m.props).toBe(7);
      expect(m.standing).toBe(true);
      // Snow-white words on dusk blue, ink on snow.
      expect([m.sky, m.heading]).toEqual(["rgb(15, 25, 70)", "rgb(241, 245, 250)"]);
      expect([m.snow, m.lede]).toEqual(["rgb(241, 245, 250)", "rgb(17, 28, 68)"]);
    });
  }
  for (const width of [375, 1440]) {
    test(`the hero's buttons are clickable at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      const ok = await page.evaluate(() =>
        [...document.querySelectorAll(".hh-actions a")].map((a) => {
          const r = a.getBoundingClientRect();
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return a === hit || a.contains(hit);
        }),
      );
      expect(ok).toEqual([true, true]);
    });
  }
  test("the club's own photograph is the page's one image", async ({ page }) => {
    await open(page, "/");
    await page.locator(".hh-club img").scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector(".hh-club img").complete);
    const srcs = await page.$$eval("main img", (imgs) => imgs.map((img) => new URL(img.currentSrc).pathname));
    expect(srcs).toHaveLength(1);
    expect(srcs[0]).toMatch(/^\/media\/hart-winter(-750\.jpg|\.webp)$/);
  });
});

test.describe("no icons or drawn artwork (D-053, D-060)", () => {
  // The home page draws its trees, lamps and trail markers in CSS and paints
  // its sky and footer as gradients (D-063); it still ships no SVG, icon font
  // or mask.
  for (const width of WIDTHS) {
    test(`/ at ${width}px: shapes in CSS only`, async ({ page }) => {
      await open(page, "/", width);
      const found = await page.evaluate(() => {
        const all = [...document.querySelectorAll("main *, .hh *")];
        return {
          svg: all.filter((el) => el instanceof SVGElement).length,
          svgImages: [...document.images].map((img) => img.currentSrc).filter((src) => /\.svg(\?|$)/.test(src)),
          masks: all.filter((el) => getComputedStyle(el).maskImage !== "none").length,
          pictures: all.filter((el) => /url\(/.test(getComputedStyle(el).backgroundImage)).length,
        };
      });
      expect(found).toEqual({ svg: 0, svgImages: [], masks: 0, pictures: 0 });
    });
  }
  for (const path of ["/rates", "/snow-school", "/all-pages", "/no-such-page"]) {
    for (const width of WIDTHS) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await open(page, path, width);
        const found = await page.evaluate(() => {
          const all = [...document.querySelectorAll("body *")];
          const name = (el) => el.tagName + "." + el.className;
          // The kit draws a link's underline as a one-colour gradient (motion.css).
          const underline = /^linear-gradient\(rgb\([\d, ]+\), rgb\([\d, ]+\)\)/;
          return {
            // The only SVG are the kit's menu bars and its accordion chevrons, inside their buttons.
            svg: all
              .filter((el) => el instanceof SVGElement && !el.closest("button.nav__toggle, button.nav__expand"))
              .map(name),
            svgImages: [...document.images].map((img) => img.currentSrc).filter((src) => /\.svg(\?|$)/.test(src)),
            backgrounds: all
              .filter((el) => getComputedStyle(el).backgroundImage !== "none" && !underline.test(getComputedStyle(el).backgroundImage))
              .map(name),
            masks: all.filter((el) => getComputedStyle(el).maskImage !== "none").map(name),
            shadows: all.filter((el) => el.closest("main") && getComputedStyle(el).boxShadow !== "none").map(name),
          };
        });
        expect(found).toEqual({ svg: [], svgImages: [], backgrounds: [], masks: [], shadows: [] });
      });
    }
  }
});

test.describe("one pattern, used sparingly (D-054, D-060)", () => {
  // Every inner page. The home page closes on its own footer (D-063).
  for (const path of ["/rates", "/snow-school", "/all-pages", "/no-such-page"]) {
    for (const width of WIDTHS) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await open(page, path, width);
        const found = await page.evaluate(() => {
          const painted = (el, pseudo) => getComputedStyle(el, pseudo).backgroundImage !== "none";
          return [...document.querySelectorAll("body *")]
            .filter((el) => painted(el, "::before") || painted(el, "::after"))
            .map((el) => {
              const band = el.getBoundingClientRect();
              const strip = getComputedStyle(el, "::before");
              const height = parseFloat(strip.height);
              // The strip is drawn above the footer's content, which starts under it.
              const content = Math.min(...[...el.children].map((c) => c.getBoundingClientRect().top));
              return {
                band: el.className,
                after: painted(el, "::after"),
                image: /\/pattern\/hart-treeline-snow\.png"\)$/.test(strip.backgroundImage),
                repeat: strip.backgroundRepeat,
                position: strip.backgroundPosition,
                ground: strip.backgroundColor,
                height,
                trees: parseFloat(strip.backgroundSize.split(" ")[1]),
                clearOfContent: content >= band.top + height - 0.5,
                fullWidth: Math.abs(band.width - document.documentElement.clientWidth) <= 1,
              };
            });
        });
        // Every inner page has the one strip above the footer (D-061).
        expect(found).toHaveLength(1);
        const [strip] = found;
        expect(strip).toMatchObject({
          band: "site-footer",
          after: false,
          ground: KIT.hartBlue,
          image: true,
          repeat: "repeat-x",
          position: "0% 100%",
          clearOfContent: true,
          fullWidth: true,
        });
        expect(strip.trees).toBeGreaterThanOrEqual(40);
        expect(strip.trees).toBeLessThanOrEqual(72);
        expect(strip.height).toBeGreaterThan(strip.trees);
      });
    }
  }
  test("the Treeline artwork loads", async ({ request }) => {
    const res = await request.get("/pattern/hart-treeline-snow.png");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("colour rules (AC-005d, AC-015c)", () => {
  test("no Hart blue or sky text on a light ground; links there are night or deep blue", async ({ page }) => {
    // The kit's colours, on the inner pages. The home page has its own dusk
    // palette (D-063); its contrast is measured in a11y.spec.js.
    for (const path of ["/rates", "/all-pages", "/hours", "/news/welcome-jess"]) {
      await open(page, path);
      await installHelpers(page);
      const { text, links } = await page.evaluate(() => {
        const { ground, visible, elementSet } = window.__hart;
        const describe = (el) => ({
          text: el.textContent.trim().slice(0, 30),
          color: getComputedStyle(el).color,
          ground: ground(el),
        });
        return {
          text: elementSet(document.body).filter((el) => el.tagName !== "IMG").map(describe),
          links: [...document.querySelectorAll("main a:not(.btn, .button)")]
            .filter((a) => visible(a) && a.textContent.trim())
            .map(describe),
        };
      });
      expect(text.length, path).toBeGreaterThan(10);
      for (const t of text)
        if ([KIT.snow, KIT.frost, KIT.hartBlue].includes(t.ground))
          expect([KIT.hartBlue, KIT.sky], path + " " + t.text).not.toContain(t.color);
      expect(links.length, path).toBeGreaterThan(0);
      for (const l of links)
        if ([KIT.snow, KIT.frost].includes(l.ground)) expect([KIT.night, KIT.deep], path + " " + l.text).toContain(l.color);
    }
  });
  test("text on Hart blue is night", async ({ page }) => {
    // The Treeline strip holds no text; the agree button on the rates page is
    // Hart blue with a night label.
    for (const path of ["/rates"]) {
      await open(page, path);
      await installHelpers(page);
      const colors = await page.evaluate(() => {
        const { elementSet, ground } = window.__hart;
        return elementSet(document.body)
          .filter((el) => el.tagName !== "IMG" && ground(el) === "rgb(0, 174, 239)")
          .map((el) => getComputedStyle(el).color);
      });
      expect(colors.length, path).toBeGreaterThanOrEqual(1);
      expect(colors.every((c) => c === KIT.night), path).toBe(true);
    }
  });
  test("the main action uses hill yellow on both mobile and desktop", async ({ page }) => {
    await open(page, "/hours", 375);
    await page.locator(".past-season summary").click();
    await page.evaluate(() => scrollTo(0, 600));
    await expect(page.locator(".actionbar .btn")).toBeVisible();
    const buttons = await page.$$eval("a.btn--primary", (els) =>
      els.filter((el) => el.getBoundingClientRect().width > 0).map((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]),
    );
    // The phone bar's on an inner page (the footer holds no call to action,
    // D-061), then the header's on a desktop.
    expect(buttons.length).toBeGreaterThanOrEqual(1);
    await open(page, "/hours");
    expect(buttons[0]).toEqual(["rgb(255, 200, 61)", KIT.night]);
    await expect(page.locator(".hh-nav-pass")).toHaveCSS("background-color","rgb(255, 200, 61)");
    await expect(page.locator(".hh-nav-pass")).toHaveCSS("color","rgb(17, 28, 68)");
  });
});

test.describe("focus and motion (AC-011d, AC-011e)", () => {
  test("focus rings are visible on every ground", async ({ page }) => {
    const check = async (selector) => {
      await page.focus(selector);
      const ring = await page.$eval(selector, (el) => {
        const cs = getComputedStyle(el);
        return {
          style: cs.outlineStyle,
          width: parseFloat(cs.outlineWidth),
          ratio: window.__hart.ratio(cs.outlineColor, window.__hart.ground(el.parentElement)),
        };
      });
      expect(ring.style, selector).not.toBe("none");
      expect(ring.width, selector).toBeGreaterThanOrEqual(2);
      expect(ring.ratio, selector).toBeGreaterThanOrEqual(3);
    };
    await open(page, "/");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    // The home page: flood yellow on dusk blue, ink on snow (D-063).
    for (const selector of [
      "header.hh-top .hh-nav-pass",
      "header.hh-top .hh-nav a",
      ".hh-actions .hh-btn",
      ".hh-today a",
      ".hh-today a[href='/hours']",
      ".hh-music a, #events a",
      ".hh-club a",
      "footer summary",
    ])
      await check(selector);
    await open(page, "/rates");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    for (const selector of ["header .hh-nav-pass", "header .hh-nav a", "header .hh-search", "footer summary"])
      await check(selector);
    await check(".cta-panel a");
    await check(".page-head .crumb a");
    await check(".pass-compare select");
    await open(page, "/contact");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".contact-card a");
  });
  test("the skier comes down from the logo to the headline and the snow, and leaves (D-064, D-067)", async ({ browser }) => {
    const moving = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await moving.goto("/");
    const skier = moving.locator(".hh-skier-fig");
    await expect(skier).toBeVisible({ timeout: 8000 });
    // It comes in at the top left, over the header, by the logo's mountain.
    const start = await skier.boundingBox();
    const header = await moving.locator("header.hh-top").boundingBox();
    const logo = await moving.locator("header.hh-top .hh-brand img").boundingBox();
    expect(start.y + start.height).toBeLessThan(header.y + header.height);
    expect(start.x).toBeLessThan(logo.x + logo.width * 0.4);
    // One run, then it is gone: it ended below the headline and off to the
    // right, and the page never grew a sideways scroll for it.
    await expect(skier).toBeHidden({ timeout: 8000 });
    const end = await moving.evaluate(() => {
      const move = new DOMMatrix(getComputedStyle(document.querySelector(".hh-skier-fig")).transform);
      const root = document.documentElement;
      const title = document.querySelector("#hh-title").getBoundingClientRect();
      return { x: move.m41, y: move.m42, title: title.bottom, wide: root.clientWidth, sideways: root.scrollWidth - root.clientWidth };
    });
    expect(end.x).toBeGreaterThan(end.wide);
    expect(end.y).toBeGreaterThan(end.title);
    expect(end.sideways).toBe(0);
    await moving.close();
    // With reduced motion it stands still on the headline.
    const still = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await still.goto("/");
    const standing = still.locator(".hh-skier-fig");
    await expect(standing).toBeVisible({ timeout: 8000 });
    const before = await standing.boundingBox();
    const title = await still.locator("#hh-title").boundingBox();
    expect(before.x).toBeGreaterThan(title.x);
    expect(before.y + before.height).toBeGreaterThan(title.y);
    expect(before.y + before.height).toBeLessThan(title.y + title.height);
    await still.waitForTimeout(800);
    expect(await standing.boundingBox()).toEqual(before);
    await still.close();
  });
  test("reduced motion stops the entrance, the transitions and smooth scrolling", async ({ browser }) => {
    const still = await browser.newPage({ reducedMotion: "reduce" });
    await open(still, "/");
    // The floodlights are simply on: nothing animates.
    expect(await still.evaluate(() => document.getAnimations().length)).toBe(0);
    expect(await still.$eval(".hh-pool", (el) => getComputedStyle(el).opacity)).toBe("1");
    expect(await still.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    await open(still, "/rates");
    const durations = await still.$eval(".btn", (el) => getComputedStyle(el).transitionDuration.split(", ").map(parseFloat));
    expect(Math.max(...durations)).toBeLessThan(0.01);
    await still.close();
    const moving = await browser.newPage();
    await moving.goto("/");
    // The floodlights come on once, and that is the stylesheet's only
    // animation; the skier's run is the script's (D-064, below).
    const names = await moving.evaluate(() => [...new Set(document.getAnimations().map((a) => a.animationName))]);
    expect(names).toEqual(["hh-lights-on"]);
    await open(moving, "/");
    expect(await moving.$eval(".hh-pool", (el) => getComputedStyle(el).opacity)).toBe("1");
    // Interior pages do not animate in.
    await open(moving, "/rates");
    expect(await moving.$eval(".btn", (el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeGreaterThan(0);
    expect(await moving.evaluate(() => document.getAnimations().length)).toBe(0);
    await moving.close();
  });
});
