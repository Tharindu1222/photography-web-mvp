import assert from "node:assert/strict";
import test from "node:test";
import {
  agingBucket,
  classifyPaymentOrder,
  defaultReportRange,
  parseReportRange,
  shiftReportRangeYears,
} from "../lib/admin-reports.ts";

test("classifies PayHere deposit and balance order prefixes", () => {
  assert.equal(classifyPaymentOrder("VK-42-a1b2"), "deposit");
  assert.equal(classifyPaymentOrder("VKB-42-a1b2"), "balance");
  assert.equal(classifyPaymentOrder("OTHER-42"), null);
});

test("defaults reports to the current Asia/Colombo month", () => {
  assert.deepEqual(defaultReportRange(new Date("2026-12-07T10:00:00Z")), {
    from: "2026-12-01",
    to: "2026-12-31",
  });
});

test("uses the Colombo calendar month across a UTC month boundary", () => {
  assert.deepEqual(defaultReportRange(new Date("2026-11-30T18:30:00Z")), {
    from: "2026-12-01",
    to: "2026-12-31",
  });
});

test("accepts an inclusive ordered date range", () => {
  assert.deepEqual(
    parseReportRange("2026-11-02", "2026-11-30", new Date("2026-12-07T10:00:00Z")),
    { from: "2026-11-02", to: "2026-11-30" }
  );
});

test("rejects invalid and reversed date ranges", () => {
  assert.throws(
    () => parseReportRange("2026-02-30", "2026-03-01"),
    /Invalid date range/
  );
  assert.throws(
    () => parseReportRange("2026-03-02", "2026-03-01"),
    /Invalid date range/
  );
});

test("shifts report range back one year including leap-day clamp", () => {
  assert.deepEqual(
    shiftReportRangeYears({ from: "2024-02-29", to: "2024-03-31" }, 1),
    { from: "2023-02-28", to: "2023-03-31" }
  );
});

test("maps outstanding days into aging buckets", () => {
  assert.equal(agingBucket(0), "0_7");
  assert.equal(agingBucket(7), "0_7");
  assert.equal(agingBucket(8), "8_30");
  assert.equal(agingBucket(60), "31_60");
  assert.equal(agingBucket(61), "61_plus");
});
