import type { Locale } from "@/lib/i18n";

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"] as const;

const AR_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

const EN_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Deterministic, ICU-independent integer formatter so SSR (Node.js) and
 * client browsers always produce byte-for-byte identical text (prevents React #418).
 */
export function formatNumber(value: number, locale: Locale): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const sign = safe < 0 ? "-" : "";
  const digits = Math.abs(safe).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (locale === "ar") {
    const arGrouped = grouped
      .replace(/,/g, "٬")
      .replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)]);
    return `${sign}${arGrouped}`;
  }

  return `${sign}${grouped}`;
}

/**
 * Deterministic UTC date formatter immune to server-vs-client timezone drift
 * and ICU locale formatting differences (prevents React #418).
 */
export function formatUtcDate(isoString: string, locale: Locale): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";

  const day = date.getUTCDate();
  const month = date.getUTCMonth();
  const year = date.getUTCFullYear();

  if (locale === "ar") {
    return `${formatNumber(day, "ar")} ${AR_MONTHS[month]} ${formatNumber(year, "ar")}`;
  }

  return `${EN_MONTHS_SHORT[month]} ${day}, ${year}`;
}

/**
 * Parse Western or Arabic-Indic formatted integer strings back to a plain number.
 */
export function parseFormattedInteger(input: string): number | null {
  const normalized = input
    .trim()
    .replace(/[٠-٩]/g, (ch) =>
      String(ARABIC_DIGITS.indexOf(ch as (typeof ARABIC_DIGITS)[number]))
    )
    .replace(/[,٬\s]/g, "");

  if (!/^\d+$/.test(normalized)) return null;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isNaN(parsed) ? null : parsed;
}
