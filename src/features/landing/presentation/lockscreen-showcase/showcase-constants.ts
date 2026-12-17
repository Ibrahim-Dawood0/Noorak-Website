export type SkyKey = "fajr" | "dhuhr" | "maghrib" | "isha";
export type ShowcaseMode = "adhan" | "azkar" | "checkin" | "island";

export const SHOWCASE_MODE_ORDER: ReadonlyArray<ShowcaseMode> = [
  "adhan",
  "azkar",
  "checkin",
  "island",
];

export const SKY_GRADIENTS: Record<SkyKey, string> = {
  fajr: "from-[#07141A] via-[#0D2530] to-[#1F5466]",
  dhuhr: "from-[#07201B] via-[#0E3830] to-[#1B6C5C]",
  maghrib: "from-[#1F1009] via-[#331B10] to-[#6B3822]",
  isha: "from-[#050B14] via-[#0B172A] to-[#193257]",
};

export const LOCK_CLOCKS: Record<SkyKey, string> = {
  fajr: "05:04",
  dhuhr: "11:51",
  maghrib: "17:42",
  isha: "19:03",
};

export interface ChapterBounds {
  id: ShowcaseMode;
  top: number;
  bottom: number;
}

/**
 * Pure focal-line chapter resolver used by the lockscreen scroll-spy effect.
 */
export function resolveActiveShowcaseChapter(
  items: ReadonlyArray<ChapterBounds>,
  viewportHeight: number
): ShowcaseMode | null {
  if (items.length === 0) return null;

  const focalY = viewportHeight * 0.42;
  const first = items[0];
  const last = items[items.length - 1];

  if (first.top > focalY) {
    return first.id;
  }
  if (last.bottom < focalY || last.top <= viewportHeight * 0.54) {
    return last.id;
  }

  const containing = items.find((rect) => rect.top <= focalY && rect.bottom >= focalY);
  if (containing) {
    return containing.id;
  }

  let bestId = items[0].id;
  let bestDist = Infinity;
  for (const item of items) {
    const center = (item.top + item.bottom) / 2;
    const dist = Math.abs(center - focalY);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = item.id;
    }
  }
  return bestId;
}
