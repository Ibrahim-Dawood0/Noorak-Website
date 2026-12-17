import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { validateAdminFeedbackPatch } from "@/features/feedback/domain/feedback-rules";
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
  let body: {
    status?: string;
    priority?: string;
    admin_notes?: string | null;
    github_issue_url?: string | null;
  };

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const validated = validateAdminFeedbackPatch(body);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, error: validated.error },
      { status: 400 }
    );
  }
  const updatePayload = validated.updatePayload;

  const { data, error } = await auth.supabase
    .from("feedback")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "feedback.update",
    entityType: "feedback",
    entityId: id,
    summary: `تحديث بلاغ (${data.category}) إلى حالة: ${data.status}`,
    metadata: updatePayload,
  });

  revalidatePath("/admin");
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
  const { error } = await auth.supabase.from("feedback").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "feedback.delete",
    entityType: "feedback",
    entityId: id,
    summary: `حذف بلاغ رقم ${id.slice(0, 8)}`,
  });

  revalidatePath("/admin");
  return NextResponse.json({ ok: true });
}
