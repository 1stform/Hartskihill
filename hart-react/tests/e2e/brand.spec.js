import { expect, test } from "@playwright/test";
import { installHelpers, KIT, open, WIDTHS } from "./helpers";

const stripQuotes = (family) => family.replace(/["']/g, "");

test.describe("logos (AC-002b)", () => {
  for (const width of [375, 1440]) {
    test(`kit logo rules at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      await installHelpers(page);
      const result = await page.evaluate(() => {
        const { box, overlaps, inside, elementSet, ground } = window.__hart;
        // On phones the header shows the kit mark alone.
        const phone = innerWidth <= 560;
        const logos = [
          { img: document.querySelector("header .brand img"), clear: phone ? 0.215 : 0.469 },
          { img: document.querySelector("footer .brand img"), clear: 0.215 },
        ];
        return logos.map(({ img, clear }) => {
          const r = img.getBoundingClientRect();
          const grown = box(img, clear * r.height);
          const section = img.closest("header, footer, section");
          const intruders = elementSet(section)
            .filter((el) => el !== img && !el.contains(img) && !img.contains(el))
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
            filter: cs.filter,
            opacity: cs.opacity,
            blend: cs.mixBlendMode,
          };
        });
      });
      const phone = width === 375;
      const want = [
        { src: phone ? "/brand/hart-ski-hill-mark-blue.png" : "/brand/hart-ski-hill-horizontal-blue.png", ground: KIT.snow, min: phone ? 64 : 120 },
        { src: "/brand/hart-ski-hill-primary-blue.png", ground: KIT.night, min: 120 },
      ];
      result.forEach((logo, i) => {
        expect(logo.src).toBe(want[i].src);
        expect(logo.width, logo.src).toBeGreaterThanOrEqual(want[i].min);
        // The artwork is never stretched.
        expect(Math.abs(logo.ratio - logo.natural), logo.src).toBeLessThan(0.02);
        expect(logo.intruders, logo.src).toEqual([]);
        expect(logo.insideSection, logo.src).toBe(true);
        expect(logo.ground, logo.src).toBe(want[i].ground);
        expect([logo.filter, logo.opacity, logo.blend], logo.src).toEqual(["none", "1", "normal"]);
      });
    });
  }
  test("the kit PNG artwork loads", async ({ request }) => {
    for (const name of ["horizontal-blue", "mark-blue", "primary-blue", "avatar-blue"]) {
      const res = await request.get(`/brand/hart-ski-hill-${name}.png`);
      expect(res.status(), name).toBe(200);
      expect(res.headers()["content-type"], name).toContain("image/png");
    }
  });
  test("every page title sits on a Hart blue band, in night", async ({ page }) => {
    for (const path of ["/rates", "/all-pages", "/no-such-page"]) {
      for (const width of [375, 1440]) {
        await open(page, path, width);
        const band = await page.evaluate(() => {
          const el = document.querySelector(".page-banner");
          const h1 = el.querySelector("h1");
          const r = el.getBoundingClientRect();
          return {
            bg: getComputedStyle(el).backgroundColor,
            color: getComputedStyle(h1).color,
            fullWidth: Math.abs(r.width - document.documentElement.clientWidth) <= 1,
            fits: h1.scrollWidth <= h1.clientWidth + 1,
          };
        });
        expect(band, path + width).toEqual({ bg: KIT.hartBlue, color: KIT.night, fullWidth: true, fits: true });
      }
    }
  });
});

test.describe("type (AC-003d–f)", () => {
  const styleOf = (page, selector) =>
    page.$eval(selector, (el) => {
      const cs = getComputedStyle(el);
      return {
        family: cs.fontFamily.replace(/["']/g, ""),
        weight: cs.fontWeight,
        style: cs.fontStyle,
        stretch: cs.fontStretch,
        spacing: parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize),
      };
    });
  test("headlines are wide, heavy and italic", async ({ page }) => {
    const check = async (selector) => {
      const s = await styleOf(page, selector);
      expect(s.family.startsWith("Archivo Variable"), selector).toBe(true);
      expect([s.weight, s.style, s.stretch], selector).toEqual(["800", "italic", "125%"]);
      // -0.02em, tightened to -0.03em on the home headline.
      expect(s.spacing, selector).toBeLessThanOrEqual(-0.015);
      expect(s.spacing, selector).toBeGreaterThanOrEqual(-0.035);
    };
    await open(page, "/");
    for (const selector of ["h1", "#day-rates-title", "#plan-title", "#club-title", "#supporter-title"]) await check(selector);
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
    const weights = (selector) =>
      page.$$eval(selector, (els) =>
        els.map((el) => {
          const cs = getComputedStyle(el);
          return [cs.fontFamily.replace(/["']/g, ""), cs.fontWeight, cs.fontStyle];
        }),
      );
    const allUpright = (list, weight) =>
      list.every(([f, w, style]) => f.startsWith("Archivo Variable") && w === weight && style === "normal");
    await open(page, "/");
    const p = await styleOf(page, "main p.hero-intro");
    expect(p.family.startsWith("Archivo Variable")).toBe(true);
    expect([p.weight, p.style, p.stretch]).toEqual(["400", "normal", "100%"]);
    const labels = await weights(".rate-label");
    const prices = await weights(".rate-price");
    expect(labels.length).toBeGreaterThanOrEqual(5);
    expect(prices.length).toBeGreaterThanOrEqual(10);
    expect(allUpright(labels, "600")).toBe(true);
    expect(allUpright(prices, "700")).toBe(true);
    expect(await page.$eval(".rate-price", (el) => getComputedStyle(el).fontVariantNumeric)).toBe("tabular-nums");

    for (const [path, pattern, min, names] of [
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
      const firstCells = await page.$$eval("main table tbody tr", (rows) =>
        rows
          .map((tr) => [...tr.children].find((c) => /^T[DH]$/.test(c.tagName) && c.textContent.trim()))
          .filter(Boolean)
          .map((c) => c.classList.contains("name-cell")),
      );
      expect(firstCells.length, path).toBeGreaterThanOrEqual(names);
      expect(firstCells.every(Boolean), path).toBe(true);
      expect(allUpright(await weights("main tbody .figure"), "700"), path).toBe(true);
      expect(allUpright(await weights("main tbody .name-cell"), "600"), path).toBe(true);
    }
    await open(page, "/reciprocals");
    const hills = (await weights("main .orphan-tbody strong")).filter(Boolean);
    expect(hills.length).toBeGreaterThanOrEqual(50);
    expect(allUpright(hills, "700")).toBe(true);
  });

  test("the one self-hosted family loads", async ({ page }) => {
    const external = [];
    const woff2 = [];
    page.on("request", (r) => {
      if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) external.push(r.url());
    });
    page.on("response", (r) => {
      if (r.url().endsWith(".woff2")) woff2.push(r.status());
    });
    await open(page, "/");
    const faces = await page.evaluate(() =>
      [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ""), style: f.style, status: f.status })),
    );
    expect([...new Set(faces.map((f) => f.family))]).toEqual(["Archivo Variable"]);
    const loaded = (style) => faces.some((f) => f.style === style && f.status === "loaded");
    expect(loaded("normal")).toBe(true);
    expect(loaded("italic")).toBe(true);
    expect(woff2.length).toBeGreaterThan(0);
    expect(woff2.every((s) => s === 200)).toBe(true);
    expect(external).toEqual([]);
  });
});

test.describe("the hill stays in view (AC-004b, AC-004c2, D-053)", () => {
  const measure = (page) =>
    page.evaluate(() => {
      const img = document.querySelector(".hill-view img");
      const r = img.getBoundingClientRect();
      const header = document.querySelector("header").getBoundingClientRect();
      const h1 = document.querySelector(".hero h1").getBoundingClientRect();
      // object-fit: cover keeps the larger scale; the rest is cropped.
      const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
      return {
        fit: getComputedStyle(img).objectFit,
        left: r.left,
        top: r.top - header.bottom,
        right: document.documentElement.clientWidth - r.right,
        bottom: innerHeight - r.bottom,
        width: r.width,
        shownHeight: r.height / (img.naturalHeight * scale),
        shownWidth: r.width / (img.naturalWidth * scale),
        photoAboveHeading: r.bottom <= h1.top,
        headingLeftOfPhoto: h1.right <= r.left,
      };
    });
  test("the whole photograph fills the right of the first screen at 1440px", async ({ page }) => {
    await open(page, "/", 1440);
    const m = await measure(page);
    expect(Math.abs(m.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.bottom)).toBeLessThanOrEqual(1);
    // Nothing is cropped: the column takes the photograph's own shape.
    expect(m.shownHeight).toBeGreaterThanOrEqual(0.98);
    expect(m.shownWidth).toBeGreaterThanOrEqual(0.98);
    expect(m.headingLeftOfPhoto).toBe(true);
    expect(m.fit).toBe("cover");
  });
  test("it stays put while the prices and the plan scroll past", async ({ page }) => {
    await open(page, "/", 1440);
    const before = await measure(page);
    await page.locator("#plan").scrollIntoViewIfNeeded();
    await page.evaluate(() => document.querySelector("#plan-title").scrollIntoView({ block: "center" }));
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(300);
    const after = await measure(page);
    expect(Math.abs(after.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(1);
    // ...and leaves with the column, before the club band.
    await page.evaluate(() => document.querySelector(".club").scrollIntoView({ block: "start" }));
    const gone = await page.evaluate(
      () => document.querySelector(".hill-view").getBoundingClientRect().bottom <= document.querySelector(".club").getBoundingClientRect().top + 1,
    );
    expect(gone).toBe(true);
  });
  test("photo comes first, full width, at 375px", async ({ page }) => {
    await open(page, "/", 375);
    const m = await measure(page);
    expect(Math.abs(m.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(m.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.left)).toBeLessThanOrEqual(1);
    expect(m.photoAboveHeading).toBe(true);
    expect(m.shownWidth).toBeGreaterThanOrEqual(0.98);
    expect(m.shownHeight).toBeGreaterThanOrEqual(0.55);
    expect(m.fit).toBe("cover");
    expect(await page.$eval(".hill-view", (el) => getComputedStyle(el).position)).not.toBe("sticky");
  });
  for (const width of [375, 1440]) {
    test(`hero links are clickable at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      const ok = await page.evaluate(() =>
        [...document.querySelectorAll(".hero-actions a")].map((a) => {
          a.scrollIntoView({ block: "center" });
          const r = a.getBoundingClientRect();
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return a === hit || a.contains(hit);
        }),
      );
      expect(ok).toEqual([true, true]);
    });
  }
});

test.describe("no icons or drawn artwork (D-053)", () => {
  for (const path of ["/", "/rates", "/snow-school", "/all-pages", "/no-such-page"]) {
    for (const width of WIDTHS) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await open(page, path, width);
        const found = await page.evaluate(() => {
          const all = [...document.querySelectorAll("body *")];
          const name = (el) => el.tagName + "." + el.className;
          return {
            svg: all.filter((el) => el instanceof SVGElement).map(name),
            svgImages: [...document.images].map((img) => img.currentSrc).filter((src) => /\.svg(\?|$)/.test(src) && src.includes("/brand/")),
            backgrounds: all.filter((el) => getComputedStyle(el).backgroundImage !== "none").map(name),
            masks: all.filter((el) => getComputedStyle(el).maskImage !== "none").map(name),
            shadows: all.filter((el) => el.closest("main") && getComputedStyle(el).boxShadow !== "none").map(name),
          };
        });
        expect(found).toEqual({ svg: [], svgImages: [], backgrounds: [], masks: [], shadows: [] });
      });
    }
  }
});

