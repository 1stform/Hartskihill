import { afterEach, describe, expect, it, vi } from "vitest";
import { render, waitFor } from "./render";
import fs from "node:fs";
import path from "node:path";
import { ContentPage } from "../../src/components/ContentPage";
import { MODELS, faithful, node } from "../../src/pages/models";
import { CUSTOM_KEYS } from "../../src/pages";
import { pages, pageByKey, routeFor } from "../../src/site";

const source = (key) =>
  JSON.parse(
    fs.readFileSync(
      path.join("src/content/pages", key.replaceAll("/", "--") + ".json"),
      "utf8",
    ),
  );
const clone = (v) => JSON.parse(JSON.stringify(v));
const norm = (s) => s.replace(/\s+/g, " ").trim();

afterEach(() => vi.restoreAllMocks());

// ---- Source and DOM walks (in order) -----------------------------------
function walkSource(nodes, visit) {
  for (const n of nodes) {
    if (typeof n === "string") visit({ text: n });
    else if (n && typeof n === "object") {
      visit({ node: n });
      walkSource(n.children || [], visit);
    }
  }
}
function sourceLists(nodes) {
  const texts = [];
  const hrefs = [];
  const imgs = [];
  const ids = [];
  const tokens = [];
  walkSource(nodes, ({ text, node }) => {
    if (text !== undefined) {
      const t = norm(text);
      if (t) {
        texts.push(t);
        tokens.push("t:" + t);
      }
      return;
    }
    if (node.tag === "a" && node.href) {
      // Links to the site's own pages render at their clean in-app path
      // ("/2627-rates.html" -> "/2627-rates"); every other link is unchanged.
      const href = routeFor(node.href) ?? node.href;
      hrefs.push(href);
      tokens.push("a:" + href);
    }
    if (node.tag === "img") {
      imgs.push([node.src, node.alt]);
      tokens.push("i:" + node.src);
    }
    if (node.id) ids.push(node.id);
  });
  return { texts, hrefs, imgs, ids, tokens };
}
function domLists(root) {
  const texts = [];
  const tokens = [];
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
  );
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeType === 3) {
      const t = norm(n.textContent);
      if (t) {
        texts.push(t);
        tokens.push("t:" + t);
      }
    } else if (n.tagName === "A" && n.hasAttribute("href"))
      tokens.push("a:" + n.getAttribute("href"));
    else if (n.tagName === "IMG") tokens.push("i:" + n.getAttribute("src"));
  }
  return {
    texts,
    tokens,
    hrefs: [...root.querySelectorAll("a[href]")].map((a) =>
      a.getAttribute("href"),
    ),
    imgs: [...root.querySelectorAll("img")].map((i) => [
      i.getAttribute("src"),
      i.getAttribute("alt"),
    ]),
    ids: [...root.querySelectorAll("[id]")].map((e) => e.id),
    labels: [...root.querySelectorAll("[aria-label]")].map((e) =>
      e.getAttribute("aria-label"),
    ),
  };
}
const tableCells = (rows) => rows.map((row) => row.map(norm));
function sourceTables(nodes) {
  const tables = [];
  walkSource(nodes, ({ node }) => {
    if (node?.tag !== "table") return;
    const rows = [];
    walkSource([node], ({ node: tr }) => {
      if (tr?.tag !== "tr") return;
      const cells = [];
      for (const c of tr.children || []) {
        if (c?.tag === "td" || c?.tag === "th") {
          const parts = [];
          walkSource([c], ({ text }) => text !== undefined && parts.push(text));
          cells.push(parts.join(" "));
        }
      }
      rows.push(cells);
    });
    tables.push(tableCells(rows));
  });
  return tables;
}
// Cell text as its text nodes joined by spaces, like the source walk.
const cellText = (cell) => {
  const parts = [];
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode())
    parts.push(n.textContent);
  return parts.join(" ");
};
const domTables = (root) =>
  [...root.querySelectorAll(".price-table table, .schedule-table table")].map(
    (t) =>
      tableCells(
        [...t.querySelectorAll("tr")].map((tr) =>
          [...tr.querySelectorAll("td, th")].map(cellText),
        ),
      ),
  );

