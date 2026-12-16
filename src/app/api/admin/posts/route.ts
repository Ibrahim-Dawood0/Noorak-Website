import { NextRequest, NextResponse } from "next/server";
import {
  parseOptionalPublishedAt,
  revalidateBlogPaths,
  sanitizeBlogCategory,
  sanitizeBlogFaq,
  sanitizeBlogKeywords,
  sanitizeBlogSlug,
  sanitizeBlogStatus,
  sanitizeOptionalText,
  sanitizeReadingMinutes,
} from "@/lib/admin-blog-validation";
import { recordAdminLog } from "@/lib/supabase/audit";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const slug = sanitizeBlogSlug(body.slug);
  const titleAr = sanitizeOptionalText(body.title_ar, 180) ?? "";
  const excerptAr = sanitizeOptionalText(body.excerpt_ar, 360) ?? "";
  const contentMdAr = sanitizeOptionalText(body.content_md_ar, 40000) ?? "";

  if (!slug || slug.length < 3) {
    return NextResponse.json(
      { ok: false, error: "الرابط اللطيف (Slug) يجب أن يحتوي على 3 أحرف إنجليزية على الأقل." },
      { status: 400 }
    );
  }
  if (!titleAr || !excerptAr || !contentMdAr) {
    return NextResponse.json(
      { ok: false, error: "العنوان العربي، المقتطف، والمحتوى مطلوبة." },
      { status: 400 }
    );
  }

  const status = sanitizeBlogStatus(body.status);
  const category = sanitizeBlogCategory(body.category);
  const isFeatured = Boolean(body.is_featured);

  if (isFeatured) {
    await auth.supabase
      .from("blog_posts")
      .update({ is_featured: false })
      .eq("is_featured", true);
  }

  const { data, error } = await auth.supabase
    .from("blog_posts")
    .insert({
      slug,
      category,
      status,
      title_ar: titleAr,
      title_en: sanitizeOptionalText(body.title_en, 180),
      excerpt_ar: excerptAr,
      excerpt_en: sanitizeOptionalText(body.excerpt_en, 360),
      tldr_ar: sanitizeOptionalText(body.tldr_ar, 700),
      tldr_en: sanitizeOptionalText(body.tldr_en, 700),
      content_md_ar: contentMdAr,
      content_md_en: sanitizeOptionalText(body.content_md_en, 40000),
      seo_title_ar: sanitizeOptionalText(body.seo_title_ar, 90),
      seo_title_en: sanitizeOptionalText(body.seo_title_en, 90),
      seo_description_ar: sanitizeOptionalText(body.seo_description_ar, 220),
      seo_description_en: sanitizeOptionalText(body.seo_description_en, 220),
      seo_keywords_ar: sanitizeBlogKeywords(body.seo_keywords_ar),
      seo_keywords_en: sanitizeBlogKeywords(body.seo_keywords_en),
      faq_ar: sanitizeBlogFaq(body.faq_ar),
      faq_en: sanitizeBlogFaq(body.faq_en),
      reading_minutes: sanitizeReadingMinutes(body.reading_minutes),
      is_featured: isFeatured,
      published_at: parseOptionalPublishedAt(body.published_at, status),
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "blog.create",
    entityType: "blog_posts",
    entityId: data.id,
    summary: `إنشاء مقال "${data.title_ar.slice(0, 48)}" (${data.status === "published" ? "منشور" : "مسودة"})`,
    metadata: { slug: data.slug, category: data.category, status: data.status },
  });

  revalidateBlogPaths(data.slug);
  return NextResponse.json({ ok: true, item: data });
}
