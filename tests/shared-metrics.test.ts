import assert from "node:assert/strict";
import test from "node:test";
import {
  buildDailyMetricBuckets,
  filterByTimeRange,
  tallyTopValues,
} from "../src/shared/lib/metrics.ts";
import {
  formatNumber,
  formatUtcDate,
  parseFormattedInteger,
} from "../src/shared/lib/format.ts";

test("filterByTimeRange slices events accurately relative to anchor date", () => {
  const now = new Date(2026, 11, 17, 12, 0, 0);
  const events = [
    { id: 1, created_at: new Date(2026, 11, 17, 8, 0, 0).toISOString() },
    { id: 2, created_at: new Date(2026, 11, 14, 10, 0, 0).toISOString() },
    { id: 3, created_at: new Date(2026, 11, 1, 10, 0, 0).toISOString() },
    { id: 4, created_at: new Date(2026, 9, 1, 10, 0, 0).toISOString() },
  ];

  assert.deepEqual(
    filterByTimeRange(events, "today", now).map((e) => e.id),
    [1]
  );
  assert.deepEqual(
    filterByTimeRange(events, "7d", now).map((e) => e.id),
    [1, 2]
  );
  assert.deepEqual(
    filterByTimeRange(events, "30d", now).map((e) => e.id),
    [1, 2, 3]
  );
  assert.deepEqual(
    filterByTimeRange(events, "all", now).map((e) => e.id),
    [1, 2, 3, 4]
  );
});

test("tallyTopValues aggregates counts in descending order with limit", () => {
  const values = ["/blog", "/", "/", "/features", "/blog", "/", "/guide"];
  assert.deepEqual(tallyTopValues(values, 2), [
    { key: "/", count: 3 },
    { key: "/blog", count: 2 },
  ]);
});

test("buildDailyMetricBuckets returns continuous days and counts matching local dates", () => {
  const anchor = new Date(2026, 11, 17, 12, 0, 0);
  const events = [
    { created_at: new Date(2026, 11, 17, 9, 0, 0).toISOString() },
    { created_at: new Date(2026, 11, 17, 11, 0, 0).toISOString() },
    { created_at: new Date(2026, 11, 15, 14, 0, 0).toISOString() },
    { created_at: "invalid-date" },
  ];

  const buckets = buildDailyMetricBuckets(events, 4, anchor);
  assert.equal(buckets.length, 4);
  assert.deepEqual(
    buckets.map((b) => ({ key: b.key, count: b.count })),
    [
      { key: "2026-12-14", count: 0 },
      { key: "2026-12-15", count: 1 },
      { key: "2026-12-16", count: 0 },
      { key: "2026-12-17", count: 2 },
    ]
  );
});

test("format utilities format Arabic-Indic numbers, UTC dates, and parse integers deterministically", () => {
  assert.equal(formatNumber(1234, "ar"), "١٬٢٣٤");
  assert.equal(formatNumber(1234, "en"), "1,234");
  assert.equal(formatUtcDate("2026-12-17T00:00:00Z", "en"), "Dec 17, 2026");
  assert.equal(formatUtcDate("2026-12-17T00:00:00Z", "ar"), "١٧ ديسمبر ٢٬٠٢٦");
  assert.equal(parseFormattedInteger("١٬٢٣٤"), 1234);
});
