import { expect, test } from "@playwright/test";
import { installHelpers, KIT, open, WIDTHS } from "./helpers";

// The brand under the design kit (D-060): the club's logo and colours, the
// kit's dealt type (Gabarito and Figtree), photographs in place of drawings,
// and the Treeline pattern kept to the inner pages' title band.
test.describe("logos (AC-002b)", () => {
  for (const width of [375, 1440]) {
    test(`kit logo rules at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      await installHelpers(page);
      const result = await page.evaluate(() => {
        const { box, overlaps, inside, elementSet, ground } = window.__hart;
        return [...document.querySelectorAll("header .nav__logo img, footer .nav__logo img")].map((img) => {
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
        expect(logo.src).toMatch(/^\/brand\/hart-ski-hill-horizontal-blue-(280|440)\.png$/);
        expect(logo.width, logo.src).toBeGreaterThanOrEqual(width < 640 ? 120 : 170);
        // The artwork is never stretched, tinted or faded.
        expect(Math.abs(logo.ratio - logo.natural), logo.src).toBeLessThan(0.02);
        expect(logo.intruders, logo.src).toEqual([]);
        expect(logo.insideSection, logo.src).toBe(true);
        expect(logo.ground, logo.src).toBe(KIT.snow);
        expect(logo.look, logo.src).toEqual(["none", "1", "normal"]);
      }
    });
  }
  test("the kit PNG artwork loads", async ({ request }) => {
    for (const name of ["horizontal-blue", "horizontal-blue-280", "horizontal-blue-440", "mark-blue", "primary-blue", "avatar-blue"]) {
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
        expect(head, path + width).toEqual({ color: KIT.night, fits: true, short: true });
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
  test("headlines are Gabarito, upright, at the display weight, set a little tight", async ({ page }) => {
    const check = async (selector) => {
      const s = await styleOf(page, selector);
      const display = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--display-weight").trim(),
      );
      expect(s.family.startsWith("Gabarito"), selector).toBe(true);
      expect([s.weight, s.style], selector).toEqual([display, "normal"]);
      expect(s.spacing, selector).toBeLessThan(0);
      expect(s.spacing, selector).toBeGreaterThanOrEqual(-0.04);
    };
    await open(page, "/");
    for (const selector of ["h1", "#tickets-h", "#club-h"]) await check(selector);
    await open(page, "/rates");
    await check("h1");
    await check("article h2");
  });

  test("nothing is set in capitals (D-053)", async ({ page }) => {
    for (const path of ["/", "/rates", "/hours", "/contact", "/all-pages"]) {
      await open(page, path);
      await installHelpers(page);
      const capitals = await page.evaluate(() =>
        window.__hart
          .elementSet(document.body)
          .filter((el) => getComputedStyle(el).textTransform !== "none")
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
    await open(page, "/");
    const p = await styleOf(page, ".hero__lead");
    expect(p.family.startsWith("Figtree")).toBe(true);
    expect([p.weight, p.style]).toEqual(["400", "normal"]);
    const names = await styles("#tickets .rows__name");
    const prices = await styles("#tickets .rows__value");
    expect(names.length).toBeGreaterThanOrEqual(10);
    expect(prices.length).toBe(names.length);
    expect(all(names, "500")).toBe(true);
    expect(all(prices, "400", "tabular-nums")).toBe(true);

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

  test("the two families load", async ({ page }) => {
    await open(page, "/");
    const loaded = await page.evaluate(() =>
      [...new Set([...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replace(/["']/g, "")))].sort(),
    );
    expect(loaded).toEqual(["Figtree", "Gabarito"]);
  });
});

test.describe("the hill on the first screen (AC-004b, D-060)", () => {
  const measure = (page) =>
    page.evaluate(() => {
      const img = document.querySelector(".hero__bg");
      const r = img.getBoundingClientRect();
      const header = document.querySelector("header").getBoundingClientRect();
      const h1 = document.querySelector(".hero h1").getBoundingClientRect();
      return {
        fit: getComputedStyle(img).objectFit,
        src: new URL(img.currentSrc).pathname,
        left: r.left,
        right: document.documentElement.clientWidth - r.right,
        top: r.top - header.bottom,
        share: r.height / innerHeight,
        photoAboveHeading: r.bottom <= h1.top,
        ground: getComputedStyle(document.querySelector(".hero")).backgroundColor,
        heading: getComputedStyle(document.querySelector(".hero h1")).color,
      };
    });
  for (const width of [375, 768, 1024, 1440]) {
    test(`the club's photograph runs edge to edge under the bar, the words below it, at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      const m = await measure(page);
      expect(m.src).toMatch(/^\/media\/hart-winter(-750\.jpg|\.webp)$/);
      expect(Math.abs(m.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.right)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.top)).toBeLessThanOrEqual(1);
      expect(m.share).toBeGreaterThan(0.4);
      expect(m.photoAboveHeading).toBe(true);
      expect(m.fit).toBe("cover");
      // Nothing is laid over the photograph: the words stand on the snow ground, in night.
      expect([m.ground, m.heading]).toEqual([KIT.snow, KIT.night]);
    });
  }
  for (const width of [375, 1440]) {
    test(`the hero's button is clickable at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      const ok = await page.evaluate(() =>
        [...document.querySelectorAll(".hero a")].map((a) => {
          const r = a.getBoundingClientRect();
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return a === hit || a.contains(hit);
        }),
      );
      expect(ok).toEqual([true]);
    });
  }
});

test.describe("no icons or drawn artwork (D-053, D-060)", () => {
  for (const path of ["/", "/rates", "/snow-school", "/all-pages", "/no-such-page"]) {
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
  for (const path of ["/", "/rates", "/snow-school", "/all-pages", "/no-such-page"]) {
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
        // Every page, the home page too, has the one strip above the footer (D-061).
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
    for (const path of ["/", "/rates", "/all-pages", "/hours", "/news/welcome-jess"]) {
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
  test("the main action is deep blue with a white label, everywhere", async ({ page }) => {
    await open(page, "/");
    const buttons = await page.$$eval("a.btn--primary", (els) =>
      els.filter((el) => el.getBoundingClientRect().width > 0).map((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]),
    );
    // The header's, the hero's and the lessons section's pre-book button (the
    // footer holds no call to action, D-061).
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    for (const b of buttons) expect(b).toEqual([KIT.deep, KIT.snow]);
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
    for (const selector of [
      "header .btn--primary",
      "header .nav__link",
      "header .search-link",
      ".hero .btn--primary",
      "#visit .visit__phone",
      "#tickets .link",
      "#club .link",
      "#club .trio__item",
      "footer a[href='/hours']",
    ])
      await check(selector);
    await open(page, "/rates");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".cta-panel a");
    await check(".page-head .crumb a");
    await check(".section-nav a[href='/hours']");
    await open(page, "/contact");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".contact-card a");
  });
  test("reduced motion stops the entrance, the transitions and smooth scrolling", async ({ browser }) => {
    const still = await browser.newPage({ reducedMotion: "reduce" });
    await open(still, "/");
    expect(await still.$eval(".hero", (el) => el.className)).toContain("is-still");
    expect(await still.evaluate(() => document.getAnimations().length)).toBe(0);
    const durations = await still.$eval(".btn", (el) => getComputedStyle(el).transitionDuration.split(", ").map(parseFloat));
    expect(Math.max(...durations)).toBeLessThan(0.01);
    expect(await still.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    await still.close();
    const moving = await browser.newPage();
    await open(moving, "/");
    // The hero has entered once (headless browsers see it at rest, as the kit intends).
    expect(await moving.$eval(".hero", (el) => el.className)).toContain("is-entered");
    expect(await moving.$eval(".btn", (el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeGreaterThan(0);
    // Interior pages do not animate in.
    await open(moving, "/rates");
    expect(await moving.evaluate(() => document.getAnimations().length)).toBe(0);
    await moving.close();
  });
});
