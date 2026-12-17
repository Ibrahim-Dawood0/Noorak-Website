"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
} from "@/shared/ui/GeometricMotifs";
import { ADMIN_FOCUS_RING, ADMIN_INPUT_CLASS } from "./AdminUi";
import { createSupabaseBrowserClient } from "@/shared/infra/supabase/client";
import { hasPublicSupabaseEnv } from "@/shared/infra/supabase/env";

const NOT_ADMIN_MESSAGE =
  "هذا الحساب غير مصرّح له بالدخول إلى لوحة الإدارة. يجب أن يكون البريد مضافاً في جدول admin_users.";

export function AdminLoginForm({
  initialNotAdmin,
}: {
  initialNotAdmin?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialNotAdmin ? NOT_ADMIN_MESSAGE : null
  );
  const [isNotAdminError, setIsNotAdminError] = useState(Boolean(initialNotAdmin));
  const isEnvConfigured = hasPublicSupabaseEnv();

  useEffect(() => {
    if (!initialNotAdmin) return;
    // Clear any lingering non-admin session so the user can sign in with an admin account cleanly
    try {
      const supabase = createSupabaseBrowserClient();
      void supabase.auth.signOut();
    } catch {
      // Ignore if env is missing
    }
  }, [initialNotAdmin]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setIsNotAdminError(false);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError || !signInData?.user) {
        let msg = "بيانات الدخول غير صحيحة.";
        const rawErr = (signInError?.message || "").toLowerCase();
        if (rawErr.includes("email not confirmed")) {
          msg = "البريد الإلكتروني غير مفعّل في Supabase Auth. يرجى تفعيله من لوحة التحكم (Authentication -> Users).";
        } else if (rawErr.includes("invalid login credentials")) {
          msg = "بيانات الدخول (البريد الإلكتروني أو كلمة المرور) غير صحيحة.";
        } else if (signInError?.message) {
          msg = `خطأ أثناء تسجيل الدخول: ${signInError.message}`;
        }
        setError(msg);
        setLoading(false);
        return;
      }

      const { data: adminRecord, error: adminCheckError } = await supabase
        .from("admin_users")
        .select("user_id, role")
        .eq("user_id", signInData.user.id)
        .maybeSingle();

      if (adminCheckError || !adminRecord) {
        await supabase.auth.signOut();
        setIsNotAdminError(true);
        setError(
          `الحساب (${signInData.user.email ?? email.trim()}) ليس من مشرفي الموقع (غير مسجّل كـ Admin في admin_users).`
        );
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (err: unknown) {
      console.error("Admin login error:", err);
      const rawMsg = err instanceof Error ? err.message : String(err);
      if (
        rawMsg.includes("متغيرات البيئة") ||
        rawMsg.includes("NEXT_PUBLIC") ||
        rawMsg.includes("Missing environment variables")
      ) {
        setError(
          "تعذر الاتصال بـ Supabase: متغيرات البيئة غير مدمجة في هذا الـ Build على السيرفر. تأكد من إضافة NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY في إعدادات الاستضافة (Vercel) ثم عمل Redeploy للمشروع."
        );
      } else {
        setError(`تعذر الاتصال بـ Supabase: ${rawMsg}`);
      }
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07100D] px-5 py-12">
      <div className="pointer-events-none fixed inset-0 text-[#D8B467]">
        <OctagramPatternOverlay />
      </div>

      <div className="relative z-10 grid w-full max-w-5xl items-stretch gap-6 lg:grid-cols-12">
        {/* 01 Architectural Sanctuary Briefing (7 cols on Desktop) */}
        <section className="relative hidden flex-col justify-between overflow-hidden rounded-2xl border border-[#D8B467]/25 bg-gradient-to-br from-[#0F231C] via-[#0B1914] to-[#060E0B] p-8 lg:col-span-7 lg:flex">
          <ManuscriptCorners />
          <div>
            <div className="inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#07100D]/80 px-3 py-1 text-[11px] font-bold text-[#F5DFA4]">
              <RubElHizbMark className="h-3 w-3" />
              <span>بوابة إدارة نُورَك — NOORAK COMMAND</span>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#D8B467]/45 bg-[#07100D] p-1">
                <Image
                  src="/images/app_logo.png"
                  alt="نُورَك"
                  width={56}
                  height={56}
                  className="h-full w-full rounded-lg object-cover"
                />
              </div>
              <div>
                <h2 className="font-sacred text-3xl font-bold leading-snug text-[#F4EFE4]">
                  مركز إدارة الصدقة الجارية
                </h2>
                <p className="mt-1 text-xs text-[#92A49B]">
                  متابعة الزيارات المجهولة، مراجعة البلاغات، نشر مقالات المدونة، وتحديث سجل الإصدارات.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 divide-y divide-[#D8B467]/12 rounded-xl border border-[#D8B467]/20 bg-[#07100D]/75">
            <div className="flex items-start gap-3 px-4 py-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8CD9C3]" />
              <div>
                <p className="text-xs font-bold text-[#F2EFE9]">صلاحيات مقيدة بـ RLS</p>
                <p className="mt-0.5 text-[11px] text-[#8EA298]">
                  التحقق يتم عبر الجلسة وجدول <code className="font-latin text-[#E5C67E]">admin_users</code> بأدوار Owner وAdmin.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 px-4 py-3.5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B467]" />
              <div>
                <p className="text-xs font-bold text-[#F2EFE9]">مسار غير مفهرس (No-Index)</p>
                <p className="mt-0.5 text-[11px] text-[#8EA298]">
                  مسار الإدارة معزول عن محركات البحث، وكوكيز الجلسة تقتصر على المشرفين المصرح لهم.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 02 Login Form Vessel (5 cols on Desktop) */}
        <section className="relative flex flex-col justify-center overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-[#0D1915] p-6 shadow-2xl sm:p-8 lg:col-span-5">
          <ManuscriptCorners />

          <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
            <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-[#D8B467]/50 bg-[#07100D] p-1 lg:hidden">
              <Image
                src="/images/app_logo.png"
                alt="نُورَك"
                width={48}
                height={48}
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#D8B467] lg:mt-0">
              <RubElHizbMark className="h-3 w-3" />
              <span>لوحة إدارة نُورَك</span>
            </div>
            <h1 className="font-sacred mt-1.5 text-2xl font-bold text-[#F4EFE4] sm:text-3xl">
              تسجيل دخول المشرف
            </h1>
            <p className="mt-1 text-xs text-[#92A49B]">
              الدخول مقصور على الحسابات المسجلة في جدول{" "}
              <code className="font-latin text-[#E5C67E]">admin_users</code>
            </p>
          </div>

          {!isEnvConfigured && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FDE68A]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
              <div className="space-y-1 text-start">
                <p className="font-bold text-[#FCD34D]">
                  تنبيه: مفاتيح Supabase غير متوفرة في هذا الـ Build
                </p>
                <p className="text-[11px] leading-relaxed text-[#FDE68A]/90">
                  في منصة الاستضافة (Vercel)، يجب إضافة{" "}
                  <code className="font-latin text-[#F5DFA4]">NEXT_PUBLIC_SUPABASE_URL</code> و{" "}
                  <code className="font-latin text-[#F5DFA4]">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{" "}
                  ثم الضغط على <strong>Redeploy</strong> لتضمينها في كود المتصفح.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-[#F2EFE9]"
              >
                البريد الإلكتروني
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className={`${ADMIN_INPUT_CLASS} font-latin`}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-[#F2EFE9]"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${ADMIN_INPUT_CLASS} font-latin pe-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className={`absolute inset-y-0 end-1 my-auto flex h-9 w-9 items-center justify-center rounded-lg text-[#92A49B] hover:text-[#F5DFA4] ${ADMIN_FOCUS_RING}`}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                  isNotAdminError
                    ? "border-[#F59E0B]/45 bg-[#F59E0B]/10 text-[#FDE68A]"
                    : "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]"
                }`}
              >
                {isNotAdminError ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-60 ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING}`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#F2D184]" />
              ) : (
                <Lock className="h-4 w-4 text-[#F2D184]" />
              )}
              <span>{loading ? "جاري التحقق..." : "دخول لوحة التحكم"}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#D8B467]/12 pt-5 text-center">
            <Link
              href="/"
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs text-[#92A49B] transition-colors hover:text-[#E5C67E] ${ADMIN_FOCUS_RING}`}
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة إلى الصفحة الرئيسية</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
