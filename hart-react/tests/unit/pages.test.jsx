import { describe, expect, it, vi, afterEach } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "./render";
import fs from "node:fs";
import path from "node:path";
import App, { titleFor } from "../../src/App";
import { ContentPage, Directory } from "../../src/components/ContentPage";
import { listed, pages, pageByKey, sectionFor } from "../../src/site";

const contentPages = pages.filter((page) => page.key !== "index");
const sourceOf = (key) =>
  JSON.parse(
    fs.readFileSync(
      path.join("src/content/pages", key.replaceAll("/", "--") + ".json"),
      "utf8",
    ),
  );
function jsonAlts(nodes, out = []) {
  for (const node of nodes) {
    if (!node || typeof node === "string") continue;
    if (node.tag === "img") out.push(node.alt);
    jsonAlts(node.children || [], out);
  }
  return out;
}
async function renderPage(key) {
  const view = render(<ContentPage page={pageByKey[key]} />);
  await waitFor(() =>
    expect(view.container.querySelector('[role="status"]')).toBeNull(),
  );
  return view;
}
const h1Text = (root) =>
  root.querySelector("h1").textContent.replace(/\.$/, "").trim();

afterEach(() => vi.restoreAllMocks());

describe("every archived page (AC-007a, AC-011b, AC-011c, AC-004d)", () => {
  it("covers 43 content pages", () => {
    expect(contentPages).toHaveLength(43);
  });
  it.each(contentPages.map((page) => [page.key]))("%s renders", async (key) => {
    const errors = vi.spyOn(console, "error");
    const { container } = await renderPage(key);
    expect(container.textContent).not.toMatch(/could not be loaded/);
    expect(h1Text(container)).toBe(pageByKey[key].title);
    expect(errors).not.toHaveBeenCalled();

    for (const img of container.querySelectorAll("img"))
      expect(img.hasAttribute("alt")).toBe(true);
    const rendered = [...container.querySelectorAll("article img")].filter(
      (img) => !img.closest(".hill-photo"),
    );
    // A page of several posts lists them (D-061): its pictures are on each
    // post's own page, so only what is not a post is drawn here.
    const source = sourceOf(key);
    const posts = source.filter((n) => n?.tag === "article" && n.kind === "post");
    const drawn = posts.length > 1 ? source.filter((n) => !posts.includes(n)) : source;
    expect(container.querySelector("details, summary, main [aria-expanded]")).toBeNull();
    if (key === "hours") {
      expect(container.querySelector(".conditions")).toBeTruthy();
      expect(container.querySelector(".schedule-table, .logo-strip")).toBeNull();
    } else if (key === "2627-rates") {
      expect(rendered).toHaveLength(0);
      expect(container.querySelectorAll(".pass-shop li")).toHaveLength(5);
    } else if (key === "pre-book-equipment") {
      expect(rendered.map(img => img.getAttribute("src"))).toEqual(["/media/adultskibundle-1_1.jpg", "/media/adultboardbundle_1.png"]);
    } else {
      expect(rendered.map((img) => img.getAttribute("alt"))).toEqual(jsonAlts(drawn));
    }
    // Only controls can include a symbol.
    expect(container.querySelector("svg:not(:is(a, button) > .control-icon[aria-hidden='true'])")).toBeNull();
    expect(container.querySelector(".page-head")).not.toBeNull();
    expect(container.querySelector(".on-blue")).toBeNull();
  });
});

describe("news index (D-061)", () => {
  it.each(["news", "news/archives/11-2017", "news/category/all"])(
    "%s lists its posts, each linking to a page of its own",
    async (key) => {
      const { container } = await renderPage(key);
      const items = [...container.querySelectorAll(".news-list li")];
      const posts = sourceOf(key).filter(
        (n) => n?.tag === "article" && n.kind === "post",
      );
      expect(items).toHaveLength(posts.length);
      for (const item of items) {
        const href = item.querySelector("h2 a").getAttribute("href");
        expect(href).toMatch(/^\/news\/[a-z0-9-]+$/);
        expect(pageByKey[href.slice(1)]).toBeTruthy();
        expect(item.querySelector(".news-list__date").textContent).toMatch(
          /^\d{1,2}\/\d{1,2}\/\d{4}$/,
        );
      }
    },
  );
  it("prints a single post in full", async () => {
    const { container } = await renderPage("news/welcome-jess");
    expect(container.querySelector(".news-list")).toBeNull();
    expect(container.querySelector("article.post")).not.toBeNull();
  });
});

