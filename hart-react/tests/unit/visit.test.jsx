import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "./render";
import TicketEstimate, { EarlyBirdRates } from "../../src/components/TicketEstimate";
import { searchPages } from "../../src/site";
import rates from "../../src/content/pages/rates.json";

describe("visitor vocabulary", () => {
  it.each([
    ["opening times", "hours"],
    ["lift prices", "rates"],
    ["directions", "contact"],
    ["book rental", "pre-book-equipment"],
    ["ski lessons", "snow-school"],
  ])("puts the right page first for %s", (query, key) => {
    expect(searchPages(query)[0].key).toBe(key);
  });
});

describe("day tickets", () => {
  it("keeps prices visible through the last day in Prince George", () => {
    const headers = ["Type", "Full Day", "Half Day/Night", "Seasons Pass",
      "Early Bird Season Pass (Rate ends August 31, 2026)"];
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-09-01T05:00:00Z"));
      const before = render(<EarlyBirdRates headers={headers} />);
      expect(before.container.querySelector(".expired-prices")).toBeNull();
      before.unmount();
      vi.setSystemTime(new Date("2026-09-01T10:00:00Z"));
      const after = render(<EarlyBirdRates headers={headers} />);
      expect(after.container.querySelector(".expired-prices").textContent).toContain("August 31, 2026");
      expect(after.queryByRole("checkbox")).toBeNull();
      after.rerender(<EarlyBirdRates headers={[...headers.slice(0, 4), "Other rate"]} />);
      expect(after.container.querySelector(".expired-prices")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("uses the supplied rates, counts family tickets explicitly and stops at zero", () => {
    const updated = JSON.parse(JSON.stringify(rates).replace('"$39"', '"$42"'));
    const view = render(<TicketEstimate blocks={updated} />);
    const click = (label) => fireEvent.click(view.getByLabelText(label));
    const total = () => view.container.querySelector("output").textContent;
    expect(view.getByLabelText("Remove one Adult ticket").disabled).toBe(true);
    click("Add one Adult ticket");
    click("Add one Adult ticket");
    expect(total()).toBe("Estimated total $84");
    click("Remove one Adult ticket");
    click("Add one Family ticket");
    expect(total()).toBe("Estimated total $151");
    view.rerender(<TicketEstimate blocks={[]} />);
    expect(view.container.querySelector("#trip")).toBeNull();
  });
});
