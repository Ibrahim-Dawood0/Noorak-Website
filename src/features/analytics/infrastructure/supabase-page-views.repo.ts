import { createSupabaseServiceClient } from "@/shared/infra/supabase/server";
import type {
  NewPageView,
  PageViewsRepository,
} from "../domain/analytics-rules";

export const supabasePageViewsRepository: PageViewsRepository = {
  async insertPageView(view: NewPageView): Promise<"inserted" | "stateless"> {
    const supabase = createSupabaseServiceClient();
    if (!supabase) {
      return "stateless";
    }

    try {
      await supabase.from("page_views").insert(view);
    } catch {
      // Non-blocking: analytics must never disrupt page experience
    }

    return "inserted";
  },
};
