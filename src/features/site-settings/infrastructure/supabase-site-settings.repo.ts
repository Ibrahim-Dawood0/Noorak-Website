import type { AdminRole } from "@/shared/domain/entities";
import { recordAdminLog } from "@/shared/infra/supabase/audit";
import type { createSupabaseServerClient } from "@/shared/infra/supabase/server";
import type {
  SettingUpsertEntry,
  SiteSettingsRepository,
} from "../domain/settings-rules";

type ServerClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

export function createSupabaseSiteSettingsRepository(
  supabase: ServerClient
): SiteSettingsRepository {
  return {
    async upsertSettings(
      entries: SettingUpsertEntry[]
    ): Promise<{ error: string | null }> {
      const { error } = await supabase
        .from("site_settings")
        .upsert(entries, { onConflict: "key" });
      return { error: error?.message ?? null };
    },

    async upsertDownloadsBaseline(
      value: number
    ): Promise<{ error: string | null }> {
      const { error } = await supabase
        .from("site_counters")
        .upsert(
          { key: "downloads_baseline", value },
          { onConflict: "key" }
        );
      return { error: error?.message ?? null };
    },

    async recordUpdateAudit(params: {
      admin: { user_id: string; email: string; role: AdminRole };
      updatedKeys: string[];
      downloadsBaseline: number | null;
    }): Promise<void> {
      await recordAdminLog({
        supabase,
        admin: params.admin,
        action: "settings.update",
        entityType: "site_settings",
        summary: "تحديث إعدادات المتاجر والمنصات ورصيد التحميلات",
        metadata: {
          keys: params.updatedKeys,
          downloads_baseline: params.downloadsBaseline,
        },
      });
    },
  };
}