// Every way the custom page could differ from its source (AC-017b).
function fidelityProblems(root, nodes) {
  const s = sourceLists(nodes);
  const d = domLists(root);
  const problems = [];
  const same = (name, a, b) =>
    JSON.stringify(a) !== JSON.stringify(b) && problems.push(name);
  same("text sequence", d.texts, s.texts);
  same("token sequence", d.tokens, s.tokens);
  same("hrefs", d.hrefs, s.hrefs);
  same("images", d.imgs, s.imgs);
  // The rates layout supplies two jump targets outside the archive nodes.
  if (root.classList.contains("page-custom-rates")) {
    if (root.querySelector(".section-day-passes")?.id !== "price-list")
      problems.push("price list anchor");
    const index = d.ids.indexOf("price-list");
    if (index >= 0) d.ids.splice(index,1);
  }
  if (root.classList.contains("page-custom-rates") && root.querySelector(".section-season-passes")) {
    if (root.querySelector(".section-season-passes").id !== "season-passes")
      problems.push("pass terms anchor");
    const index = d.ids.indexOf("season-passes");
    if (index >= 0) d.ids.splice(index, 1);
  }
  same("ids", d.ids, s.ids);
  if (
    d.labels.some(
      (l) => !/^(Scrollable table( \d+)?|Memorial Park film)$/.test(l),
    )
  )
    problems.push("aria-labels");
  const st = sourceTables(nodes);
  const dt = domTables(root);
  if (dt.length) same("table cells", dt, st);
  return problems;
}

async function renderPage(key, load) {
  const view = render(<ContentPage page={pageByKey[key]} load={load} />);
  await waitFor(() =>
    expect(view.container.querySelector('[role="status"]')).toBeNull(),
  );
  return view;
}

describe("which pages are custom (AC-017a)", () => {
  it("has exactly the eight chosen pages", () => {
    expect(CUSTOM_KEYS.sort()).toEqual([
      "about",
      "contact",
      "events",
      "hours",
      "memorial-park",
      "rates",
      "rentals",
      "snow-school",
    ]);
  });
  it.each(pages.filter((p) => p.key !== "index").map((p) => [p.key]))(
    "%s",
    async (key) => {
      const { container } = await renderPage(key);
      const custom = CUSTOM_KEYS.includes(key);
      const article = container.querySelector("article.page-custom");
      expect(Boolean(article)).toBe(custom);
      if (custom)
        expect(article.classList.contains("page-custom-" + key)).toBe(true);
      if (key === "2627-rates") expect(container.querySelector(".pass-shop")).toBeTruthy();
      else if (key === "pre-book-equipment") expect(container.querySelector(".pickup")).toBeTruthy();
      else expect(Boolean(container.querySelector(".page-copy"))).toBe(!custom);
    },
  );
});

