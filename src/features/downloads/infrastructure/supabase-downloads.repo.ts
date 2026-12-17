import type { DownloadPlacement } from "@/shared/domain/entities";
import { createSupabaseServiceClient } from "@/shared/infra/supabase/server";
import type { DownloadsRepository } from "../domain/download-rules";

export function createSupabaseDownloadsRepository(): DownloadsRepository | null {
  const supabase = createSupabaseServiceClient();
  if (!supabase) return null;

  return {
    async hasDownloadsBaseline(): Promise<boolean> {
      const { data } = await supabase
        .from("site_counters")
        .select("value")
        .eq("key", "downloads_baseline")
        .maybeSingle();
      return Boolean(data);
    },

    async countSiteDownloads(): Promise<number> {
      const { count } = await supabase
        .from("download_events")
        .select("*", { count: "exact", head: true });
      return count ?? 0;
    },

    async seedBaselineIfAbsent(value: number): Promise<void> {
      await supabase
        .from("site_counters")
        .upsert(
          { key: "downloads_baseline", value },
          { onConflict: "key", ignoreDuplicates: true }
        );
    },

    async insertDownloadEvent(event: {
      version: string;
      file_name: string | null;
      placement: DownloadPlacement;
      locale: "ar" | "en";
    }): Promise<boolean> {
      const { error } = await supabase.from("download_events").insert(event);
      if (error) {
        console.error("[/api/download] insert failed:", error.message);
        return false;
      }
      return true;
    },
  };
}
