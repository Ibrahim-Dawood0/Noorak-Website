import { NextResponse } from "next/server";
import { STARTER_BLOG_POSTS } from "@/data/blog-seeds";
import { revalidateBlogPaths } from "@/features/blog/infrastructure/supabase-blog.repo";
import { submitUrlsToIndexNow } from "@/shared/infra/indexnow";
import { recordAdminLog } from "@/shared/infra/supabase/audit";
import { getAuthenticatedAdmin } from "@/shared/infra/supabase/server";

export async function POST() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const rowsToSeed = STARTER_BLOG_POSTS.map((post) => ({
    slug: post.slug,
    category: post.category,
    status: post.status,
    title_ar: post.title_ar,
    title_en: post.title_en,
    excerpt_ar: post.excerpt_ar,
    excerpt_en: post.excerpt_en,
    tldr_ar: post.tldr_ar,
    tldr_en: post.tldr_en,
    content_md_ar: post.content_md_ar,
    content_md_en: post.content_md_en,
    seo_title_ar: post.seo_title_ar,
    seo_title_en: post.seo_title_en,
    seo_description_ar: post.seo_description_ar,
    seo_description_en: post.seo_description_en,
    seo_keywords_ar: post.seo_keywords_ar,
    seo_keywords_en: post.seo_keywords_en,
    faq_ar: post.faq_ar,
    faq_en: post.faq_en,
    reading_minutes: post.reading_minutes,
    is_featured: post.is_featured,
    published_at: post.published_at,
  }));

  const { data, error } = await auth.supabase
    .from("blog_posts")
    .upsert(rowsToSeed, { onConflict: "slug", ignoreDuplicates: true })
    .select("*");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "blog.seed",
    entityType: "blog_posts",
    summary: `استيراد المقالات التأسيسية (${data?.length ?? 0} مقال)`,
    metadata: { seededCount: data?.length ?? 0 },
  });

  revalidateBlogPaths();
  await submitUrlsToIndexNow([
    "/blog",
    "/en/blog",
    ...STARTER_BLOG_POSTS.flatMap((p) => [`/blog/${p.slug}`, `/en/blog/${p.slug}`]),
  ]);
  const refreshed = await auth.supabase
    .from("blog_posts")
    .select("*")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  return NextResponse.json({
    ok: true,
    items: refreshed.data ?? data ?? [],
    seededCount: data?.length ?? 0,
  });
}
