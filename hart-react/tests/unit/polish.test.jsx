// Checks for the site-wide polish pass (D-052): current-page navigation, the
// footer bar, the not-found page, the About lead and white logos on night.
import { describe, expect, it } from "vitest";
import { render, waitFor, within } from "./render";
import App from "../../src/App";
import { Header, Footer } from "../../src/components/Shell";
import { ArchivePage, ContentPage } from "../../src/components/ContentPage";
import { club } from "../../src/components/Club";
import { pageByKey } from "../../src/site";
import sponsors from "../../src/content/sponsors.json";

const loaded = (container) =>
  waitFor(() =>
    expect(container.querySelector('[role="status"]')).toBeNull(),
  );

describe("current page in the navigation", () => {
  const current = (container) =>
    [...container.querySelectorAll('[aria-current="page"]')].map((a) => a.textContent);
  it("marks a word in the bar with aria-current", () => {
    const { container } = render(<Header />, { route: "/hours" });
    expect(current(container)).toEqual(["Hours"]);
  });
  it("marks the direct link to Events", () => {
    const { container } = render(<Header />, { route: "/events" });
    expect(current(container)).toEqual(["Events"]);
  });
  it("leaves The club unmarked on a visit page", () => {
    const { container } = render(<Header />, { route: "/rates" });
    expect(current(container)).toEqual(["Tickets and passes"]);
    expect(container.querySelector('.hh-nav a[href="/about"][aria-current="page"]')).toBeNull();
  });
  it("marks nothing on the home page", () => {
    const { container } = render(<Header />, { route: "/" });
    expect(container.querySelector('[aria-current="page"]')).toBeNull();
  });
});

describe("footer bar", () => {
  it("shows the club name with the current year", () => {
    const { container } = render(<Footer />);
    const bar = container.querySelector(".site-footer__legal");
    expect(bar.textContent).toContain(
      `© ${new Date().getFullYear()} Hart Highlands Winter Club`,
    );
    expect(
      [...container.querySelectorAll("a")].map((a) => a.getAttribute("href")),
    ).toContain("/snow-school");
  });
});

describe("not-found page", () => {
  it("offers the home page, the directory and the main pages", () => {
    const { container } = render(<App />, { route: "/no-such-page" });
    const main = container.querySelector("main");
    const hrefs = [...main.querySelectorAll("a")].map((a) =>
      a.getAttribute("href"),
    );
    // The breadcrumb's Home, the two ways on, then the visitor pages.
    expect(hrefs).toEqual([
      "/",
      "/",
      "/all-pages",
      "/rates",
      "/hours",
      "/snow-school",
      "/rentals",
      "/pre-book-equipment",
      "/reciprocals",
      "/contact",
      "/plan",
    ]);
  });
});

describe("home page links", () => {
  it("links the day tickets to the full rates", () => {
    const { container } = render(<App />, { route: "/" });
    const link = within(container.querySelector(".hh-today")).getByRole(
      "link",
      { name: /Day ticket/ },
    );
    expect(link.getAttribute("href")).toBe("/rates");
  });
});

describe("About the club lead", () => {
  it("opens with the club's name and facts, outside the archived content", async () => {
    const { container } = render(<ContentPage page={pageByKey.about} />);
    await loaded(container);
    const lead = container.querySelector(".about-lead");
    expect(lead.querySelector("h2").textContent).toBe(club.name);
    expect(
      [...lead.querySelectorAll(".about-facts li")].map((li) => li.textContent),
    ).toEqual(["22+ acres of terrain", "15 minutes from downtown", "Community run"]);
    expect(
      within(lead).getByRole("link", { name: "Contact the club" }).getAttribute(
        "href",
      ),
    ).toBe("/contact");
    const payment = container.querySelector(".club-visit");
    expect(payment.textContent).toContain("cash, cheque, credit or debit");
    expect(payment.querySelectorAll(".map-links a")).toHaveLength(2);
    expect(lead.compareDocumentPosition(payment)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(container.querySelector("details, summary")).toBeNull();
    expect(container.textContent).not.toContain("About Us");
  });
  it("repeats nothing from the home page (D-053)", async () => {
    const home = render(<App />, { route: "/" });
    const club_ = home.container.querySelector(".hh-club");
    for (const fact of club.facts)
      expect(club_.textContent).not.toContain(fact);
    home.unmount();
    const { container } = render(<ContentPage page={pageByKey.about} />);
    await loaded(container);
    const lead = container.querySelector(".about-lead");
    expect(lead.textContent).not.toContain(club.body);
    expect(lead.textContent).not.toContain(club.title);
    expect(lead.querySelector("img")).toBeNull();
  });
  it("is not added to other pages", async () => {
    const { container } = render(<ContentPage page={pageByKey.hours} />);
    await loaded(container);
    expect(container.querySelector(".about-lead")).toBeNull();
  });
});

describe("white logos in page content", () => {
  it("puts the logos flagged in sponsors.json on a night ground", async () => {
    const light = sponsors.filter((s) => s.darkBackground).map((s) => s.src);
    expect(light.length).toBeGreaterThan(0);
    const { container } = render(<ArchivePage page={pageByKey.hours} />);
    await loaded(container);
    const imgs = [...container.querySelectorAll(".logo-strip img")];
    expect(imgs.some((img) => light.includes(img.getAttribute("src")))).toBe(
      true,
    );
    for (const img of imgs)
      expect(img.classList.contains("light-logo")).toBe(
        light.includes(img.getAttribute("src")),
      );
  });
});

describe("valid, uniquely named structures", () => {
  it("gives each table region on a page its own name", async () => {
    const { container } = render(<ContentPage page={pageByKey.rates} />);
    await loaded(container);
    const names = [...container.querySelectorAll('[role="region"]')].map((r) =>
      r.getAttribute("aria-label"),
    );
    expect(names).toEqual(["Scrollable table", "Scrollable table 2"]);
  });
  it("renders a list that holds no list items as a div, keeping its id", async () => {
    const { container } = render(<ContentPage page={pageByKey.news} />);
    await loaded(container);
    for (const list of container.querySelectorAll("ul, ol"))
      for (const child of list.children) expect(child.tagName).toBe("LI");
    const sidebar = container.querySelector('[id$="sidebar-list"]');
    expect(sidebar.tagName).toBe("DIV");
    expect(sidebar.textContent).toContain("Archives");
  });
});
