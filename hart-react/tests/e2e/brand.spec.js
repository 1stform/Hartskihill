import { expect, test } from "@playwright/test";
import { brand, installHelpers, KIT, open, WIDTHS } from "./helpers";

const stripQuotes = (family) => family.replace(/["']/g, "");

test.describe("logos (AC-002b)", () => {
  for (const width of [375, 1440]) {
    test(`kit logo rules at ${width}px`, async ({ page }) => {
      await open(page, "/", width);
      await installHelpers(page);
      const result = await page.evaluate(() => {
        const { box, overlaps, inside, elementSet, ground } = window.__hart;
        const logos = [
          { img: document.querySelector("header .brand img"), clear: 0.469 },
          { img: document.querySelector("footer .brand img"), clear: 0.215 },
          { img: document.querySelector(".club-logo img"), clear: 0.215 },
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
            src: img.getAttribute("src"),
            width: r.width,
            intruders,
            insideSection: inside(grown, box(section)),
            ground: ground(img.parentElement),
            filter: cs.filter,
            opacity: cs.opacity,
            blend: cs.mixBlendMode,
          };
        });
      });
      const grounds = [KIT.snow, KIT.night, KIT.night];
      result.forEach((logo, i) => {
        expect(logo.width, logo.src).toBeGreaterThanOrEqual(120);
        expect(logo.intruders, logo.src).toEqual([]);
        expect(logo.insideSection, logo.src).toBe(true);
        expect(logo.ground, logo.src).toBe(grounds[i]);
        expect([logo.filter, logo.opacity, logo.blend], logo.src).toEqual(["none", "1", "normal"]);
      });
    });
  }
  test("banner mark size, colour and spacing", async ({ page }) => {
    for (const path of ["/rates.html", "/all-pages.html", "/no-such-page.html"]) {
      for (const width of [375, 1440]) {
        await open(page, path, width);
        const mark = await page.evaluate(() => {
          const svg = document.querySelector(".page-banner svg.banner-mark");
          const r = svg.getBoundingClientRect();
          const gap = (el) => {
            if (!el) return Infinity;
            const b = el.getBoundingClientRect();
            const dx = Math.max(b.left - r.right, r.left - b.right, 0);
            const dy = Math.max(b.top - r.bottom, r.top - b.bottom, 0);
            return Math.hypot(dx, dy);
          };
          return {
            height: r.height,
            fill: getComputedStyle(svg.querySelector("path")).fill,
            h1: gap(document.querySelector(".page-banner h1")),
            kicker: gap(document.querySelector(".page-banner .kicker")),
          };
        });
        expect(mark.height, path + width).toBeGreaterThanOrEqual(20);
        expect(mark.fill).toBe(KIT.hartBlue);
        expect(mark.h1, path + width).toBeGreaterThanOrEqual(24);
        expect(mark.kicker, path + width).toBeGreaterThanOrEqual(24);
      }
    }
  });
});

