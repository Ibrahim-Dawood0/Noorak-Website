import { revalidatePath } from "next/cache";
import {
  BlogFaqItem,
  BlogPostCategory,
  BlogPostStatus,
} from "@/lib/supabase/config";

const VALID_CATEGORIES = new Set<BlogPostCategory>([
  "adhan_reliability",
  "desktop_windows",
  "quran_hadith",
  "privacy_seasons",
]);

const VALID_STATUSES = new Set<BlogPostStatus>(["draft", "published"]);

export function sanitizeBlogSlug(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function sanitizeBlogCategory(raw: unknown): BlogPostCategory {
  return VALID_CATEGORIES.has(raw as BlogPostCategory)
    ? (raw as BlogPostCategory)
    : "adhan_reliability";
}

export function sanitizeBlogStatus(raw: unknown): BlogPostStatus {
  return VALID_STATUSES.has(raw as BlogPostStatus)
    ? (raw as BlogPostStatus)
    : "draft";
}

export function sanitizeBlogKeywords(raw: unknown): string[] {
  const list =
    typeof raw === "string"
      ? raw.split(",")
      : Array.isArray(raw)
        ? raw
        : [];
  return Array.from(
    new Set(
      list
        .map((item) => (typeof item === "string" ? item.trim().slice(0, 60) : ""))
        .filter(Boolean)
    )
  ).slice(0, 16);
}

export function sanitizeBlogFaq(raw: unknown): BlogFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const obj = entry as { q?: unknown; a?: unknown };
      const q = typeof obj.q === "string" ? obj.q.trim().slice(0, 260) : "";
      const a = typeof obj.a === "string" ? obj.a.trim().slice(0, 1200) : "";
      if (!q || !a) return null;
      return { q, a };
    })
    .filter((item): item is BlogFaqItem => item !== null)
    .slice(0, 12);
}

export function sanitizeOptionalText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed || null;
}

export function sanitizeReadingMinutes(raw: unknown): number {
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return 4;
  return Math.max(1, Math.min(60, Math.round(parsed)));
}

export function parseOptionalPublishedAt(
  raw: unknown,
  fallbackIfPublished?: BlogPostStatus
): string | null {
  if (typeof raw === "string" && raw.trim()) {
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) return new Date(ms).toISOString();
  }
  if (fallbackIfPublished === "published") {
    return new Date().toISOString();
  }
  return null;
}

export function revalidateBlogPaths(slug?: string) {
  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/ar/blog");
  revalidatePath("/en/blog");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/admin");
  if (slug) {
    revalidatePath(`/ar/blog/${slug}`);
    revalidatePath(`/en/blog/${slug}`);
  }
}
