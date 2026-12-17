import { redirect } from "next/navigation";
import { getAdminDashboardSnapshot } from "@/features/admin/infrastructure/supabase-admin-dashboard.repo";
import { AdminDashboardClient } from "@/features/admin/presentation/AdminDashboardClient";
import { hasServiceSupabaseEnv } from "@/shared/infra/supabase/env";
import { getAdminAuthStatus } from "@/shared/infra/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authResult = await getAdminAuthStatus();
  if (authResult.status === "unauthenticated") {
    redirect("/admin/login");
  }
  if (authResult.status === "not_admin") {
    redirect("/admin/login?error=not_admin");
  }

  const snapshot = await getAdminDashboardSnapshot(authResult);

  return (
    <AdminDashboardClient
      {...snapshot}
      currentUserId={authResult.admin.user_id}
      adminEmail={authResult.admin.email}
      adminRole={authResult.admin.role}
      hasServiceKey={hasServiceSupabaseEnv()}
    />
  );
}
