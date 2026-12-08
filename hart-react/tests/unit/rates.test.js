import { describe, expect, it } from "vitest";
import { getDayRates } from "../../src/rates";

const table = (rows) => [
  {
    tag: "table",
    children: [
      {
        tag: "tbody",
        children: rows.map((cells) => ({
          tag: "tr",
          children: cells.map((cell) => ({ tag: "td", children: [cell] })),
        })),
      },
    ],
  },
];
const header = ["Type", "Full Day", "Half Day/Night", "Seasons Pass"];

describe("getDayRates (AC-006b)", () => {
  it("reads the day-pass table from rates.json in allowlist order, with the season pass", () => {
    expect(getDayRates()).toEqual([
      { label: "Adult", full: "$39", half: "$37", season: "$399" },
      { label: "Student", full: "$36", half: "$34", season: "$369" },
      { label: "Youth", full: "$33", half: "$31", season: "$339" },
      { label: "Child", full: "$28", half: "$26", season: "$299" },
      { label: "Family", full: "$109", half: "$99", season: "$959" },
    ]);
  });

  it("leaves the season out when the table has no season column", () => {
    expect(
      getDayRates(table([["Type", "Full Day", "Half Day/Night"], ["Adult", "$39", "$37"]])),
    ).toEqual([{ label: "Adult", full: "$39", half: "$37" }]);
  });

  it("excludes rows outside the allowlist (Infant, Senior)", () => {
    const labels = getDayRates().map((rate) => rate.label);
    expect(labels).not.toContain("Infant Pass");
    expect(labels).not.toContain("Senior");
  });

  it("returns [] for no content", () => {
    expect(getDayRates([])).toEqual([]);
    expect(getDayRates(undefined)).toEqual(getDayRates());
    expect(getDayRates(null)).toEqual([]);
  });

  it("returns [] when the table has no Full Day header", () => {
    expect(
      getDayRates(table([["Type", "Day", "Night"], ["Adult", "$39", "$37"]])),
    ).toEqual([]);
  });

  it("returns [] when there is no Adult row", () => {
    expect(
      getDayRates(table([header, ["Child (6 to 12 years)", "$28", "$26", "$299"]])),
    ).toEqual([]);
  });

  it("skips a row whose price cell is not $<digits>", () => {
    expect(
      getDayRates(
        table([
          header,
          ["Adult", "$39", "$37", "$399"],
          ["Youth (13 to 18 years)", "call us", "$31", "$339"],
          ["Child (6 to 12 years)", "$28", "$26", "$299"],
        ]),
      ),
    ).toEqual([
      { label: "Adult", full: "$39", half: "$37", season: "$399" },
      { label: "Child", full: "$28", half: "$26", season: "$299" },
    ]);
  });
});
