import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { validateCreateReleaseInput } from "@/features/releases/domain/release-rules";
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

  const validated = validateCreateReleaseInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, error: validated.error },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("app_releases")
    .insert(validated.payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "release.create",
    entityType: "app_releases",
    entityId: data.id,
    summary: `إضافة إصدار ${data.version} (${data.is_published ? "منشور" : "مسودة"})`,
    metadata: { version: data.version, is_published: data.is_published },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  if (data.is_published) {
    await submitUrlsToIndexNow(["/", "/en"]);
  }
  return NextResponse.json({ ok: true, item: data }, { status: 201 });
}
