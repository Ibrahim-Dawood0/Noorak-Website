export type TimeRangeFilter = "today" | "7d" | "30d" | "all";

export const TIME_RANGE_LABELS: Record<TimeRangeFilter, string> = {
  today: "اليوم",
  "7d": "آخر 7 أيام",
  "30d": "آخر 30 يوم",
  all: "الكل",
};

export interface DailyMetricBucket {
  key: string;
  label: string;
  count: number;
}

/**
 * Filters timestamped events by relative calendar range from `now`.
 */
export function filterByTimeRange<T extends { created_at: string }>(
  items: readonly T[],
  range: TimeRangeFilter,
  now = new Date()
): T[] {
  if (range === "all") return [...items];

  const start = new Date(now);
  if (range === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (range === "7d") {
    start.setDate(now.getDate() - 7);
  } else if (range === "30d") {
    start.setDate(now.getDate() - 30);
  }

  const minMs = start.getTime();
  return items.filter((item) => new Date(item.created_at).getTime() >= minMs);
}

/**
 * Counts string frequencies and returns the top `limit` entries sorted descending.
 */
export function tallyTopValues(
  values: readonly string[],
  limit = 10
): Array<{ key: string; count: number }> {
  const counts = new Map<string, number>();
  for (const val of values) {
    counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * Aggregates events into continuous local-day buckets for bar/sparkline charts.
 */
export function buildDailyMetricBuckets(
  events: ReadonlyArray<{ created_at: string }>,
  days = 14,
  now = new Date()
): DailyMetricBucket[] {
  const safeDays = Math.max(1, Math.floor(days));
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const countMap = new Map<string, number>();
  for (const ev of events) {
    const d = new Date(ev.created_at);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    countMap.set(key, (countMap.get(key) ?? 0) + 1);
  }

  const buckets: DailyMetricBucket[] = [];
  for (let i = safeDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("ar-EG", {
      month: "numeric",
      day: "numeric",
    });
    buckets.push({
      key,
      label,
      count: countMap.get(key) ?? 0,
    });
  }

  return buckets;
}
