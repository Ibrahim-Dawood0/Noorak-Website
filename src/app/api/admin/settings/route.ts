import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { recordAdminLog } from "@/lib/supabase/audit";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";

function sanitizeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 400);
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? trimmed : null;
  } catch {
    return null;
  }
}

function sanitizeWingetCommand(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().slice(0, 80);
  if (!trimmed) return null;
  return /^winget install [a-zA-Z0-9._-]+$/i.test(trimmed) ? trimmed : null;
}

export async function PATCH(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  if (auth.admin.role !== "owner") {
    return NextResponse.json(
      { ok: false, error: "هذه الإعدادات مقتصرة على المالك (Owner) فقط." },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const settingUpserts: Array<{ key: string; value: string | null }> = [];

  if (body.google_play_url !== undefined) {
    const raw = typeof body.google_play_url === "string" ? body.google_play_url.trim() : "";
    const cleaned = raw ? sanitizeHttpsUrl(raw) : null;
    if (raw && !cleaned) {
      return NextResponse.json(
        { ok: false, error: "رابط Google Play يجب أن يبدأ بـ https://" },
        { status: 400 }
      );
    }
    settingUpserts.push({ key: "google_play_url", value: cleaned });
  }

  if (body.app_store_url !== undefined) {
    const raw = typeof body.app_store_url === "string" ? body.app_store_url.trim() : "";
    const cleaned = raw ? sanitizeHttpsUrl(raw) : null;
    if (raw && !cleaned) {
      return NextResponse.json(
        { ok: false, error: "رابط App Store يجب أن يبدأ بـ https://" },
        { status: 400 }
      );
    }
    settingUpserts.push({ key: "app_store_url", value: cleaned });
  }

  if (body.microsoft_store_url !== undefined) {
    const raw =
      typeof body.microsoft_store_url === "string"
        ? body.microsoft_store_url.trim()
        : "";
    const cleaned = raw ? sanitizeHttpsUrl(raw) : null;
    if (raw && !cleaned) {
      return NextResponse.json(
        { ok: false, error: "رابط Microsoft Store يجب أن يبدأ بـ https://" },
        { status: 400 }
      );
    }
    settingUpserts.push({ key: "microsoft_store_url", value: cleaned });
  }

  if (body.winget_command !== undefined) {
    const raw =
      typeof body.winget_command === "string" ? body.winget_command.trim() : "";
    const cleaned = raw ? sanitizeWingetCommand(raw) : null;
    if (raw && !cleaned) {
      return NextResponse.json(
        {
          ok: false,
          error: "صيغة أمر WinGet يجب أن تكون مثل: winget install Publisher.AppId",
        },
        { status: 400 }
      );
    }
    settingUpserts.push({ key: "winget_command", value: cleaned });
  }

  if (body.windows_smartscreen_hint !== undefined) {
    settingUpserts.push({
      key: "windows_smartscreen_hint",
      value: Boolean(body.windows_smartscreen_hint) ? "true" : "false",
    });
  }

  if (settingUpserts.length > 0) {
    const settingsRes = await auth.supabase
      .from("site_settings")
      .upsert(settingUpserts, { onConflict: "key" });
    if (settingsRes.error) {
      return NextResponse.json(
        { ok: false, error: settingsRes.error.message },
        { status: 400 }
      );
    }
  }

  let nextBaseline: number | null = null;
  if (body.downloads_baseline !== undefined && body.downloads_baseline !== null && body.downloads_baseline !== "") {
    const num = Number(body.downloads_baseline);
    if (!Number.isFinite(num) || num < 0 || num > 100_000_000) {
      return NextResponse.json(
        { ok: false, error: "رصيد التحميلات الابتدائي يجب أن يكون رقماً موجباً." },
        { status: 400 }
      );
    }
    nextBaseline = Math.floor(num);
    const counterRes = await auth.supabase
      .from("site_counters")
      .upsert(
        { key: "downloads_baseline", value: nextBaseline },
        { onConflict: "key" }
      );
    if (counterRes.error) {
      return NextResponse.json(
        { ok: false, error: counterRes.error.message },
        { status: 400 }
      );
    }
  }

  await recordAdminLog({
    supabase: auth.supabase,
    admin: auth.admin,
    action: "settings.update",
    entityType: "site_settings",
    summary: "تحديث إعدادات المتاجر والمنصات ورصيد التحميلات",
    metadata: {
      keys: settingUpserts.map((s) => s.key),
      downloads_baseline: nextBaseline,
    },
  });

  revalidatePath("/ar");
  revalidatePath("/en");
  revalidatePath("/llms.txt");
  revalidatePath("/admin");

  return NextResponse.json({ ok: true });
}