describe("sequence fidelity (AC-017b)", () => {
  it.each(CUSTOM_KEYS.map((k) => [k]))(
    "%s renders its source exactly, in order",
    async (key) => {
      const errors = vi.spyOn(console, "error");
      const { container } = await renderPage(key);
      const root = container.querySelector(".page-custom");
      expect(fidelityProblems(root, source(key))).toEqual([]);
      expect(errors).not.toHaveBeenCalled();
    },
  );
  it("keeps the Memorial Park film's attributes", async () => {
    const { container } = await renderPage("memorial-park");
    const video = container.querySelector(".page-custom video");
    const src = source("memorial-park").find((n) => n.tag === "video");
    expect(video.getAttribute("src")).toBe(src.src);
    expect(video.getAttribute("poster")).toBe(src.poster);
    expect(video.hasAttribute("controls")).toBe(true);
    expect(video.getAttribute("aria-label")).toBe("Memorial Park film");
  });

  describe("catches changes (negative checks; the DOM changes, the source does not)", () => {
    const problemsAfter = async (key, mutate) => {
      const { container } = await renderPage(key);
      const root = container.querySelector(".page-custom");
      expect(fidelityProblems(root, source(key))).toEqual([]);
      mutate(root);
      return fidelityProblems(root, source(key));
    };
    it("a removed price cell", async () => {
      const problems = await problemsAfter("rates", (root) => {
        const cell = [...root.querySelectorAll(".price-table td")].find(
          (td) => td.textContent.trim() === "$39",
        );
        cell.textContent = "";
      });
      expect(problems).toContain("text sequence");
      expect(problems).toContain("table cells");
    });
    it("two swapped prices", async () => {
      const problems = await problemsAfter("rates", (root) => {
        const cells = [
          ...root.querySelectorAll(".price-table tbody tr"),
        ][0].querySelectorAll("td");
        const a = cells[1].textContent;
        cells[1].textContent = cells[2].textContent;
        cells[2].textContent = a;
      });
      expect(problems).toContain("text sequence");
      expect(problems).toContain("table cells");
    });
    it("a dropped 'closed'", async () => {
      const problems = await problemsAfter("hours", (root) => {
        const cell = [...root.querySelectorAll(".schedule-table td")].find(
          (td) => td.textContent.trim() === "closed",
        );
        cell.textContent = "";
      });
      expect(problems).toContain("text sequence");
    });
    it("a moved image", async () => {
      const problems = await problemsAfter("rentals", (root) => {
        const img = root.querySelector("img");
        root.appendChild(img);
      });
      expect(problems.length).toBeGreaterThan(0);
    });
    it("added text", async () => {
      const problems = await problemsAfter("events", (root) => {
        root
          .querySelector(".month-card")
          .append(document.createTextNode("New event"));
      });
      expect(problems).toContain("text sequence");
    });
  });
});

describe("content comes from the JSON at runtime (AC-017c)", () => {
  const uniqueValue = (nodes) => {
    const texts = sourceLists(nodes).texts;
    const counts = texts.reduce(
      (m, t) => m.set(t, (m.get(t) || 0) + 1),
      new Map(),
    );
    // A value that occurs once and is not part of any model anchor.
    return texts.find(
      (t) =>
        counts.get(t) === 1 &&
        t.length >= 4 &&
        !/I AGREE|Names|Assistance|^\d+\.$/.test(t),
    );
  };
  const replaceText = (nodes, from, to) => {
    let done = false;
    const visit = (list) =>
      list.map((n) => {
        if (typeof n === "string") {
          if (!done && norm(n) === from) {
            done = true;
            return to;
          }
          return n;
        }
        return n && typeof n === "object"
          ? { ...n, children: visit(n.children || []) }
          : n;
      });
    return visit(nodes);
  };
  it.each(CUSTOM_KEYS.map((k) => [k]))(
    "%s shows a changed value",
    async (key) => {
      const original = source(key);
      const old = uniqueValue(original);
      expect(old).toBeTruthy();
      const changed = replaceText(original, old, "CHANGED-VALUE-" + key);
      const { container } = await renderPage(key, () =>
        Promise.resolve(changed),
      );
      const root = container.querySelector(".page-custom");
      expect(root).not.toBeNull();
      const texts = domLists(root).texts;
      expect(texts).toContain("CHANGED-VALUE-" + key);
      expect(texts).not.toContain(old);
    },
  );
  it.each(CUSTOM_KEYS.map((k) => [k]))(
    "%s shows appended content",
    async (key) => {
      const appended = [
        ...clone(source(key)),
        { tag: "div", kind: "paragraph", children: ["APPENDED-" + key] },
      ];
      const { container } = await renderPage(key, () =>
        Promise.resolve(appended),
      );
      const root = container.querySelector(".page-custom");
      expect(root).not.toBeNull();
      expect(domLists(root).texts).toContain("APPENDED-" + key);
    },
  );
  it("has no retyped content in src/pages", () => {
    const longTexts = new Set(
      CUSTOM_KEYS.flatMap((k) => sourceLists(source(k)).texts).filter(
        (t) => t.length >= 12,
      ),
    );
    for (const file of fs.readdirSync("src/pages")) {
      const text = fs.readFileSync(path.join("src/pages", file), "utf8");
      expect(text, file).not.toMatch(/\$\d/);
      expect(text, file).not.toMatch(/\d:\d\d/);
      for (const t of longTexts)
        expect(text.includes(t), `${file}: ${t}`).toBe(false);
    }
  });
});

