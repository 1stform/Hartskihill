// @vitest-environment node
import { describe, expect, it, afterEach } from "vitest";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { hillServer } from "../../scripts/hill-server.mjs";
import { checkBulletin, calendarFile, upcoming, scheduleFor, nextOpening, todayReport } from "../../src/bulletin.mjs";
import { getRateTable, withPrices } from "../../src/rates";
import { searchPages } from "../../src/site";

const initial = () => JSON.parse(readFileSync("public/hill.json","utf8"));
const weekly = {from:"2026-12-01", to:"2027-02-28",days:"Weekdays", open:"09:00",close:"20:00",closed:false};
const event = {date:"2027-01-12",title:"Music, snow",start:"17:00",end:"19:30",note:"Line 1\nLine 2"};
describe("Visitor searches", () => {
  it.each([["rates","rates"],["season pass","rates"],["how much is a lift ticket","rates"],["kids lessons","snow-school"],
    ["rental prices","rentals"],["trail map","plan"],["trip calculator","rates"],["parking","contact"]])("%s", (query,key) => {
    expect(searchPages(query)[0]?.key).toBe(key);
  });
});
describe("Hill reports", () => {
  it("finds the next posted opening after gaps, weekends and overriding closures", () => {
    const { hours } = initial();
    expect(nextOpening(hours, "2026-12-13")).toEqual({ date: "2026-12-19", open: "10:00" });
    expect(nextOpening(hours, "2026-12-24")).toEqual({ date: "2026-12-26", open: "10:00" });
    expect(nextOpening(hours, "2027-01-03")).toBeNull();
    const closure = { ...weekly, from: "2026-12-21", to: "2027-01-01", closed: true };
    expect(nextOpening([weekly, closure], "2026-12-18")).toEqual({ date: "2027-01-04", open: "09:00" });
    expect(nextOpening([{ ...weekly, closed: true }], "2026-12-18")).toBeNull();
  });
  it("shows the Christmas closure in the 2026/27 calendar and lift schedule", () => {
    const { hours, events } = initial();
    const day = "2026-12-25";
    expect(scheduleFor(hours, day).closed).toBe(true);
    expect(upcoming(events, day)[0]).toMatchObject({ date: day, title: "Closed for Christmas" });
  });
  it("expires at local midnight even when the visitor is elsewhere", () => {
    const data = {...initial(), reported:"2026-07-12T06:50:00Z"};
    expect(todayReport(data,new Date("2026-07-12T06:59:59Z"))).toBeTruthy();
    expect(todayReport(data,new Date("2026-07-12T07:00:00Z"))).toBeNull();
    expect(todayReport(data,new Date("2026-07-11T17:00:00Z"))).toBeNull();
  });
  it("honours weekday filters and single-day exceptions", () => {
    const hours = [{...weekly,closed:true,from:"2026-12-25",to:"2026-12-25"},weekly];
    expect(scheduleFor(hours,"2026-12-24")).toBe(weekly);
    expect(scheduleFor(hours,"2026-12-25").closed).toBe(true);
    expect(scheduleFor(hours,"2026-12-26")).toBeUndefined();
    expect(scheduleFor(hours,"2027-06-23")).toBeUndefined();
  });
  it("uses new prices everywhere and leaves the source intact", () => {
    const changed = withPrices(undefined,{Adult:{full:48,half:32,season:444}});
    expect(getRateTable(changed).rows[0]).toMatchObject({full:"$48",half:"$32",season:"$444"});
    expect(getRateTable().rows[0].full).toBe("$39");
  });
  it("rejects reversed times, fictional dates and negative prices", () => {
    for (const fields of [
      {events:[{...event,date:"2026-02-29"}]}, {events:[{...event,end:"10:00"}]},
      {hours:[{...weekly,open:"22:00"}]}, {prices:{Child:{half:-20}}},
      {report:{...initial().report,temperature:"warm"}},
    ]) expect(checkBulletin({...initial(),...fields})).toBeTruthy();
  });
  it("orders events, escapes calendar fields and distinguishes all-day dates", () => {
    const later = {...event,date:"2027-02-14",start:"",end:""};
    expect(upcoming([later,event],"2027-01-12")).toEqual([event,later]);
    expect(upcoming([later,event],"2027-02-01")).toEqual([later]);
    expect(calendarFile(event)).toContain("DTSTART;TZID=America/Vancouver:20270112T170000");
    expect(calendarFile(event)).toContain("Music\\, snow");
    expect(calendarFile(event)).toContain("Line 1\\nLine 2");
    expect(calendarFile(later)).toContain("DTSTART;VALUE=DATE:20270214");
    const wrapped = calendarFile({...event,note:"é".repeat(180)});
    expect(wrapped.split("\r\n").every(line => Buffer.byteLength(line) <= 75)).toBe(true);
  });
});
describe("Staff publication", () => {
  let server;
  afterEach(() => server?.close());
  it("requires authentication, rejects conflicts, saves atomically and never refreshes a stale report on a price edit", async () => {
    const key = randomBytes(32).toString("hex");
    const file = join(mkdtempSync(join(tmpdir(),"hart-feed-")),"hill.json");
    let time = new Date("2026-12-15T17:00Z");
    server = hillServer({key,file,clock:()=>time});
    await new Promise(ok => server.listen(0,"127.0.0.1",ok));
    const url = "http://127.0.0.1:"+server.address().port;
    const api = url + "/api/bulletin";
    const save = (data,k=key) => fetch(api,{method:"PUT",body:JSON.stringify(data),headers:{"Content-Type":"application/json",Authorization:"Bearer "+k}});
    expect((await fetch(api)).status).toBe(401);
    const draft = JSON.parse(readFileSync(file));
    expect((await save(draft,"bad")).status).toBe(401);
    expect((await save({...draft,hours:[weekly],events:[{}]})).status).toBe(400);
    draft.report.status="Open";
    const saved = await (await save(draft)).json();
    expect(saved.data.reported).toEqual(time.toISOString());
    expect((await save(draft)).status).toBe(409);
    time = new Date("2026-12-16T17:00Z");
    expect((await save({...saved.data,prices:{Adult:{full:48}}})).ok).toBe(true);
    const feed = await (await fetch(url + "/hill.json")).json();
    expect(todayReport(feed,time)).toBeNull();
    expect(JSON.parse(readFileSync(file))).toEqual(feed);
    expect(JSON.stringify(feed)).not.toContain(key);
  });
});
