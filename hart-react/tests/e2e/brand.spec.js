import { expect, test } from "@playwright/test";
import { headlineContrast, installHelpers, KIT, open, WIDTHS } from "./helpers";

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
  for (const width of [375, 1440]) {
    test(`the home page uses the blue Hart logo on white at ${width}px (D-063)`, async ({ page }) => {
      await open(page, "/", width);
      await installHelpers(page);
      await page.locator("footer .nav__logo img").evaluate(img => {
        img.loading = "eager";
        return img.decode();
      });
      const logos = await page.evaluate(() =>
        [...document.querySelectorAll("header.hh-top .hh-brand img, footer .nav__logo img")].map((img) => {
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
      expect(logos).toHaveLength(2);
      for (const logo of logos) {
        expect(logo.src).toMatch(/^\/brand\/hart-ski-hill-horizontal-blue-(280|440)\.png$/);
        expect(logo.width, logo.src).toBeGreaterThanOrEqual(120);
        expect(logo.stretch, logo.src).toBeLessThan(0.02);
        expect(logo.ground, logo.src).toBe(KIT.snow);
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
    await page.clock.setFixedTime(new Date("2026-12-13T19:00:00Z"));
    await open(page, "/hours");
    const hours = await styles(".conditions .opening-row strong");
    expect(hours.length).toBeGreaterThanOrEqual(7);
    expect(hours.every(([face,,,numbers]) => face.startsWith("Figtree") && numbers === "tabular-nums")).toBe(true);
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
  for (const width of [320, 375, 640, 760, 761, 768, 1024, 1440, 1674, 2100]) {
    test(`the hill photo follows the layout and clears the headline at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      await installHelpers(page);
      const photo = page.locator(".hh-cover-photo");
      await photo.evaluate((img) => img.decode());
      const box = await photo.boundingBox();
      const title = page.locator("#hh-title");
      const tilt = await title.evaluate((el) => {
        const m = new DOMMatrix(getComputedStyle(el).transform);
        return Math.atan2(m.b, m.a) * 180 / Math.PI;
      });
      if (width <= 760) {
        expect(box.x).toBeCloseTo(0);
        expect(box.width).toBeCloseTo(width);
      } else {
        const gallery = await page.locator(".family-photos").boundingBox();
        const lastFrame = await page.locator(".family-photos .club-frame").last().boundingBox();
        const words = await title.locator("span").boundingBox();
        const intro = await page.locator(".hh-snowfield").boundingBox();
        expect(Math.abs(box.x + box.width - (lastFrame.x + lastFrame.width))).toBeLessThan(1);
        expect(box.width).toBeGreaterThan(gallery.width / 2);
        expect(words.x + words.width).toBeLessThan(box.x);
        expect(box.x - (intro.x + intro.width)).toBeGreaterThanOrEqual(16);
      }
      expect(box.y).toBeCloseTo(await page.locator(".hh-today").evaluate((el) => el.getBoundingClientRect().bottom));
      await expect(photo).toHaveCSS("object-fit", "cover");
      expect(tilt).toBeCloseTo(5, 1);
      expect(await headlineContrast(page)).toBeGreaterThanOrEqual(3);
      await expect(page.locator(".hh-lede")).toHaveCSS("color", KIT.night);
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
  test("the original hill photograph remains the only hero image", async ({ page }) => {
    await open(page, "/");
    await page.locator(".hh-cover-photo").evaluate((img) => img.decode());
    const srcs = await page.$$eval(".hh-hero img", (imgs) => imgs.map((img) => new URL(img.currentSrc).pathname));
    expect(srcs).toHaveLength(1);
    expect(srcs[0]).toMatch(/^\/media\/hart-winter(-750\.jpg|\.webp)$/);
  });
});

test.describe("control icons and photographic artwork", () => {
  for (const width of WIDTHS) {
    test(`/ at ${width}px: a real photo with icons only in controls`, async ({ page }) => {
      await open(page, "/", width);
      const found = await page.evaluate(() => {
        const all = [...document.querySelectorAll("main *, .hh *")];
        return {
          svg: all.filter((el) => el instanceof SVGElement && !el.closest(":is(button, a) > svg.control-icon[aria-hidden='true'][focusable='false']")).length,
          svgImages: [...document.images].filter(img =>
            /\.svg(\?|$)/.test(img.currentSrc || img.src) && !img.closest(".club-logos")
          ).map(img => img.src),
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
            // Symbols are only allowed in links and buttons.
            svg: all
              .filter((el) => el instanceof SVGElement && !el.closest(":is(button, a) > svg.control-icon[aria-hidden='true'][focusable='false']"))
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
  test("the home sections share a continuous white ground below a compact photo", async ({ page }) => {
    for (const [width, height] of [[390, 844], [1484, 1120], [2100, 1240]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await installHelpers(page);
      await page.evaluate(() => document.fonts.ready);
      const surfaces = await page.evaluate(() =>
        [".hh-snowfield", ".family", ".hh-club", ".home-events", ".supporters", ".site-footer"].map(
          selector => window.__hart.ground(document.querySelector(selector)),
        ),
      );
      expect(surfaces).toEqual(Array(6).fill(KIT.snow));
      const photo = await page.locator(".hh-cover-photo").boundingBox();
      expect(photo.height).toBeLessThanOrEqual(Math.min(576, height * 0.54) + 1);
      await expect(page.locator(".hh-actions .hh-btn-primary")).toBeInViewport();
    }
  });
  for (const path of ["/rates", "/snow-school", "/all-pages", "/no-such-page"]) {
    for (const width of WIDTHS) {
      test(path + " full footer divider at " + width + "px", async ({ page }) => {
        await open(page, path, width);
        const dividers = await page.evaluate(() => {
          const items = [];
          for (const el of document.querySelectorAll("body *")) {
            for (const pseudo of ["::before", "::after"]) {
              const style = getComputedStyle(el, pseudo);
              if (style.maskImage === "none" && style.backgroundImage === "none") continue;
              const height = parseFloat(style.height);
              items.push({
                element: el.className + pseudo,
                image: style.maskImage,
                background: style.backgroundImage,
                color: style.backgroundColor,
                position: style.maskPosition,
                repeat: style.maskRepeat,
                height,
                width: parseFloat(style.width),
                clear: el.firstElementChild?.getBoundingClientRect().top >= el.getBoundingClientRect().top + height - 0.5,
              });
            }
          }
          return items;
        });
        expect(dividers).toHaveLength(1);
        expect(dividers[0]).toMatchObject({
          element: "site-footer::before",
          image: expect.stringContaining("/pattern/hart-treeline-snow.png"),
          background: "none",
          color: KIT.sky,
          position: "50% 100%",
          repeat: "round no-repeat",
          clear: true,
        });
        expect(dividers[0].height).toBeGreaterThanOrEqual(28);
        const line = await page.locator(".site-footer > .wrap").boundingBox();
        expect(Math.abs(dividers[0].width - line.width)).toBeLessThan(1);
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
  test("filled buttons use black ink on Hart blue and retain the deep edge", async ({ page }) => {
    for (const path of ["/", "/rates", "/about", "/contact", "/snow-school"]) {
      await open(page, path);
      await installHelpers(page);
      const controls = await page.evaluate(() => {
        const { elementSet, ground } = window.__hart;
        return elementSet(document.body)
          .filter(el => el.tagName !== "IMG" && ground(el) === "rgb(0, 174, 239)")
          .map(el => {
            const button = el.closest("button, .btn, .hh-btn, .hh-nav-pass, .tool-button");
            const icon = button?.querySelector("svg.control-icon");
            return {
              color: getComputedStyle(el).color,
              edge: button && getComputedStyle(button, "::before").borderColor,
              stroke: icon && getComputedStyle(icon).stroke,
            };
          });
      });
      expect(controls.length, path).toBeGreaterThan(0);
      for (const { color, edge, stroke } of controls) {
        expect(color, path).toBe(edge ? KIT.black : KIT.night);
        if (edge) expect(edge, path).toBe(KIT.deep);
        if (stroke) expect(stroke, path).toBe(KIT.black);
      }
    }
  });
  test("the calendar button keeps its contrast on hover and keyboard focus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/");
    const calendar = page.getByRole("link", { name: "See the calendar" });
    await expect(calendar).toHaveCSS("background-color", KIT.hartBlue);
    await calendar.hover();
    await expect(calendar).toHaveCSS("background-color", KIT.sky);
    await expect(calendar).toHaveCSS("color", KIT.black);
    await expect(calendar.locator("svg")).toHaveCSS("stroke", KIT.black);
    await page.mouse.move(0, 0);
    await page.keyboard.press("Tab");
    await calendar.focus();
    await expect(calendar).toHaveCSS("outline-style", "solid");
    await expect(calendar).toHaveCSS("color", KIT.black);
  });
  test("the main action uses Hart blue on both mobile and desktop", async ({ page }) => {
    await open(page, "/hours", 375);
    await page.evaluate(() => scrollTo(0, 600));
    await expect(page.locator(".actionbar .btn")).toBeVisible();
    const buttons = await page.$$eval("a.btn--primary", (els) =>
      els.filter((el) => el.getBoundingClientRect().width > 0).map((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]),
    );
    // The phone bar's on an inner page (the footer holds no call to action,
    // D-061), then the header's on a desktop.
    expect(buttons.length).toBeGreaterThanOrEqual(1);
    await open(page, "/hours");
    expect(buttons[0]).toEqual([KIT.hartBlue, KIT.black]);
    await expect(page.locator(".hh-nav-pass")).toHaveCSS("background-color",KIT.hartBlue);
    await expect(page.locator(".hh-nav-pass")).toHaveCSS("color",KIT.black);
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
      "header.hh-top .hh-nav-pass",
      "header.hh-top .hh-nav a",
      ".hh-actions .hh-btn",
      ".hh-today a",
      ".hh-today a[href='/hours']",
      ".hh-music a, #events a",
      ".hh-club a",
      "footer nav a",
    ])
      await check(selector);
    await open(page, "/rates");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    for (const selector of ["header .hh-nav-pass", "header .hh-nav a", "header .hh-search", "footer nav a"])
      await check(selector);
    await check(".cta-panel a");
    await check(".page-head .crumb a");
    await check(".pass-compare select");
    await open(page, "/contact");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".contact-card a");
  });
  test("the hero is a static photo with or without scripting", async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Ride the Hart" })).toBeVisible();
    await expect(page.locator(".hh-hero img")).toBeInViewport();
    await expect(page.locator(".hh-actions a")).toHaveCount(2);
    await page.close();
  });
  test("reduced motion stops the entrance, the transitions and smooth scrolling", async ({ browser }) => {
    const still = await browser.newPage({ reducedMotion: "reduce" });
    await open(still, "/");
    expect(await still.evaluate(() => document.getAnimations().length)).toBe(0);
    await expect(still.locator(".hh-hero img")).toBeVisible();
    expect(await still.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    await open(still, "/rates");
    const durations = await still.$eval(".btn", (el) => getComputedStyle(el).transitionDuration.split(", ").map(parseFloat));
    expect(Math.max(...durations)).toBeLessThan(0.01);
    await still.close();
    const moving = await browser.newPage();
    await moving.goto("/");
    expect(await moving.evaluate(() => document.getAnimations().length)).toBe(0);
    // Interior pages do not animate in.
    await open(moving, "/rates");
    expect(await moving.$eval(".btn", (el) => parseFloat(getComputedStyle(el).transitionDuration))).toBeGreaterThan(0);
    expect(await moving.evaluate(() => document.getAnimations().length)).toBe(0);
    await moving.close();
  });
});