describe("models and fallback (AC-017d)", () => {
  const remove = (nodes, predicate) => nodes.filter((n, i) => !predicate(n, i));
  const anchors = {
    rates: [
      (n, i) => i === 0,
      (n, i) => i === 1,
      (n, i) => i === 2,
      (n) => n.kind === "button" && JSON.stringify(n).includes("I AGREE"),
    ],
    hours: [(n, i) => i === 0, (n, i) => i === 1],
    rentals: [(n, i) => i === 0, (n) => n.id === "sizing-guide"],
    "snow-school": [
      (n) => n.kind === "button" && String(n.href).includes("hartsnowschool"),
      (n) => n.tag === "h2",
    ],
    events: [(n, i) => i === 0, (n) => n.tag === "columns"],
    contact: [(n, i) => i === 0],
    about: [(n, i) => i === 0, (n, i) => i === 1, (n, i) => i === 2],
    "memorial-park": [
      (n, i) => i === 0,
      (n) => n.tag === "video",
      (n) => n.kind === "button",
      (n) => n.tag === "columns",
    ],
  };
  // rentals: the steps columns block right after the sizing heading.
  const rentalsSteps = (nodes) => {
    const i = nodes.findIndex((n) => n.id === "sizing-guide");
    return nodes.filter((n, k) => k !== i + 1);
  };
  it.each(CUSTOM_KEYS.map((k) => [k]))(
    "%s returns null for malformed input, without throwing",
    (key) => {
      for (const input of [[], null, {}, "text", ["text"], [{ tag: "p" }]])
        expect(MODELS[key](input)).toBeNull();
    },
  );
  it.each(CUSTOM_KEYS.map((k) => [k]))(
    "%s returns null when an anchor is removed",
    (key) => {
      const nodes = source(key);
      expect(MODELS[key](nodes)).not.toBeNull();
      for (const predicate of anchors[key])
        expect(
          MODELS[key](remove(nodes, predicate)),
          predicate.toString(),
        ).toBeNull();
      if (key === "rentals")
        expect(MODELS[key](rentalsSteps(nodes))).toBeNull();
    },
  );
  const fallbackCases = CUSTOM_KEYS.flatMap((key) => [
    ...anchors[key].map((predicate, i) => [
      key,
      `anchor ${i + 1}`,
      (nodes) => remove(nodes, predicate),
    ]),
    ...(key === "rentals" ? [[key, "steps block", rentalsSteps]] : []),
  ]);
  it.each(fallbackCases)(
    "%s without %s falls back to the template with all its text",
    async (key, _, strip) => {
      const errors = vi.spyOn(console, "error");
      const nodes = strip(source(key));
      const { container } = await renderPage(key, () => Promise.resolve(nodes));
      expect(container.querySelector(".page-custom")).toBeNull();
      const rendered = domLists(
        container.querySelector(".page-copy"),
      ).texts.join(" ");
      for (const t of sourceLists(nodes).texts) expect(rendered).toContain(t);
      expect(errors).not.toHaveBeenCalled();
    },
  );
  const arrayCases = CUSTOM_KEYS.flatMap((key) => [
    [key, []],
    [key, ["text"]],
    [key, [{ tag: "p" }]],
  ]);
  it.each(arrayCases)(
    "%s with array input %j renders the template",
    async (key, input) => {
      const errors = vi.spyOn(console, "error");
      const { container } = await renderPage(key, () => Promise.resolve(input));
      const copy = container.querySelector(".page-copy");
      expect(copy).not.toBeNull();
      expect(container.querySelector(".page-custom")).toBeNull();
      for (const t of sourceLists(input).texts)
        expect(domLists(copy).texts).toContain(t);
      expect(errors).not.toHaveBeenCalled();
    },
  );
  it.each([[null], [{}], ["text"]])(
    "non-array input %j shows the load failure",
    async (input) => {
      const errors = vi.spyOn(console, "error");
      const view = render(
        <ContentPage
          page={pageByKey.rates}
          load={() => Promise.resolve(input)}
        />,
      );
      await waitFor(() =>
        expect(view.container.textContent).toContain(
          "Page content could not be loaded",
        ),
      );
      expect(view.container.querySelector("a").textContent).toBeTruthy();
      expect(
        [...view.container.querySelectorAll("a")].some(
          (a) => a.textContent === "Reload this page",
        ),
      ).toBe(true);
      expect(errors).not.toHaveBeenCalled();
    },
  );
});