describe("archive markup handling (D-035)", () => {
  it("orphan table parts carry no attributes, so rendering them as divs loses nothing", () => {
    const parts = ["thead", "tbody", "tr", "td", "th"];
    // column, columns and br are also rendered without attributes (N-AR1).
    const layoutParts = ["column", "columns", "br"];
    const orphans = [];
    const walk = (nodes, inTable) => {
      for (const node of nodes) {
        if (!node || typeof node === "string") continue;
        const here = inTable || node.tag === "table";
        if (
          (parts.includes(node.tag) && !here) ||
          layoutParts.includes(node.tag)
        )
          orphans.push(node);
        walk(node.children || [], here);
      }
    };
    for (const page of contentPages) walk(sourceOf(page.key), false);
    expect(orphans.length).toBeGreaterThan(0);
    for (const node of orphans)
      expect(
        Object.keys(node).filter((k) => k !== "tag" && k !== "children"),
      ).toEqual([]);
  });
});

describe("content loading (AC-007c, AC-014h)", () => {
  it("shows an error with a reload link when loading fails", async () => {
    render(
      <ContentPage
        page={pageByKey.rates}
        load={() => Promise.reject(new Error("offline"))}
      />,
    );
    expect(
      await screen.findByText(/Page content could not be loaded/),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Reload this page" })).toBeTruthy();
  });
  it("scrolls to the hash target after the content loads", async () => {
    history.replaceState(
      null,
      "",
      "/news/archives/08-2018#403513660840306269-sidebar-list",
    );
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    await renderPage("news/archives/08-2018");
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    const target = document.getElementById("403513660840306269-sidebar-list");
    expect(target).not.toBeNull();
    expect(scroll.mock.contexts[0]).toBe(target);
  });
});

describe("interior template features (AC-014f, AC-014i, AC-014j, AC-014l)", () => {
  it("names the page's section in the breadcrumb", async () => {
    await renderPage("rates");
    const crumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    const hrefs = [...crumb.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toEqual(["/"]);
    expect(crumb.textContent).toContain("Plan your visit");
  });
  it("links the breadcrumb of a page outside the sections to its group", async () => {
    await renderPage("2425-sponsors");
    const crumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    const hrefs = [...crumb.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toEqual(["/", "/all-pages?group=Sponsors"]);
  });
  it("opens an archived page with its date, under the Archive group", async () => {
    const { container } = await renderPage("canfor-rates");
    const note = container.querySelector(".archive-note");
    expect(note.textContent).toMatch(/2022\/23 season/);
    expect(note.querySelector("a").getAttribute("href")).toBe("/rates");
    const crumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(crumb.textContent).toContain("Archive");
  });
  it("wraps tables in a focusable scroll region", async () => {
    const { container } = await renderPage("rates");
    const tables = container.querySelectorAll("table");
    expect(tables.length).toBeGreaterThan(0);
    for (const table of tables) {
      const region = table.parentElement;
      expect(region.classList.contains("table-scroll")).toBe(true);
      expect(region.getAttribute("tabindex")).toBe("0");
      expect(region.getAttribute("role")).toBe("region");
      expect(region.getAttribute("aria-label")).toBeTruthy();
    }
  });
  it("keeps the Memorial Park video controls", async () => {
    const { container } = await renderPage("memorial-park");
    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video.hasAttribute("controls")).toBe(true);
  });
  it.each(["rates", "about", "news/welcome-jess"])(
    "%s identifies the section without a second menu",
    async (key) => {
      const {container} = await renderPage(key);
      expect(container.querySelector(".crumb").textContent).toContain(sectionFor(key).title);
      expect(container.querySelector(".section-nav, .page-aside")).toBeNull();
    },
  );
  it("shows today's hours or a fallback and links to the lift schedule under the title", async () => {
    const { container } = await renderPage("hours");
    expect(container.querySelector(".hours-today .report-line").textContent).toBe("Check hours");
    expect(container.querySelector(".visit-links a").getAttribute("href")).toBe("#schedule");
    expect(container.querySelector(".conditions h2").textContent).toBe("Lift schedule");
  });
});

describe("directory (AC-009, AC-014d, AC-014e, AC-004d)", () => {
  const count = () => screen.getByRole("status").textContent;
  it("filters by search text", () => {
    render(<Directory />);
    expect(count()).toBe(listed.length + " pages");
    fireEvent.change(screen.getByLabelText("Search site pages"), {
      target: { value: "rental" },
    });
    const n = Number(count().split(" ")[0]);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(listed.length);
    const titles = [...document.querySelectorAll(".directory-links a")].map(
      (a) => a.textContent,
    );
    expect(titles).toHaveLength(n);
    for (const title of titles) {
      const page = JSON.parse(fs.readFileSync("src/content/catalog.json")).find((p) => p.title === title);
      expect((page.title + " " + page.search).toLowerCase()).toContain(
        "rental",
      );
    }
    expect(location.search).toBe("?q=rental");
  });
  it("filters by category", () => {
    render(<Directory />);
    fireEvent.click(screen.getByRole("button", { name: "Sponsors" }));
    expect(count()).toBe("8 pages");
    const titles = [...document.querySelectorAll(".directory-links a")].map(
      (a) => a.textContent,
    );
    expect(titles.sort()).toEqual(
      pages
        .filter((p) => p.group === "Sponsors")
        .map((p) => p.title)
        .sort(),
    );
    expect(location.search).toBe("?group=Sponsors");
  });
  it("offers Clear filters when nothing matches", () => {
    render(<Directory />);
    fireEvent.change(screen.getByLabelText("Search site pages"), {
      target: { value: "zzzqqq" },
    });
    expect(count()).toBe("0 pages");
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(count()).toBe(listed.length + " pages");
    expect(location.search).toBe("");
  });
  it("writes filters back with replaceState, not pushState", () => {
    const replace = vi.spyOn(history, "replaceState");
    const push = vi.spyOn(history, "pushState");
    const before = history.length;
    render(<Directory />);
    fireEvent.change(screen.getByLabelText("Search site pages"), {
      target: { value: "hours" },
    });
    fireEvent.click(screen.getByRole("button", { name: "The hill" }));
    expect(replace).toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(history.length).toBe(before);
    expect(location.search).toBe("?q=hours&group=The+hill");
  });
  it("falls back to All pages for an unknown group", () => {
    history.replaceState(null, "", "/all-pages?group=Nonsense");
    render(<Directory />);
    expect(
      screen
        .getByRole("button", { name: "All pages" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(screen.getByRole("status").textContent).toBe(
      listed.length + " pages",
    );
  });
  it("leaves out empty and repeated pages, and files old ones under Archive", () => {
    render(<Directory />);
    const titles = [...document.querySelectorAll(".directory-links a")].map(
      (a) => a.textContent,
    );
    for (const gone of ["Home", "Photos", "NBC Freestyle", "All news categories"])
      expect(titles).not.toContain(gone);
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    const archive = [...document.querySelectorAll(".directory-links a")].map(
      (a) => a.textContent,
    );
    expect(archive.sort()).toEqual(
      ["Auction", "Events calendar", "COVID-19 Safety Plan", "Canfor Rates", "Northwood Rates"].sort(),
    );
  });
  it("reads q and group from the URL", () => {
    history.replaceState(
      null,
      "",
      "/all-pages?q=2017&group=News%20archive",
    );
    render(<Directory />);
    expect(screen.getByLabelText("Search site pages").value).toBe("2017");
    expect(
      screen
        .getByRole("button", { name: "News archive" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });
  it("autofocuses search for #search", () => {
    history.replaceState(null, "", "/all-pages#search");
    render(<Directory />);
    expect(document.activeElement).toBe(
      screen.getByLabelText("Search site pages"),
    );
  });
  it("uses the shared page head, with no drawn artwork", () => {
    const { container } = render(<Directory />);
    const head = container.querySelector(".page-head");
    expect(head.querySelector("h1").textContent).toBe("All pages");
    expect(container.querySelector("svg:not(:is(a, button) > .control-icon[aria-hidden='true'])")).toBeNull();
  });
});

describe("routes and titles (AC-011a, AC-014g, AC-004d)", () => {
  it("titles every kind of route", () => {
    expect(titleFor("rates")).toBe("Tickets & passes · Hart Ski Hill");
    expect(titleFor("index")).toBe("Hart Ski Hill: community ski hill in Prince George");
    expect(titleFor("all-pages")).toBe("All pages · Hart Ski Hill");
    expect(titleFor("no-such-page")).toBe("Page not found · Hart Ski Hill");
  });
  it("sets document.title and keeps the skip link", async () => {
    const { container } = render(<App />, { route: "/rates" });
    await waitFor(() =>
      expect(document.title).toBe("Tickets & passes · Hart Ski Hill"),
    );
    expect(container.querySelector("a.skip-link").getAttribute("href")).toBe(
      "#main",
    );
    expect(container.querySelector("main#main")).not.toBeNull();
    await waitFor(() =>
      expect(container.querySelector('[role="status"]')).toBeNull(),
    );
  });
  it("renders the not-found route", () => {
    const { container } = render(<App />, { route: "/no-such-page" });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Page not found",
    );
    expect(
      screen
        .getByRole("link", { name: "Browse all pages" })
        .getAttribute("href"),
    ).toBe("/all-pages");
    expect(container.querySelector(".page-head")).not.toBeNull();
    expect(container.querySelector("main svg:not(:is(a, button) > .control-icon[aria-hidden='true'])")).toBeNull();
  });
});
