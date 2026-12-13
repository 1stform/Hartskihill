// @vitest-environment node
import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { hillServer } from "../../scripts/hill-server.mjs";
import { familyComparison, comparePass } from "../../src/planning";
import { getRateTable, withPrices } from "../../src/rates";
import { checkBulletin } from "../../src/bulletin.mjs";

const { rows } = getRateTable();
describe("pass break-even", () => {
  it.each([
    ["Adult", "full", 11],
    ["Adult", "half", 11],
    ["Youth", "full", 11],
    ["Family", "full", 9],
    ["Family", "half", 10],
    ["Senior", "half", null],
    ["Infant Pass", "full", null],
  ])("%s %s", (label, period, breakEven) => {
    const row = rows.find((row) => row.label === label);
    expect(comparePass(row, period, 1).breakEven).toBe(breakEven);
    if (breakEven) {
      expect(comparePass(row, period, breakEven - 1).difference).toBeLessThan(0);
      expect(comparePass(row, period, breakEven).difference).toBeGreaterThanOrEqual(0);
    }
  });
  it("recalculates when staff publish a new rate", () => {
    const adult = getRateTable(withPrices(undefined, { Adult: { full: 40, season: 400 } }))
      .rows[0];
    expect(comparePass(adult, "full", 10)).toEqual({
      dayTotal: 400,
      pass: 400,
      difference: 0,
      breakEven: 10,
    });
  });
  it("keeps the rest of a trip intact when replacing individual tickets", () => {
    const party = {
      Adult: 2,
      "Child (6 to 12 years)": 2,
      "Conveyor Adult": 1,
      rental: 2,
      lesson: 1,
    };
    expect(familyComparison(rows, "half", party)).toEqual({
      size: 4,
      saving: 27,
      replacement: { Family: 1, "Conveyor Adult": 1, rental: 2, lesson: 1 },
    });
    expect(party.Adult).toBe(2);
  });
  it("compares only eligible full-hill tickets and leaves cheaper individual tickets alone", () => {
    expect(familyComparison(rows, "full", { Adult: 1, "Conveyor Adult": 1 })).toBeNull();
    expect(familyComparison(rows, "full", { Adult: 3, Family: 1 })).toBeNull();
    expect(familyComparison(rows, "full", { Adult: 2 }).saving).toBe(-31);
  });
});
const feed = () => JSON.parse(readFileSync("public/hill.json", "utf8"));
const hours = {
  from: "2026-12-25",
  to: "2026-12-25",
  days: "Daily",
  closed: false,
  open: "09:00",
  close: "17:00",
};
describe("remote staff updates", () => {
  it.each(["08:59", "17:00", "25:00"])("rejects half-day start %s", (half) => {
    expect(checkBulletin({ ...feed(), hours: [{ ...hours, half }] })).toMatch(/Half-day/);
  });
  it("validates staff-supplied package estimates and text", () => {
    const data = feed();
    data.extras.ski = -1;
    expect(checkBulletin(data)).toMatch(/package/);
    data.extras.ski = 25.5;
    data.extras.instructors = 43;
    expect(checkBulletin(data)).toMatch(/visitor/);
  });
  it("retains updates across restart and restricts action counts to the configured visitor site", async () => {
    const key = randomBytes(32).toString("hex");
    const file = join(mkdtempSync(join(tmpdir(), "hart-persistent-")), "hill.json");
    const visitorOrigin = "https://example.org";
    const start = async () => {
      const server = hillServer({ key, file, visitorOrigin });
      await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
      return { server, url: "http://127.0.0.1:" + server.address().port };
    };
    const first = await start();
    const headers = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
    const draft = feed();
    draft.extras.board = 46;
    draft.hours = [{ ...hours, half: "13:00" }];
    try {
      const save = await fetch(first.url + "/api/bulletin", {
        method: "PUT",
        headers,
        body: JSON.stringify(draft),
      });
      expect(save.status).toBe(200);
      const ping = (origin, name) =>
        fetch(first.url + "/count/" + name, { method: "POST", headers: { origin } });
      expect((await ping(visitorOrigin, "rates")).status).toBe(204);
      expect((await ping(visitorOrigin, "unknown")).status).toBe(400);
      expect((await ping("https://other.example", "rates")).status).toBe(403);
      const result = await (await fetch(first.url + "/api/bulletin", { headers })).json();
      expect(result.metrics.counts.rates).toBe(1);
    } finally {
      await new Promise((done) => first.server.close(done));
    }
    const second = await start();
    try {
      const live = await (await fetch(second.url + "/hill.json")).json();
      expect(live.extras.board).toBe(46);
      expect(live.hours).toEqual(draft.hours);
      expect(live.metrics).toBeUndefined();
    } finally {
      second.server.close();
    }
  });
});

import { validatePublicConfig } from "../../scripts/public-config.js";
describe("public configuration", () => {
  it.each([
    "http://public.example/hill.json",
    "https://staff:password@example.org/hill.json",
    "https://example.org/staff",
    "https://example.org/hill.json?token=secret",
    "bad-url",
  ])("refuses unsafe feed %s", (VITE_HILL_FEED) => {
    expect(() => validatePublicConfig({ VITE_HILL_FEED })).toThrow(/VITE_HILL_FEED/);
  });
  it("only enables approved public links with HTTPS", () => {
    expect(() => validatePublicConfig({ VITE_WAIVER_URL: "javascript:void(0)" })).toThrow(
      /HTTPS/,
    );
    expect(() => validatePublicConfig({ VITE_WEBCAM_URL: "http://example.org" })).toThrow(
      /HTTPS/,
    );
    expect(() =>
      validatePublicConfig({ VITE_HILL_FEED: "http://127.0.0.1:4174/hill.json" }),
    ).not.toThrow();
    expect(() => validatePublicConfig({ VITE_HILL_COUNTS: "true" })).toThrow(/HTTPS/);
  });
});