test.describe("type (AC-003d–f)", () => {
  test("headlines and labels", async ({ page }) => {
    const check = async (selector, kind) => {
      const s = await page.$eval(selector, (el) => {
        const cs = getComputedStyle(el);
        return {
          family: cs.fontFamily,
          weight: cs.fontWeight,
          style: cs.fontStyle,
          transform: cs.textTransform,
          spacing: parseFloat(cs.letterSpacing),
          size: parseFloat(cs.fontSize),
        };
      });
      expect(stripQuotes(s.family).startsWith("Montserrat"), selector).toBe(true);
      expect(s.weight, selector).toBe("700");
      if (kind === "headline") {
        expect(s.style).toBe("normal");
        expect(Math.abs(s.spacing - -0.01 * s.size), selector).toBeLessThanOrEqual(0.2);
      } else {
        expect(s.transform, selector).toBe("uppercase");
        expect(Math.abs(s.spacing - 0.06 * s.size), selector).toBeLessThanOrEqual(0.2);
      }
    };
    await open(page, "/");
    await check("h1", "headline");
    await check("#plan-title", "headline");
    await check(".plan-section .kicker", "label");
    await check(".club .kicker", "label");
    await check('.main-nav > a[href="/snow-school.html"]', "label");
    await open(page, "/rates.html");
    await check("h1", "headline");
    await check("article h2", "headline");
  });

  test("text, prices, times and names", async ({ page }) => {
    const weights = (selector) =>
      page.$$eval(selector, (els) =>
        els.map((el) => [getComputedStyle(el).fontFamily.replace(/["']/g, ""), getComputedStyle(el).fontWeight]),
      );
    const allBoldOpenSans = (list) => list.every(([f, w]) => f.startsWith("Open Sans") && w === "700");
    await open(page, "/");
    const p = await page.$eval("main p.hero-intro", (el) => [getComputedStyle(el).fontFamily, getComputedStyle(el).fontWeight]);
    expect(stripQuotes(p[0]).startsWith("Open Sans")).toBe(true);
    expect(p[1]).toBe("400");
    const labels = await weights(".rate-label");
    const prices = await weights(".rate-price");
    expect(labels.length).toBeGreaterThanOrEqual(5);
    expect(prices.length).toBeGreaterThanOrEqual(10);
    expect(allBoldOpenSans([...labels, ...prices])).toBe(true);

    for (const [path, pattern, min, names] of [
      ["/rates.html", /^\$\d[\d,.]*$/, 30, 9],
      ["/hours.html", /^\d{1,2}:\d{2}\s?(am|pm)$/i, 20, 8],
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
      expect(allBoldOpenSans(await weights("main .figure, main .name-cell")), path).toBe(true);
    }
    await open(page, "/reciprocals.html");
    const hills = await page.$$eval("main .orphan-tbody strong", (els) =>
      els
        .filter((el) => el.textContent.trim())
        .map((el) => [getComputedStyle(el).fontFamily.replace(/["']/g, ""), getComputedStyle(el).fontWeight]),
    );
    expect(hills.length).toBeGreaterThanOrEqual(50);
    expect(allBoldOpenSans(hills)).toBe(true);
  });

  test("self-hosted fonts load", async ({ page }) => {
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
      [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ""), weight: f.weight, status: f.status })),
    );
    const loaded = (family, weight) => faces.some((f) => f.family === family && f.weight === weight && f.status === "loaded");
    expect(loaded("Montserrat", "700")).toBe(true);
    expect(loaded("Open Sans", "400")).toBe(true);
    expect(loaded("Open Sans", "700")).toBe(true);
    expect(woff2.length).toBeGreaterThan(0);
    expect(woff2.every((s) => s === 200)).toBe(true);
    expect(external).toEqual([]);
  });
});

test.describe("hero (AC-004b, AC-004c2)", () => {
  const measure = (page) =>
    page.evaluate(() => {
      const img = document.querySelector(".hero-photo img");
      const r = img.getBoundingClientRect();
      const header = document.querySelector("header").getBoundingClientRect();
      const hero = document.querySelector(".hero").getBoundingClientRect();
      const h1 = document.querySelector(".hero h1").getBoundingClientRect();
      // object-fit: cover keeps the larger scale; the rest is cropped.
      const scale = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
      return {
        fit: getComputedStyle(img).objectFit,
        left: r.left,
        widthGap: document.documentElement.clientWidth - r.width,
        top: r.top - header.bottom,
        right: document.documentElement.clientWidth - r.right,
        bottomGap: hero.bottom - r.bottom,
        shownHeight: r.height / (img.naturalHeight * scale),
        shownWidth: r.width / (img.naturalWidth * scale),
        photoAboveHeading: r.bottom <= h1.top,
        clip: getComputedStyle(img).clipPath,
      };
    });
  test("photo fills the hero half at 1440px", async ({ page }) => {
    await open(page, "/", 1440);
    const m = await measure(page);
    expect(Math.abs(m.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(m.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.bottomGap)).toBeLessThanOrEqual(1);
    expect(m.shownHeight).toBeGreaterThanOrEqual(0.75);
    expect(m.shownWidth).toBeGreaterThanOrEqual(0.9);
    expect(m.clip).toBe("none");
    expect(m.fit).toBe("cover");
  });
  test("photo comes first, full width, at 375px", async ({ page }) => {
    await open(page, "/", 375);
    const m = await measure(page);
    expect(Math.abs(m.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(m.right)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.widthGap)).toBeLessThanOrEqual(1);
    expect(m.photoAboveHeading).toBe(true);
    expect(m.shownHeight).toBeGreaterThanOrEqual(0.8);
    expect(m.fit).toBe("cover");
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
      expect(ok).toEqual([true, true, true]);
    });
  }
});

const PATTERNS = {
  "pattern-range": { bg: KIT.frost, layer: KIT.line, mask: "/brand/range-tile.svg", size: "176px 104px", position: "0px 0px", repeat: "repeat", min: [176, 104] },
  "pattern-night-run": { bg: KIT.night, layer: KIT.deep, mask: "/brand/night-run.svg", size: "auto 100%", position: "0% 0%", repeat: "no-repeat", min: [240, 160] },
  "pattern-treeline": { bg: KIT.hartBlue, layer: KIT.snow, mask: "/brand/treeline.svg", size: "auto 100%", position: "0% 100%", repeat: "no-repeat", min: [320, 96] },
  // The hero spruce: the kit Treeline tile in Hart blue on the hero's night
  // ground, the kit's colouring for logo pieces on night (D-041).
  "hero-trees": { bg: KIT.night, layer: KIT.hartBlue, mask: "/brand/treeline.svg", size: "auto 100%", position: "0% 100%", repeat: "no-repeat", min: [320, 96] },
};

test.describe("patterns (AC-004e, AC-004f, AC-004g)", () => {
  for (const path of ["/", "/rates.html", "/all-pages.html"]) {
    for (const width of WIDTHS) {
      test(`${path} at ${width}px`, async ({ page }) => {
        await open(page, path, width);
        await installHelpers(page);
        const field = brand.patterns.find((p) => p.id === "field").place;
        const layers = await page.evaluate((field) => {
          const { elementSet, box, overlaps, inside, paddingBox } = window.__hart;
          return [...document.querySelectorAll(".pattern-layer")].map((layer) => {
            const pattern = layer.closest(".pattern-range, .pattern-night-run, .pattern-treeline");
            const section = pattern || layer.closest(".hero");
            const kind = pattern ? [...pattern.classList].find((c) => c.startsWith("pattern-")) : "hero-trees";
            const cs = getComputedStyle(layer);
            const r = layer.getBoundingClientRect();
            const L = box(layer);
            const overlapping = elementSet(section)
              .filter((el) => !el.contains(layer))
              .filter((el) => overlaps(L, box(el, el.matches("a[href], button, input, [tabindex]") ? 6 : 0)))
              .map((el) => el.tagName + "." + el.className);
            // Whole-motif boxes in page coordinates (D-034).
            const motifs = [];
            if (kind === "pattern-range") motifs.push([0.2, 0.5, 148.6, 71.7].map((v, i) => (i % 2 ? r.top : r.left) + v));
            if (kind === "pattern-night-run") {
              const k = r.height / 600;
              motifs.push([380, 90, 700, 300].map((v, i) => (i % 2 ? r.top : r.left) + v * k));
            }
            if (kind === "pattern-treeline" || kind === "hero-trees") {
              const k = r.height / 370;
              for (const t of [field[1], field[2]])
                motifs.push([
                  r.left + t.x * k,
                  r.top + (t.y - 230) * k,
                  r.left + (t.x + 62.1 * t.scale) * k,
                  r.top + (Math.min(600, t.y + 78.5 * t.scale) - 230) * k,
                ]);
            }
            return {
              kind,
              sectionBg: getComputedStyle(section).backgroundColor,
              layerBg: cs.backgroundColor,
              opacity: cs.opacity,
              mask: cs.maskImage,
              size: cs.maskSize,
              position: cs.maskPosition,
              repeat: cs.maskRepeat,
              display: cs.display,
              visibility: cs.visibility,
              w: r.width,
              h: r.height,
              // The hero spruce are clipped by .hero-copy, so that is their box.
              inSection: inside(L, paddingBox(kind === "hero-trees" ? layer.closest(".hero-copy") : section)),
              overlapping,
              motifsInside: motifs.every(([left, top, right, bottom]) => inside({ left, top, right, bottom }, L)),
            };
          });
        }, field);
        expect(layers.length).toBeGreaterThan(0);
        if (path === "/") expect(layers.map((l) => l.kind).sort()).toEqual(["hero-trees", "pattern-night-run", "pattern-treeline"]);
        for (const l of layers) {
          const want = PATTERNS[l.kind];
          const id = `${l.kind} ${path} ${width}`;
          expect(l.sectionBg, id).toBe(want.bg);
          expect(l.layerBg, id).toBe(want.layer);
          expect(l.opacity, id).toBe("1");
          expect(l.mask, id).toContain(want.mask);
          expect(l.size, id).toBe(want.size);
          expect(l.position, id).toBe(want.position);
          expect(l.repeat.split(" ")[0], id).toBe(want.repeat);
          expect(l.display, id).not.toBe("none");
          expect(l.visibility, id).toBe("visible");
          expect(l.w, id).toBeGreaterThanOrEqual(want.min[0]);
          expect(l.h, id).toBeGreaterThanOrEqual(want.min[1]);
          if (l.kind === "pattern-night-run") expect(l.w, id).toBeGreaterThanOrEqual(1.17 * l.h);
          if (l.kind === "pattern-treeline" || l.kind === "hero-trees") expect(l.w, id).toBeGreaterThanOrEqual(Math.max(320, 1.69 * l.h));
          expect(l.inSection, id).toBe(true);
          expect(l.overlapping, id).toEqual([]);
          expect(l.motifsInside, id).toBe(true);
        }
      });
    }
  }
  test("brand SVGs load (N-AB5)", async ({ request }) => {
    for (const name of ["range-tile", "night-run", "treeline", "site-icon", "hart-ski-hill-horizontal-blue", "hart-ski-hill-primary-night"]) {
      const res = await request.get(`/brand/${name}.svg`);
      expect(res.status(), name).toBe(200);
      expect(res.headers()["content-type"], name).toContain("image/svg+xml");
    }
  });
});

test.describe("colour rules (AC-005d, AC-015c)", () => {
  test("links are deep blue on light grounds", async ({ page }) => {
    for (const path of ["/", "/rates.html", "/all-pages.html", "/hours.html", "/news/welcome-jess.html"]) {
      await open(page, path);
      await installHelpers(page);
      const links = await page.evaluate(() => {
        const { ground, visible } = window.__hart;
        return [...document.querySelectorAll("main a")]
          .filter(visible)
          .filter((a) => !a.matches(".button, .visit-card"))
          .map((a) => ({
            text: a.textContent.trim().slice(0, 30),
            color: getComputedStyle(a).color,
            ground: ground(a),
            onNight: !!a.closest(".on-night"),
            treeline: !!a.closest(".pattern-treeline"),
          }));
      });
      expect(links.length, path).toBeGreaterThan(0);
      for (const l of links) {
        if (l.onNight) expect([KIT.snow, KIT.sky], path + " " + l.text).toContain(l.color);
        else if (l.treeline) expect(l.color, path + " " + l.text).toBe(KIT.night);
        else if ([KIT.snow, KIT.frost].includes(l.ground)) expect(l.color, path + " " + l.text).toBe(KIT.deep);
      }
    }
  });
  test("text on Hart blue is night", async ({ page }) => {
    await open(page, "/");
    const colors = await page.$$eval(".pattern-treeline a, .button-primary", (els) => els.map((el) => getComputedStyle(el).color));
    expect(colors.length).toBeGreaterThan(3);
    expect(colors.every((c) => c === "rgb(10, 42, 63)")).toBe(true);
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
      "footer a[href='/hours.html']",
      ".club a[href='/about.html']",
      ".plan-section .section-top a.text-link",
      ".local-links a",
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
    await open(page, "/rates.html");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".cta-panel a");
    await open(page, "/contact.html");
    await installHelpers(page);
    await page.keyboard.press("Tab");
    await check(".contact-card a");
  });
  test("reduced motion stops animation and smooth scrolling", async ({ browser }) => {
    const still = await browser.newPage({ reducedMotion: "reduce" });
    await open(still, "/");
    expect(await still.$eval(".hero-photo img", (el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await still.$eval(".supporter-rail", (el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await still.$eval(".button", (el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    await still.close();
    const moving = await browser.newPage();
    await open(moving, "/");
    expect(await moving.$eval(".hero-photo img", (el) => getComputedStyle(el).animationName)).toBe("hart-rise");
    expect(await moving.$eval(".supporter-rail", (el) => getComputedStyle(el).animationName)).toBe("supporter-scroll");
    await moving.close();
  });
});
