import { NextRequest, NextResponse } from "next/server";
import { getPublishedBlogPosts } from "@/features/blog/infrastructure/supabase-blog.repo";
import {
  buildAllSitePaths,
  submitUrlsToIndexNow,
} from "@/shared/infra/indexnow";
import { recordAdminLog } from "@/shared/infra/supabase/audit";
import { getAuthenticatedAdmin } from "@/shared/infra/supabase/server";

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { mode?: string; urls?: unknown } = {};
  try {
    body = (await req.json()) as { mode?: string; urls?: unknown };
  } catch {
    body = { mode: "all" };
  }

  let targetPaths: string[] = [];

  if (Array.isArray(body.urls) && body.urls.length > 0) {
    targetPaths = body.urls.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0
    );
  } else {
    const posts = await getPublishedBlogPosts();
    targetPaths = buildAllSitePaths(posts.map((p) => p.slug));
  }

  const result = await submitUrlsToIndexNow(targetPaths);

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "seo.indexnow",
    entityType: "seo",
    summary: result.ok
      ? `إرسال ${result.submittedCount} رابط إلى IndexNow (HTTP ${result.status})`
      : `محاولة إرسال IndexNow (${result.reason ?? "خطأ"})`,
    metadata: {
      ok: result.ok,
      status: result.status,
      submittedCount: result.submittedCount,
      host: result.host,
      reason: result.reason ?? null,
    },
  });

  if (!result.ok) {
    const message =
      result.reason === "local_host"
        ? "لا يقبل IndexNow النطاق المحلي (localhost). جرّب الإرسال من بيئة النشر الإنتاجية (noorak.vercel.app)."
        : `تعذر الإرسال إلى IndexNow (${result.reason ?? "غير معروف"})`;
    return NextResponse.json(
      { ok: false, error: message, result },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    result,
    message: `تم إرسال ${result.submittedCount} رابط بنجاح إلى IndexNow (HTTP ${result.status}).`,
  });
}
