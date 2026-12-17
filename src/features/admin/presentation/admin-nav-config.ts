import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Eye,
  GitBranch,
  Globe,
  KeyRound,
  LayoutDashboard,
  MessageSquare,
  Sliders,
  Users,
} from "lucide-react";
import type { AdminSectionId } from "@/features/admin/presentation/OverviewTab";

export interface NavItemConfig {
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
  badge?: number;
  badgeTone?: "gold" | "emerald" | "default";
}

export interface NavGroupConfig {
  index: string;
  title: string;
  items: NavItemConfig[];
}

export const VALID_ADMIN_TAB_IDS = new Set<AdminSectionId>([
  "overview",
  "visits",
  "feedback",
  "posts",
  "releases",
  "downloads",
  "notices",
  "seo",
  "settings",
  "logs",
  "team",
]);

export function buildAdminNavGroups(params: {
  isOwner: boolean;
  newFeedbackCount: number;
  postsCount: number;
  activeNoticesCount: number;
  releasesCount: number;
  logsCount: number;
}): NavGroupConfig[] {
  return [
    {
      index: "01",
      title: "القيادة والقياس",
      items: [
        { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
        { id: "visits", label: "الزيارات والمشاهدات", icon: Eye },
        { id: "downloads", label: "إحصائيات التحميل", icon: BarChart3 },
      ],
    },
    {
      index: "02",
      title: "المحتوى والجمهور",
      items: [
        {
          id: "feedback",
          label: "البلاغات والشكاوى",
          icon: MessageSquare,
          badge: params.newFeedbackCount > 0 ? params.newFeedbackCount : undefined,
          badgeTone: "gold",
        },
        {
          id: "posts",
          label: "المقالات والمدونة",
          icon: BookOpen,
          badge: params.postsCount > 0 ? params.postsCount : undefined,
        },
        {
          id: "notices",
          label: "شريط التنبيهات",
          icon: Bell,
          badge: params.activeNoticesCount > 0 ? params.activeNoticesCount : undefined,
          badgeTone: "emerald",
        },
      ],
    },
    {
      index: "03",
      title: "التوزيع والظهور",
      items: [
        {
          id: "releases",
          label: "Timeline الإصدارات",
          icon: GitBranch,
          badge: params.releasesCount > 0 ? params.releasesCount : undefined,
        },
        { id: "seo", label: "صحة الـ SEO والروابط", icon: Globe },
      ],
    },
    {
      index: "04",
      title: "الإدارة والأمان",
      items: [
        ...(params.isOwner
          ? [
              {
                id: "settings" as AdminSectionId,
                label: "إعدادات المتاجر والعداد",
                icon: Sliders,
              },
            ]
          : []),
        {
          id: "logs",
          label: "سجل النشاطات",
          icon: Activity,
          badge: params.logsCount > 0 ? params.logsCount : undefined,
        },
        {
          id: "team",
          label: params.isOwner ? "فريق الإدارة والحساب" : "تغيير كلمة المرور",
          icon: params.isOwner ? Users : KeyRound,
        },
      ],
    },
  ];
}
