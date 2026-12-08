import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, calculateStatistics, kyivDate, kyivMidnight, presetRange, validDate } from "../src/shared/components/studio/statistics/model.mjs";

const item = (id, quantity, price, title = id) => ({ id, title, author: "Author", quantity, price });
const order = (status, date, total, items = []) => ({ status, date, total, items });

test("sales exclude cancelled, returned and pending orders; ranking uses quantities and historical prices", () => {
  const data = calculateStatistics([
    order("completed", "2026-12-02T12:00:00Z", 70, [item("a", 2, 20), item("b", 1, 30)]),
    order("completed", "2026-12-03T12:00:00Z", 40, [item("a", 1, 25), item("a", 1, 15)]),
    order("returned", "2026-12-03T12:00:00Z", 100, [item("c", 10, 10)]),
    order("cancelled", "2026-12-04T12:00:00Z", 100),
    order("new", "2026-12-04T12:00:00Z", 100),
    order("completed", "2026-11-01T12:00:00Z", 100),
  ], "2026-12-01", "2026-12-06");
  assert.equal(data.revenue, 110);
  assert.equal(data.completed, 2);
  assert.equal(data.average, 55);
  assert.equal(data.units, 5);
  assert.equal(data.count, 5);
  assert.equal(data.topBooks[0].id, "a");
  assert.equal(data.topBooks[0].quantity, 4);
  assert.equal(data.topBooks[0].revenue, 80);
  assert.equal(data.statuses.returned, 1);
  assert.equal(data.timeline.length, 6);
  assert.equal(data.timeline[0].revenue, 0);
});

test("calendar ranges and filtering use Kyiv dates with inclusive end", () => {
  assert.deepEqual(presetRange("day", new Date("2026-12-05T23:30:00Z")), {start:"2026-12-06",end:"2026-12-06"});
  assert.deepEqual(presetRange("week", new Date("2026-01-02T10:00:00Z")), {start:"2025-12-27",end:"2026-01-02"});
  assert.equal(presetRange("month", new Date("2026-12-06T12:00:00Z")).start, "2026-12-01");
  assert.equal(presetRange("year", new Date("2026-12-06T12:00:00Z")).start, "2026-01-01");
  const data = calculateStatistics([
    order("completed", "2026-12-05T21:59:59Z", 10),
    order("completed", "2026-12-05T22:00:00Z", 20),
    order("completed", "2026-12-06T21:59:59Z", 30),
    order("completed", "2026-12-06T22:00:00Z", 40),
  ], "2026-12-06", "2026-12-06");
  assert.equal(data.revenue, 50);
});

test("Firestore query boundaries respect 23-hour and 25-hour Kyiv DST days", () => {
  assert.equal(kyivMidnight("2026-12-06").toISOString(), "2026-12-05T22:00:00.000Z");
  assert.equal(kyivMidnight("2026-07-06").toISOString(), "2026-07-05T21:00:00.000Z");
  for (const [day,hours] of [["2026-03-29",23],["2026-10-25",25]]) {
    assert.equal((kyivMidnight(addDays(day,1)) - kyivMidnight(day)) / 3600000, hours);
    assert.equal(kyivDate(kyivMidnight(day)), day);
  }
});

test("empty periods are zero-safe; long periods include empty months", () => {
  const data = calculateStatistics([], "2026-01-01", "2026-12-31");
  assert.equal(data.average, 0);
  assert.equal(data.revenue, 0);
  assert.equal(data.monthly, true);
  assert.equal(data.timeline.length, 12);
  assert.deepEqual(data.topBooks, []);
});

test("invalid dates are rejected instead of silently normalized", () => {
  assert.equal(validDate("2026-02-30"), false);
  assert.equal(validDate("2024-02-29"), true);
  assert.equal(validDate("bad"), false);
  assert.throws(() => calculateStatistics([], "2026-12-10", "2026-12-01"));
});
