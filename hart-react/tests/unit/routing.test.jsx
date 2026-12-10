import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "./render";
import App from "../../src/App";
import { ContentPage } from "../../src/components/ContentPage";
import { keyFromPath, pageByKey, pathFor, routeFor } from "../../src/site";

const h1 = () => screen.getByRole("heading", { level: 1 }).textContent;

describe("clean paths", () => {
  it("gives every page a path without .html", () => {
    expect(pathFor("index")).toBe("/");
    expect(pathFor("rates")).toBe("/rates");
    expect(pathFor("news/welcome-jess")).toBe("/news/welcome-jess");
  });
  it.each([
    ["/", "index"],
    ["/rates", "rates"],
    ["/rates.html", "rates"],
    ["/rates/", "rates"],
    ["/index.html", "index"],
    ["/news/welcome-jess", "news/welcome-jess"],
    ["/news/welcome-jess.html", "news/welcome-jess"],
    ["/news/welcome-jess/index.html", "news/welcome-jess"],
  ])("reads %s as the %s page", (path, key) => {
    expect(keyFromPath(path)).toBe(key);
  });
  it.each([
    ["/2627-rates.html", "/2627-rates"],
    ["/rentals.html#sizing-guide", "/rentals#sizing-guide"],
    ["/news/welcome-jess.html#comments", "/news/welcome-jess#comments"],
    ["/all-pages.html?group=Sponsors", "/all-pages?group=Sponsors"],
    ["/", "/"],
  ])("routes the content link %s to %s", (href, to) => {
    expect(routeFor(href)).toBe(to);
  });
  it.each([
    "/media/feed.xml",
    "/media/2024-25_sponsorship.pdf",
    "/brand/tree.svg",
    "/no-such-page.html",
    "//example.com/rates.html",
    "https://www.hartskihill.com/rates.html",
    "mailto:info@example.test",
    "#plan",
    undefined,
  ])("leaves %s as a normal link", (href) => {
    expect(routeFor(href)).toBeNull();
  });
});

describe("old addresses redirect to clean paths", () => {
  it.each([
    ["/rates.html", "/rates", "Tickets & passes"],
    ["/hours/", "/hours", "Hill hours"],
    ["/news/welcome-jess/index.html", "/news/welcome-jess", "Welcome Jess"],
    ["/index.html", "/", "Ride the Hart"],
  ])("%s becomes %s", async (from, to, title) => {
    render(<App />, { route: from });
    await waitFor(() => expect(location.pathname).toBe(to));
    expect(h1()).toBe(title);
  });
  it("keeps the query and the anchor", async () => {
    render(<App />, { route: "/all-pages.html?group=Sponsors#search" });
    await waitFor(() => expect(location.pathname).toBe("/all-pages"));
    expect(location.search).toBe("?group=Sponsors");
    expect(location.hash).toBe("#search");
  });
  it("replaces the old address instead of adding a history entry", async () => {
    const before = history.length;
    render(<App />, { route: "/rates.html" });
    await waitFor(() => expect(location.pathname).toBe("/rates"));
    expect(history.length).toBe(before);
  });
});

describe("links navigate inside the app", () => {
  it("opens a header link without leaving the app", async () => {
    render(<App />, { route: "/" });
    const main = document.getElementById("main");
    fireEvent.click(screen.getAllByRole("link", { name: "Hill hours" })[0]);
    await waitFor(() => expect(h1()).toBe("Hill hours"));
    expect(location.pathname).toBe("/hours");
    expect(document.title).toBe("Hill hours · Hart Ski Hill");
    // The same document: <main> was kept and now has focus.
    expect(document.getElementById("main")).toBe(main);
    expect(document.activeElement).toBe(main);
  });
  it("opens a link inside page content in the app", async () => {
    render(<App />, { route: "/rates" });
    const link = await waitFor(() => {
      const a = document.querySelector('main article a[href="/2627-rates"]');
      expect(a).not.toBeNull();
      return a;
    });
    fireEvent.click(link);
    await waitFor(() => expect(location.pathname).toBe("/2627-rates"));
    await waitFor(() => expect(h1()).toBe("26/27 Rates"));
  });
  it("keeps files and other sites as normal links", async () => {
    render(<ContentPage page={pageByKey.news} />);
    await waitFor(() =>
      expect(document.querySelector('a[href="/media/feed.xml"]')).not.toBeNull(),
    );
  });
  it("opens the directory filtered by the link's category", async () => {
    render(<App />, { route: "/2425-sponsors" });
    const crumb = await screen.findByRole("link", { name: "Sponsors" });
    fireEvent.click(crumb);
    await waitFor(() => expect(location.pathname).toBe("/all-pages"));
    expect(location.search).toBe("?group=Sponsors");
    expect(screen.getByRole("button", { name: "Sponsors" }).getAttribute("aria-pressed")).toBe("true");
  });
  it("follows a link in The club's panel inside the app", async () => {
    // From an inner page: the home page wears its own header (D-063).
    render(<App />, { route: "/hours" });
    const panel = document.querySelector("header.nav .nav__menu");
    fireEvent.click(within(panel).getByRole("link", { name: "Events" }));
    await waitFor(() => expect(location.pathname).toBe("/events"));
    expect(document.querySelector('header.nav [aria-current="page"]').textContent).toBe("The club");
  });
});

describe("page descriptions (D-061)", () => {
  it("sets the meta description from the page's summary, and restores the site's", async () => {
    const { descriptionFor } = await import("../../src/App");
    const meta = document.createElement("meta");
    meta.name = "description";
    meta.content = "The site's own description.";
    document.head.appendChild(meta);
    const { unmount } = render(<App />, { route: "/hours" });
    await waitFor(() => expect(meta.content).toBe(descriptionFor("hours")));
    expect(meta.content).toMatch(/^Opening times/);
    unmount();
    render(<App />, { route: "/2425-sponsors" });
    await waitFor(() => expect(meta.content).toBe("The site's own description."));
    meta.remove();
  });
});
