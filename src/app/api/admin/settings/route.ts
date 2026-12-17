import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { updateSiteSettingsUseCase } from "@/features/site-settings/application/update-site-settings";
import { createSupabaseSiteSettingsRepository } from "@/features/site-settings/infrastructure/supabase-site-settings.repo";
import { getAuthenticatedAdmin } from "@/shared/infra/supabase/server";

export async function PATCH(req: NextRequest) {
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

  const result = await updateSiteSettingsUseCase({
    body,
    admin: auth.admin,
    repo: createSupabaseSiteSettingsRepository(auth.supabase),
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status }
    );
  }

  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/llms.txt");
  revalidatePath("/admin");

  return NextResponse.json({ ok: true });
}
