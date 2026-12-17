"use client";

import { FormEvent, useState } from "react";
import {
  Loader2,
  Monitor,
  Shield,
  Sliders,
  Smartphone,
  Terminal,
} from "lucide-react";
import { SANCTUARY_PRIMARY_CTA } from "@/shared/ui/GeometricMotifs";
import type { DynamicSiteSettings } from "@/shared/domain/entities";
import {
  ADMIN_FOCUS_RING,
  ADMIN_INPUT_CLASS,
  AdminPanel,
  ToastType,
} from "@/features/admin/presentation/AdminUi";

export function SettingsTab({
  settings,
  schemaMissing,
  onSettingsChange,
  onNotify,
}: {
  settings: DynamicSiteSettings;
  schemaMissing: boolean;
  onSettingsChange: (next: DynamicSiteSettings) => void;
  onNotify: (type: ToastType, message: string) => void;
}) {
  const [downloadsBaseline, setDownloadsBaseline] = useState(
    settings.downloadsBaseline !== null ? String(settings.downloadsBaseline) : ""
  );
  const [googlePlayUrl, setGooglePlayUrl] = useState(
    settings.googlePlayUrl ?? ""
  );
  const [appStoreUrl, setAppStoreUrl] = useState(settings.appStoreUrl ?? "");
  const [microsoftStoreUrl, setMicrosoftStoreUrl] = useState(
    settings.microsoftStoreUrl ?? ""
  );
  const [wingetCommand, setWingetCommand] = useState(
    settings.wingetCommand ?? ""
  );
  const [smartscreenHint, setSmartscreenHint] = useState(
    settings.windowsSmartscreenHint
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          downloads_baseline:
            downloadsBaseline.trim() === "" ? null : Number(downloadsBaseline),
          google_play_url: googlePlayUrl || null,
          app_store_url: appStoreUrl || null,
          microsoft_store_url: microsoftStoreUrl || null,
          winget_command: wingetCommand || null,
          windows_smartscreen_hint: smartscreenHint,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        onNotify("error", data.error ?? "تعذر حفظ الإعدادات.");
        return;
      }

      onSettingsChange({
        downloadsBaseline:
          downloadsBaseline.trim() === "" ? null : Number(downloadsBaseline),
        googlePlayUrl: googlePlayUrl.trim() || null,
        appStoreUrl: appStoreUrl.trim() || null,
        microsoftStoreUrl: microsoftStoreUrl.trim() || null,
        wingetCommand: wingetCommand.trim() || null,
        windowsSmartscreenHint: smartscreenHint,
      });
      onNotify("success", "تم حفظ إعدادات المنصات والمتاجر وتحديث الموقع.");
    } catch {
      onNotify("error", "تعذر الاتصال بالخادم.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {schemaMissing && (
        <div className="rounded-2xl border border-[#D8B467]/45 bg-[#1B160B] p-4 text-xs leading-relaxed text-[#F5DFA4]">
          جدول <code className="font-latin">public.site_settings</code> غير موجود
          بعد في Supabase. نفّذ قسم{" "}
          <code className="font-latin">8. Site Settings</code> من ملف{" "}
          <code className="font-latin">supabase_schema.sql</code> داخل Supabase
          SQL Editor.
        </div>
      )}

      <AdminPanel corners tone="surface">
      <form onSubmit={handleSubmit}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B467]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-4 w-4 text-[#D8B467]" />
            <h2 className="font-sacred text-xl font-bold text-[#F4EFE4]">
              إعدادات المتاجر، العداد، وتنبيه Windows
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/35 bg-[#D8B467]/10 px-2.5 py-1 text-[11px] font-bold text-[#F5DFA4]">
            <Shield className="h-3.5 w-3.5" />
            <span>صلاحية المالك فقط (Owner)</span>
          </span>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Baseline Counter */}
          <div className="rounded-xl border border-[#D8B467]/20 bg-[#07100D]/80 p-4">
            <label className="block text-xs font-bold text-[#F5DFA4]">
              رصيد التحميلات الابتدائي (downloads_baseline)
            </label>
            <p className="mt-1 text-[11px] leading-relaxed text-[#92A49B]">
              يُجمع تلقائياً مع نقرات الموقع اللحظية (
              <code className="font-latin">baseline + site_clicks</code>) لتفادي
              ازدواج الحساب أو انتظار كاش GitHub.
            </p>
            <input
              type="number"
              min={0}
              value={downloadsBaseline}
              onChange={(e) => setDownloadsBaseline(e.target.value)}
              placeholder="مثال: 150"
              className={`${ADMIN_INPUT_CLASS} font-latin mt-3 bg-[#0D1915]`}
            />
          </div>

          {/* Windows SmartScreen Helper Toggle */}
          <div className="rounded-xl border border-[#D8B467]/20 bg-[#07100D]/80 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#F5DFA4]">
                  <Monitor className="h-3.5 w-3.5 text-[#D8B467]" />
                  <span>إرشاد Windows SmartScreen / Edge</span>
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#92A49B]">
                  يظهر أسفل زر تحميل Windows ليشرح للزائر خطوتي{" "}
                  <code className="font-latin">Keep anyway</code> و
                  <code className="font-latin">Run anyway</code>. أوقفه فور تفعيل
                  توقيع SignPath أو النشر على Microsoft Store.
                </p>
              </div>
              <input
                type="checkbox"
                checked={smartscreenHint}
                onChange={(e) => setSmartscreenHint(e.target.checked)}
                aria-label="تفعيل إرشاد Windows SmartScreen"
                className={`mt-1 h-5 w-5 shrink-0 accent-[#1B5E4F] ${ADMIN_FOCUS_RING}`}
              />
            </div>
          </div>
        </div>

        {/* Store Links */}
        <div className="mt-5 rounded-xl border border-[#D8B467]/20 bg-[#07100D]/80 p-5">
          <h3 className="flex items-center gap-2 text-xs font-bold text-[#E5C67E]">
            <Smartphone className="h-3.5 w-3.5" />
            <span>روابط المتاجر الرسمية وحزمة WinGet (اترك الحقل فارغاً قبل الاعتماد)</span>
          </h3>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#CBD5CE]">
                رابط Google Play Store
              </label>
              <input
                dir="ltr"
                value={googlePlayUrl}
                onChange={(e) => setGooglePlayUrl(e.target.value)}
                placeholder="https://play.google.com/store/apps/details?id=com.ibrahimnasser.noorak"
                className={`${ADMIN_INPUT_CLASS} font-latin bg-[#0D1915] text-xs`}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#CBD5CE]">
                رابط Apple App Store
              </label>
              <input
                dir="ltr"
                value={appStoreUrl}
                onChange={(e) => setAppStoreUrl(e.target.value)}
                placeholder="https://apps.apple.com/app/id..."
                className={`${ADMIN_INPUT_CLASS} font-latin bg-[#0D1915] text-xs`}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#CBD5CE]">
                رابط Microsoft Store (Windows)
              </label>
              <input
                dir="ltr"
                value={microsoftStoreUrl}
                onChange={(e) => setMicrosoftStoreUrl(e.target.value)}
                placeholder="https://apps.microsoft.com/detail/..."
                className={`${ADMIN_INPUT_CLASS} font-latin bg-[#0D1915] text-xs`}
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-[#CBD5CE]">
                <Terminal className="h-3 w-3 text-[#8CD9C3]" />
                <span>أمر التثبيت الرسمي WinGet</span>
              </label>
              <input
                dir="ltr"
                value={wingetCommand}
                onChange={(e) => setWingetCommand(e.target.value)}
                placeholder="winget install Ibrahim-Nasser0.Noorak"
                className={`${ADMIN_INPUT_CLASS} font-latin bg-[#0D1915] text-xs`}
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-[#D8B467]/15 pt-4">
          <button
            type="submit"
            disabled={saving || schemaMissing}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold ${SANCTUARY_PRIMARY_CTA} ${ADMIN_FOCUS_RING} disabled:opacity-50`}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>حفظ الإعدادات وتحديث الموقع</span>
          </button>
        </div>
      </form>
      </AdminPanel>
    </div>
  );
}