describe("layout markers and counts (AC-017e)", () => {
  const count = (root, selector) => root.querySelectorAll(selector).length;
  const expected = {
    rates: {
      ".price-table .table-scroll table": 2,
      ".action-row": 1,
      ".checklist li": 8,
      ".cta-panel": 1,
    },
    hours: {
      ".intro-panel": 1,
      ".schedule-table tbody tr": 8,
      "tr.is-closed": 1,
      ".logo-strip img": 2,
    },
    rentals: {
      ".intro-panel": 1,
      ".action-row a": 2,
      ".gear-grid .info-card": 3,
      ".card-grid .info-card": 5,
      ".step-list .step": 3,
      ".step-example": 1,
      "#sizing-guide": 1,
      ".checklist li": 3,
      ".policy-panel": 1,
    },
    "snow-school": { ".cta-panel a": 3, ".section-programs a": 1 },
    events: { ".month-card": 4, ".event-row": 23, ".event-date": 21 },
    contact: { ".contact-card": 5, ".people-list": 2, ".cta-panel a": 2 },
    about: { ".intro-panel": 1, ".action-row a": 1 },
    "memorial-park": {
      ".media-feature video": 1,
      ".media-feature a": 1,
      ".story-column img": 1,
      ".contributor-list": 2,
    },
  };
  it.each(CUSTOM_KEYS.map((k) => [k]))("%s", async (key) => {
    const { container } = await renderPage(key);
    const root = container.querySelector(".page-custom");
    for (const [selector, n] of Object.entries(expected[key]))
      expect(count(root, selector), selector).toBe(n);
    for (const panel of root.querySelectorAll(".cta-panel"))
      expect(panel.classList.contains("on-night")).toBe(true);
    for (const el of root.querySelectorAll(".on-night"))
      expect(el.classList.contains("cta-panel")).toBe(true);
  });
  it("lists 7 board members, 2 committee names and 15 + 15 contributors", async () => {
    const contact = await renderPage("contact");
    expect(
      [...contact.container.querySelectorAll(".people-list")].map(
        (u) => u.children.length,
      ),
    ).toEqual([7, 2]);
    contact.unmount();
    const memorial = await renderPage("memorial-park");
    expect(
      [...memorial.container.querySelectorAll(".contributor-list")].map(
        (u) => u.children.length,
      ),
    ).toEqual([15, 15]);
  });
});

