import { NextRequest, NextResponse } from "next/server";
import { validateCreateBlogPostInput } from "@/features/blog/domain/blog-rules";
import { revalidateBlogPaths } from "@/features/blog/infrastructure/supabase-blog.repo";
import { submitUrlsToIndexNow } from "@/shared/infra/indexnow";
import { recordAdminLog } from "@/shared/infra/supabase/audit";
import { getAuthenticatedAdmin } from "@/shared/infra/supabase/server";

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

  const validated = validateCreateBlogPostInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, error: validated.error },
      { status: 400 }
    );
  }

  if (validated.payload.is_featured) {
    await auth.supabase
      .from("blog_posts")
      .update({ is_featured: false })
      .eq("is_featured", true);
  }

  const { data, error } = await auth.supabase
    .from("blog_posts")
    .insert(validated.payload)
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
  if (data.status === "published") {
    await submitUrlsToIndexNow([
      "/",
      "/blog",
      "/en/blog",
      `/blog/${data.slug}`,
      `/en/blog/${data.slug}`,
    ]);
  }
  return NextResponse.json({ ok: true, item: data });
}