test.describe("one pattern, used once (D-054)", () => {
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
              const strip = getComputedStyle(el, "::after");
              const height = parseFloat(strip.height);
              const content = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().bottom));
              return {
                onBlue: el.classList.contains("on-blue"),
                before: painted(el, "::before"),
                image: /\/pattern\/hart-treeline-snow\.png"\)$/.test(strip.backgroundImage),
                repeat: strip.backgroundRepeat,
                position: strip.backgroundPosition,
                height,
                // The strip is the last thing in the band; the content ends above it.
                clearOfContent: content <= band.bottom - height + 0.5,
                fullWidth: Math.abs(band.width - document.documentElement.clientWidth) <= 1,
              };
            });
        });
        expect(found).toHaveLength(1);
        const [strip] = found;
        expect(strip).toMatchObject({
          onBlue: true,
          before: false,
          image: true,
          // The trees stand on the band's lower edge and repeat sideways only.
          repeat: "repeat-x",
          position: "0% 100%",
          clearOfContent: true,
          fullWidth: true,
        });
        expect(strip.height).toBeGreaterThanOrEqual(48);
        expect(strip.height).toBeLessThanOrEqual(128);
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
  test("no Hart blue or sky text on a light ground; links there are deep blue", async ({ page }) => {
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
          links: [...document.querySelectorAll("main a:not(.button)")]
            .filter((a) => visible(a) && !a.closest(".plan-list") && a.textContent.trim())
            .map(describe),
        };
      });
      expect(text.length, path).toBeGreaterThan(10);
      for (const t of text)
        if ([KIT.snow, KIT.frost, KIT.hartBlue].includes(t.ground))
          expect([KIT.hartBlue, KIT.sky], path + " " + t.text).not.toContain(t.color);
      expect(links.length, path).toBeGreaterThan(0);
      for (const l of links)
        if ([KIT.snow, KIT.frost].includes(l.ground)) expect(l.color, path + " " + l.text).toBe(KIT.deep);
    }
  });
  test("text on Hart blue is night", async ({ page }) => {
    for (const path of ["/", "/rates"]) {
      await open(page, path);
      await installHelpers(page);
      const colors = await page.evaluate(() => {
        const { elementSet, ground } = window.__hart;
        return elementSet(document.body)
          .filter((el) => el.tagName !== "IMG" && ground(el) === "rgb(0, 174, 239)")
          .map((el) => getComputedStyle(el).color);
      });
      expect(colors.length, path).toBeGreaterThanOrEqual(3);
      expect(colors.every((c) => c === KIT.night), path).toBe(true);
    }
  });
});

