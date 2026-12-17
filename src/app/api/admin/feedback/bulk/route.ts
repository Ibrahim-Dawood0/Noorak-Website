import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import {
  isValidFeedbackStatus,
  parseFeedbackIds,
} from "@/features/feedback/domain/feedback-rules";
import { recordAdminLog } from "@/shared/infra/supabase/audit";
import { getAuthenticatedAdmin } from "@/shared/infra/supabase/server";

export async function PATCH(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { ids?: unknown; status?: string };
  try {
    body = (await req.json()) as { ids?: unknown; status?: string };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const ids = parseFeedbackIds(body.ids);
  if (ids.length === 0) {
    return NextResponse.json({ ok: false, error: "No items selected" }, { status: 400 });
  }
  if (!isValidFeedbackStatus(body.status)) {
    return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
  }

  const nextStatus = body.status;
  const resolvedAt = nextStatus === "resolved" ? new Date().toISOString() : null;

  const { data, error } = await auth.supabase
    .from("feedback")
    .update({ status: nextStatus, resolved_at: resolvedAt })
    .in("id", ids)
    .select("*");

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "feedback.bulk_update",
    entityType: "feedback",
    entityId: null,
    summary: `تحديث جماعي لـ ${ids.length} بلاغ إلى حالة: ${nextStatus}`,
    metadata: { count: ids.length, status: nextStatus },
  });

  revalidatePath("/admin");
  return NextResponse.json({ ok: true, items: data ?? [] });
}

export async function DELETE(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { ids?: unknown };
  try {
    body = (await req.json()) as { ids?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const ids = parseFeedbackIds(body.ids);
  if (ids.length === 0) {
    return NextResponse.json({ ok: false, error: "No items selected" }, { status: 400 });
  }

  const { error } = await auth.supabase.from("feedback").delete().in("id", ids);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "feedback.bulk_delete",
    entityType: "feedback",
    entityId: null,
    summary: `حذف جماعي لـ ${ids.length} بلاغ`,
    metadata: { count: ids.length },
  });

  revalidatePath("/admin");
  return NextResponse.json({ ok: true });
}
