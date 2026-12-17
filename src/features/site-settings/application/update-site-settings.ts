import type { AdminRole } from "@/shared/domain/entities";
import {
  type SiteSettingsRepository,
  validateAndBuildSettingsPatch,
} from "../domain/settings-rules.ts";

export type UpdateSiteSettingsResult =
  | { ok: true; status: 200 }
  | { ok: false; status: 403 | 400; error: string };

export async function updateSiteSettingsUseCase(params: {
  body: Record<string, unknown>;
  admin: { user_id: string; email: string; role: AdminRole };
  repo: SiteSettingsRepository;
}): Promise<UpdateSiteSettingsResult> {
  if (params.admin.role !== "owner") {
    return {
      ok: false,
      status: 403,
      error: "هذه الإعدادات مقتصرة على المالك (Owner) فقط.",
    };
  }

  const parsed = validateAndBuildSettingsPatch(params.body);
  if (!parsed.ok) {
    return { ok: false, status: 400, error: parsed.error };
  }

  if (parsed.settingUpserts.length > 0) {
    const res = await params.repo.upsertSettings(parsed.settingUpserts);
    if (res.error) {
      return { ok: false, status: 400, error: res.error };
    }
  }

  if (parsed.nextBaseline !== null) {
    const res = await params.repo.upsertDownloadsBaseline(parsed.nextBaseline);
    if (res.error) {
      return { ok: false, status: 400, error: res.error };
    }
  }

  await params.repo.recordUpdateAudit({
    admin: params.admin,
    updatedKeys: parsed.settingUpserts.map((s) => s.key),
    downloadsBaseline: parsed.nextBaseline,
  });

  return { ok: true, status: 200 };
}
