import assert from "node:assert/strict";
import test from "node:test";
import {
  LOCK_CLOCKS,
  resolveActiveShowcaseChapter,
  SHOWCASE_MODE_ORDER,
  SKY_GRADIENTS,
} from "../src/features/landing/presentation/lockscreen-showcase/showcase-constants.ts";

test("showcase constants cover all four interactive modes and sky palettes", () => {
  assert.deepEqual(SHOWCASE_MODE_ORDER, ["adhan", "azkar", "checkin", "island"]);
  assert.deepEqual(Object.keys(SKY_GRADIENTS), ["fajr", "dhuhr", "maghrib", "isha"]);
  assert.deepEqual(Object.keys(LOCK_CLOCKS), ["fajr", "dhuhr", "maghrib", "isha"]);
});

test("resolveActiveShowcaseChapter tracks active chapter cleanly across scroll positions", () => {
  assert.equal(resolveActiveShowcaseChapter([], 900), null);

  // Focal line at 0.42 * 1000 = 420
  const aboveFirst = resolveActiveShowcaseChapter(
    [
      { id: "adhan", top: 500, bottom: 760 },
      { id: "azkar", top: 780, bottom: 1040 },
      { id: "checkin", top: 1060, bottom: 1320 },
      { id: "island", top: 1340, bottom: 1600 },
    ],
    1000
  );
  assert.equal(aboveFirst, "adhan");

  const middleAzkar = resolveActiveShowcaseChapter(
    [
      { id: "adhan", top: -100, bottom: 200 },
      { id: "azkar", top: 240, bottom: 520 },
      { id: "checkin", top: 560, bottom: 840 },
      { id: "island", top: 880, bottom: 1160 },
    ],
    1000
  );
  assert.equal(middleAzkar, "azkar");

  const bottomIsland = resolveActiveShowcaseChapter(
    [
      { id: "adhan", top: -700, bottom: -450 },
      { id: "azkar", top: -420, bottom: -170 },
      { id: "checkin", top: -140, bottom: 110 },
      { id: "island", top: 140, bottom: 420 },
    ],
    1000
  );
  assert.equal(bottomIsland, "island");
});