test.describe("focus and motion (AC-011d, AC-011e)", () => {
  test("focus rings are visible on every ground", async ({ page }) => {
    await open(page, "/");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    const targets = [
      "header a.button-primary",
      "header .nav-trigger",
      ".hero-actions a.button-primary",
      "footer a[href='/hours']",
      ".club a[href='/about']",
      ".day-rates a.text-link",
      ".plan-list a",
      "header .search-link",
      ".motion-toggle",
    ];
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
    for (const selector of targets) await check(selector);
    // M3 grounds: a link in a night CTA panel, and a link on a contact card.
    await open(page, "/rates");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".cta-panel a");
    await check(".page-banner .crumb a");
    await open(page, "/contact");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".contact-card a");
  });
  test("reduced motion stops animation and smooth scrolling", async ({ browser }) => {
    const still = await browser.newPage({ reducedMotion: "reduce" });
    await open(still, "/");
    expect(await still.$eval(".hill-view img", (el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await still.$eval(".supporter-rail", (el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await still.$eval(".button", (el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    await still.close();
    const moving = await browser.newPage();
    await open(moving, "/");
    expect(await moving.$eval(".hill-view img", (el) => getComputedStyle(el).animationName)).toBe("hill-reveal");
    expect(await moving.$eval(".supporter-rail", (el) => getComputedStyle(el).animationName)).toBe("supporter-scroll");
    // One load sequence, on the home page only: interior pages do not animate in.
    await open(moving, "/rates");
    expect(await moving.evaluate(() => document.getAnimations().length)).toBe(0);
    await moving.close();
  });
});
