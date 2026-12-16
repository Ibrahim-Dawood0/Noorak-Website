import {
  BlogFaqItem,
  BlogPostCategory,
  BlogPostItem,
  BlogPostStatus,
} from "./supabase/config";

export const BLOG_CATEGORIES: ReadonlyArray<BlogPostCategory> = [
  "adhan_reliability",
  "desktop_windows",
  "quran_hadith",
  "privacy_seasons",
];

const VALID_CATEGORIES = new Set<BlogPostCategory>(BLOG_CATEGORIES);

function normalizeKeywords(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, 16);
}

export function normalizeBlogFaqList(raw: unknown): BlogFaqItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const obj = entry as { q?: unknown; a?: unknown };
      const q = typeof obj.q === "string" ? obj.q.trim() : "";
      const a = typeof obj.a === "string" ? obj.a.trim() : "";
      if (!q || !a) return null;
      return { q, a };
    })
    .filter((item): item is BlogFaqItem => item !== null)
    .slice(0, 12);
}

export interface LocalizedBlogView {
  slug: string;
  category: BlogPostCategory;
  title: string;
  excerpt: string;
  tldr: string | null;
  contentMd: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  faq: BlogFaqItem[];
  readingMinutes: number;
  isFeatured: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

export function pickLocalizedPost(
  post: BlogPostItem,
  locale: "ar" | "en"
): LocalizedBlogView {
  const isEn = locale === "en";
  const title = (isEn && post.title_en ? post.title_en : post.title_ar).trim();
  const excerpt = (
    isEn && post.excerpt_en ? post.excerpt_en : post.excerpt_ar
  ).trim();
  const tldr =
    (isEn ? post.tldr_en || post.tldr_ar : post.tldr_ar)?.trim() || null;
  const contentMd =
    (isEn && post.content_md_en
      ? post.content_md_en
      : post.content_md_ar
    ).trim();
  const seoTitle =
    (isEn ? post.seo_title_en || post.title_en : post.seo_title_ar)?.trim() ||
    title;
  const seoDescription =
    (isEn
      ? post.seo_description_en || post.excerpt_en
      : post.seo_description_ar
    )?.trim() || excerpt;
  const seoKeywords =
    isEn && post.seo_keywords_en.length > 0
      ? post.seo_keywords_en
      : post.seo_keywords_ar;
  const faq =
    isEn && post.faq_en.length > 0 ? post.faq_en : post.faq_ar;

  return {
    slug: post.slug,
    category: post.category,
    title,
    excerpt,
    tldr,
    contentMd,
    seoTitle,
    seoDescription,
    seoKeywords,
    faq,
    readingMinutes: post.reading_minutes,
    isFeatured: post.is_featured,
    publishedAt: post.published_at ?? post.created_at,
    updatedAt: post.updated_at,
  };
}

export function normalizeBlogPostRow(row: Record<string, unknown>): BlogPostItem {
  const category = VALID_CATEGORIES.has(row.category as BlogPostCategory)
    ? (row.category as BlogPostCategory)
    : "adhan_reliability";
  const status: BlogPostStatus =
    row.status === "published" ? "published" : "draft";

  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? ""),
    category,
    status,
    title_ar: String(row.title_ar ?? ""),
    title_en: typeof row.title_en === "string" ? row.title_en : null,
    excerpt_ar: String(row.excerpt_ar ?? ""),
    excerpt_en: typeof row.excerpt_en === "string" ? row.excerpt_en : null,
    tldr_ar: typeof row.tldr_ar === "string" ? row.tldr_ar : null,
    tldr_en: typeof row.tldr_en === "string" ? row.tldr_en : null,
    content_md_ar: String(row.content_md_ar ?? ""),
    content_md_en:
      typeof row.content_md_en === "string" ? row.content_md_en : null,
    seo_title_ar:
      typeof row.seo_title_ar === "string" ? row.seo_title_ar : null,
    seo_title_en:
      typeof row.seo_title_en === "string" ? row.seo_title_en : null,
    seo_description_ar:
      typeof row.seo_description_ar === "string"
        ? row.seo_description_ar
        : null,
    seo_description_en:
      typeof row.seo_description_en === "string"
        ? row.seo_description_en
        : null,
    seo_keywords_ar: normalizeKeywords(row.seo_keywords_ar),
    seo_keywords_en: normalizeKeywords(row.seo_keywords_en),
    faq_ar: normalizeBlogFaqList(row.faq_ar),
    faq_en: normalizeBlogFaqList(row.faq_en),
    reading_minutes:
      typeof row.reading_minutes === "number" && Number.isFinite(row.reading_minutes)
        ? Math.max(1, Math.min(60, Math.round(row.reading_minutes)))
        : 4,
    is_featured: Boolean(row.is_featured),
    published_at:
      typeof row.published_at === "string" ? row.published_at : null,
    created_at:
      typeof row.created_at === "string"
        ? row.created_at
        : new Date(0).toISOString(),
    updated_at:
      typeof row.updated_at === "string"
        ? row.updated_at
        : new Date(0).toISOString(),
  };
}
