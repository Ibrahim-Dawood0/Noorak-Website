import { NextRequest, NextResponse } from "next/server";
import {
  parseOptionalPublishedAt,
  sanitizeBlogCategory,
  sanitizeBlogFaq,
  sanitizeBlogKeywords,
  sanitizeBlogSlug,
  sanitizeBlogStatus,
  sanitizeOptionalText,
  sanitizeReadingMinutes,
} from "@/features/blog/domain/blog-rules";
import { revalidateBlogPaths } from "@/features/blog/infrastructure/supabase-blog.repo";
import { submitUrlsToIndexNow } from "@/shared/infra/indexnow";
import { recordAdminLog } from "@/shared/infra/supabase/audit";
import { getAuthenticatedAdmin } from "@/shared/infra/supabase/server";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const payload: Record<string, unknown> = {};

  if (body.slug !== undefined) {
    const cleanSlug = sanitizeBlogSlug(body.slug);
    if (!cleanSlug || cleanSlug.length < 3) {
      return NextResponse.json(
        { ok: false, error: "Slug غير صالح." },
        { status: 400 }
      );
    }
    payload.slug = cleanSlug;
  }

  if (body.category !== undefined) {
    payload.category = sanitizeBlogCategory(body.category);
  }
  if (body.status !== undefined) {
    const nextStatus = sanitizeBlogStatus(body.status);
    payload.status = nextStatus;
    if (body.published_at === undefined && nextStatus === "published") {
      const existing = await auth.supabase
        .from("blog_posts")
        .select("published_at")
        .eq("id", id)
        .maybeSingle();
      if (!existing.data?.published_at) {
        payload.published_at = new Date().toISOString();
      }
    }
  }
  if (body.published_at !== undefined) {
    payload.published_at = parseOptionalPublishedAt(body.published_at);
  }

  if (body.title_ar !== undefined) {
    const val = sanitizeOptionalText(body.title_ar, 180);
    if (val) payload.title_ar = val;
  }
  if (body.title_en !== undefined) {
    payload.title_en = sanitizeOptionalText(body.title_en, 180);
  }
  if (body.excerpt_ar !== undefined) {
    const val = sanitizeOptionalText(body.excerpt_ar, 360);
    if (val) payload.excerpt_ar = val;
  }
  if (body.excerpt_en !== undefined) {
    payload.excerpt_en = sanitizeOptionalText(body.excerpt_en, 360);
  }
  if (body.tldr_ar !== undefined) {
    payload.tldr_ar = sanitizeOptionalText(body.tldr_ar, 700);
  }
  if (body.tldr_en !== undefined) {
    payload.tldr_en = sanitizeOptionalText(body.tldr_en, 700);
  }
  if (body.content_md_ar !== undefined) {
    const val = sanitizeOptionalText(body.content_md_ar, 40000);
    if (val) payload.content_md_ar = val;
  }
  if (body.content_md_en !== undefined) {
    payload.content_md_en = sanitizeOptionalText(body.content_md_en, 40000);
  }
  if (body.seo_title_ar !== undefined) {
    payload.seo_title_ar = sanitizeOptionalText(body.seo_title_ar, 90);
  }
  if (body.seo_title_en !== undefined) {
    payload.seo_title_en = sanitizeOptionalText(body.seo_title_en, 90);
  }
  if (body.seo_description_ar !== undefined) {
    payload.seo_description_ar = sanitizeOptionalText(body.seo_description_ar, 220);
  }
  if (body.seo_description_en !== undefined) {
    payload.seo_description_en = sanitizeOptionalText(body.seo_description_en, 220);
  }
  if (body.seo_keywords_ar !== undefined) {
    payload.seo_keywords_ar = sanitizeBlogKeywords(body.seo_keywords_ar);
  }
  if (body.seo_keywords_en !== undefined) {
    payload.seo_keywords_en = sanitizeBlogKeywords(body.seo_keywords_en);
  }
  if (body.faq_ar !== undefined) {
    payload.faq_ar = sanitizeBlogFaq(body.faq_ar);
  }
  if (body.faq_en !== undefined) {
    payload.faq_en = sanitizeBlogFaq(body.faq_en);
  }
  if (body.reading_minutes !== undefined) {
    payload.reading_minutes = sanitizeReadingMinutes(body.reading_minutes);
  }
  if (body.is_featured !== undefined) {
    const nextFeatured = Boolean(body.is_featured);
    if (nextFeatured) {
      await auth.supabase
        .from("blog_posts")
        .update({ is_featured: false })
        .neq("id", id)
        .eq("is_featured", true);
    }
    payload.is_featured = nextFeatured;
  }

  if (Object.keys(payload).length === 0) {
    return NextResponse.json({ ok: false, error: "Nothing to update" }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("blog_posts")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "blog.update",
    entityType: "blog_posts",
    entityId: id,
    summary: `تحديث مقال "${data.title_ar.slice(0, 48)}" (${data.status === "published" ? "منشور" : "مسودة"})`,
    metadata: { fields: Object.keys(payload), slug: data.slug, status: data.status },
  });

  revalidateBlogPaths(data.slug);
  if (data.status === "published") {
    await submitUrlsToIndexNow([
      "/blog",
      "/en/blog",
      `/blog/${data.slug}`,
      `/en/blog/${data.slug}`,
    ]);
  }
  return NextResponse.json({ ok: true, item: data });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await auth.supabase
    .from("blog_posts")
    .select("id, slug, title_ar")
    .eq("id", id)
    .maybeSingle();

  const { error } = await auth.supabase
    .from("blog_posts")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "blog.delete",
    entityType: "blog_posts",
    entityId: id,
    summary: `حذف مقال: ${existing.data?.title_ar ?? id}`,
    metadata: { slug: existing.data?.slug ?? null },
  });

  revalidateBlogPaths(existing.data?.slug ?? undefined);
  if (existing.data?.slug) {
    await submitUrlsToIndexNow([
      "/blog",
      "/en/blog",
      `/blog/${existing.data.slug}`,
      `/en/blog/${existing.data.slug}`,
    ]);
  }
  return NextResponse.json({ ok: true });
}