describe("content drift never loses or reorders content (PG-AP01)", () => {
  const mapNodes = (nodes, fn) =>
    nodes.map((n) =>
      n && typeof n === "object"
        ? fn({ ...n, children: mapNodes(n.children || [], fn) })
        : n,
    );
  const mutations = {
    "a second columns row": (nodes) =>
      // Only the archive's column layouts (columns > tbody), not real tables.
      mapNodes(nodes, (n) =>
        n.tag === "columns"
          ? {
              ...n,
              children: n.children.map((c) =>
                c && c.tag === "tbody"
                  ? {
                      ...c,
                      children: [
                        ...c.children,
                        {
                          tag: "tr",
                          children: [
                            {
                              tag: "column",
                              children: [
                                {
                                  tag: "div",
                                  kind: "paragraph",
                                  children: ["ROW2-TEXT"],
                                },
                              ],
                            },
                          ],
                        },
                      ],
                    }
                  : c,
              ),
            }
          : n,
      ),
    "an image-link line in every paragraph": (nodes) =>
      mapNodes(nodes, (n) =>
        n.tag === "div" && n.kind === "paragraph"
          ? {
              ...n,
              children: [
                ...n.children,
                { tag: "br" },
                {
                  tag: "a",
                  href: "https://example.test/drift",
                  children: [
                    { tag: "img", src: "/media/drift.png", alt: "drift" },
                  ],
                },
              ],
            }
          : n,
      ),
    "an id-only anchor at the end of every strong": (nodes) =>
      mapNodes(nodes, (n) =>
        n.tag === "strong"
          ? {
              ...n,
              children: [
                ...n.children,
                { tag: "br" },
                { tag: "span", id: "drift-strong" },
              ],
            }
          : n,
      ),
    "an id-only anchor at the start of every paragraph": (nodes) =>
      mapNodes(nodes, (n) =>
        n.tag === "div" && n.kind === "paragraph"
          ? {
              ...n,
              children: [
                { tag: "span", id: "drift-para" },
                { tag: "br" },
                ...n.children,
              ],
            }
          : n,
      ),
    "a heading in the middle of every paragraph": (nodes) =>
      mapNodes(nodes, (n) =>
        n.tag === "div" && n.kind === "paragraph" && n.children.length > 1
          ? {
              ...n,
              children: [
                n.children[0],
                { tag: "h3", children: ["MID-HEADING"] },
                ...n.children.slice(1),
              ],
            }
          : n,
      ),
    "an id on every paragraph wrapper": (nodes) => {
      let k = 0;
      return mapNodes(nodes, (n) =>
        n.tag === "div" && n.kind === "paragraph"
          ? { ...n, id: "drift-p-" + k++ }
          : n,
      );
    },
    "an id on every strong": (nodes) => {
      let k = 0;
      return mapNodes(nodes, (n) =>
        n.tag === "strong" ? { ...n, id: "drift-s-" + k++ } : n,
      );
    },
    "a leading node in every column": (nodes) =>
      mapNodes(nodes, (n) =>
        n.tag === "column"
          ? {
              ...n,
              children: [{ tag: "h3", children: ["LEAD-TEXT"] }, ...n.children],
            }
          : n,
      ),
  };
  const isSubsequence = (needle, hay) => {
    let i = 0;
    for (const t of hay) if (t === needle[i]) i += 1;
    return i === needle.length;
  };
  const cases = CUSTOM_KEYS.flatMap((key) =>
    Object.keys(mutations).map((m) => [key, m]),
  );
  it.each(cases)("%s with %s", async (key, mutation) => {
    const errors = vi.spyOn(console, "error");
    const nodes = mutations[mutation](source(key));
    const { container } = await renderPage(key, () => Promise.resolve(nodes));
    const custom = container.querySelector(".page-custom");
    if (custom) {
      // Still custom: it must show the mutated source exactly.
      expect(fidelityProblems(custom, nodes)).toEqual([]);
    } else {
      // Fallback: the template shows every source token, in order.
      const copy = container.querySelector(".page-copy");
      expect(copy).not.toBeNull();
      expect(
        isSubsequence(sourceLists(nodes).tokens, domLists(copy).tokens),
      ).toBe(true);
      expect(isSubsequence(sourceLists(nodes).ids, domLists(copy).ids)).toBe(
        true,
      );
    }
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("decorated labels keep their source class (N-AP4)", () => {
  it("merges an existing kind with event-date and contact-label", async () => {
    const withKind = (nodes) =>
      JSON.parse(
        JSON.stringify(nodes).replaceAll(
          '{"tag":"strong"',
          '{"tag":"strong","kind":"src-kind"',
        ),
      );
    const events = await renderPage("events", () =>
      Promise.resolve(withKind(source("events"))),
    );
    expect(
      events.container
        .querySelector(".event-date")
        .classList.contains("src-kind"),
    ).toBe(true);
    events.unmount();
    const contact = await renderPage("contact", () =>
      Promise.resolve(withKind(source("contact"))),
    );
    expect(
      contact.container
        .querySelector(".contact-label")
        .classList.contains("src-kind"),
    ).toBe(true);
  });
});

describe("the safety net compares ids and image alts (PG-AR01)", () => {
  const nodes = [
    { tag: "h2", id: "anchor", children: ["Heading"] },
    { tag: "img", src: "/media/a.png", alt: "A photo" },
  ];
  const same = { blocks: [node(nodes[0]), node(nodes[1])] };
  it("accepts a layout equal to its source", () => {
    expect(faithful(same, nodes)).toBe(true);
  });
  it("rejects a layout that differs only in an element id", () => {
    const lost = {
      blocks: [node({ ...nodes[0], id: undefined }), node(nodes[1])],
    };
    const extra = {
      blocks: [node(nodes[0]), node({ ...nodes[1], id: "copy" })],
    };
    expect(faithful(lost, nodes)).toBe(false);
    expect(faithful(extra, nodes)).toBe(false);
  });
  it("rejects a layout that differs only in an image alt", () => {
    const changed = {
      blocks: [node(nodes[0]), node({ ...nodes[1], alt: "Another photo" })],
    };
    expect(faithful(changed, nodes)).toBe(false);
  });
});

describe("every safety-net clause has a test (PG-AS01)", () => {
  const nodes = [
    { tag: "h2", id: "anchor", children: ["Heading"] },
    { tag: "a", href: "https://example.test/empty" },
    { tag: "a", href: "https://example.test/text", children: ["Link text"] },
    { tag: "img", src: "/media/a.png", alt: "A photo" },
    { tag: "video", src: "/media/film.mp4", poster: "/media/film.jpg" },
  ];
  const layout = (list) => ({ blocks: list.map((n) => node(n)) });
  const without = (i) => nodes.filter((_, k) => k !== i);
  const replace = (i, patch) =>
    nodes.map((n, k) => (k === i ? { ...n, ...patch } : n));
  it("accepts the identical layout", () => {
    expect(faithful(layout(nodes), nodes)).toBe(true);
  });
  it.each([
    ["changed text", replace(0, { children: ["Other heading"] })],
    ["a lost id", replace(0, { id: undefined })],
    ["an empty link omitted", without(1)],
    ["a different href", replace(2, { href: "https://example.test/other" })],
    ["an image omitted", without(3)],
    ["a different image src", replace(3, { src: "/media/b.png" })],
    ["a different image alt", replace(3, { alt: "Another photo" })],
    ["the video omitted", without(4)],
    ["a different video src", replace(4, { src: "/media/other.mp4" })],
  ])("rejects a layout that differs only by %s", (_, changed) => {
    expect(faithful(layout(changed), nodes)).toBe(false);
  });
});

describe("an id-only line keeps the page custom with the anchor rendered (N-AS1)", () => {
  const withAnchor = (nodes) => {
    let done = false;
    const visit = (list) =>
      list.map((n) => {
        if (!n || typeof n !== "object") return n;
        const m = { ...n, children: visit(n.children || []) };
        if (!done && m.tag === "div" && m.kind === "paragraph") {
          done = true;
          m.children = [
            { tag: "span", id: "only-anchor" },
            { tag: "br" },
            ...m.children,
          ];
        }
        return m;
      });
    return visit(nodes);
  };
  it.each([["rates"], ["rentals"], ["events"], ["contact"], ["memorial-park"]])(
    "%s",
    async (key) => {
      const nodes = withAnchor(source(key));
      const { container } = await renderPage(key, () => Promise.resolve(nodes));
      const custom = container.querySelector(".page-custom");
      expect(custom).not.toBeNull();
      expect(custom.querySelector("#only-anchor")).not.toBeNull();
      expect(fidelityProblems(custom, nodes)).toEqual([]);
    },
  );
});
