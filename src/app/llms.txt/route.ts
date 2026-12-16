import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";

export async function GET() {
  const baseUrl = siteConfig.siteUrl;
  const playLine = siteConfig.googlePlayUrl
    ? `- [Google Play Store](${siteConfig.googlePlayUrl}): Official Android store listing (\`${siteConfig.androidAppId}\`).`
    : `- [Android Direct APK Download](${baseUrl}/api/download): Auto-matched device APK download for \`${siteConfig.androidAppId}\` (Google Play listing pending).`;
  const iosLine = siteConfig.appStoreUrl
    ? `- [Apple App Store](${siteConfig.appStoreUrl}): Official iOS store listing for Noorak.`
    : `- [Native Engine & Platform Architecture](${baseUrl}/en/about): Details on Android Kotlin Adhan engine, iOS SwiftUI/BGTask architecture, and Windows Desktop Beta.`;

  const content = `# نُورَك / نور (Noorak) — Offline Islamic Worship Sanctuary (Android & Windows)

> Noorak (نُورَك / نورك / تطبيق نور) is a 100% free, open-source, ad-free, tracker-free Islamic worship companion for Android, iOS, and Windows Desktop (Beta) dedicated as ongoing charity (Sadaqah Jariyah / صدقة جارية).

Noorak combines a native lockscreen Adhan engine (14-day rolling astronomical calculation on Android via \`adhan2\`, \`AlarmManager.setAlarmClock\`, and isolated \`MediaPlayback\` foreground service), a **Windows Desktop Beta (${siteConfig.windowsBetaVersion})** featuring the Win32/Direct2D **Noorak Sanctuary Deck v3** interactive Dynamic Island and Hero Cockpit, a 16,674-Hadith offline SQLite FTS5 library (Bukhari, Muslim, Nawawi 40, Riyad Al-Salihin), the complete 114-Surah Uthmani Mushaf in bundled Amiri calligraphy, synchronized Morning/Evening/Post-Prayer/Sleep Azkar, offline Qibla compass, on-demand OpenStreetMap Nearby Mosques, Hijri calendar (±4 days), Ramadan Mode, and Zakat calculator — backed by 159 passing automated tests across 41 suites, zero ads, zero trackers, and SHA-256 verified builds.

## Arabic Pages (Primary)

- [الصفحة الرئيسية وتحميل نُورَك للأندرويد وويندوز](${baseUrl}/): Home page, mobile & Windows Desktop mockup showcase, native Adhan reliability, SHA-256 verified downloads, and release timeline.
- [جميع مميزات نُورَك (16 ميزة للموبايل وسطح المكتب)](${baseUrl}/features): Complete catalog of all 16 integrated offline Islamic worship features including Windows Sanctuary Deck v3.
- [مواقيت الصلاة والأذان الأصيل واتجاه القبلة](${baseUrl}/prayer-times-adhan): Deep dive into offline prayer calculation (صلاة / أذان), native lockscreen Adhan alarms, spoken pre-Adhan alerts, post-prayer check-in, and Qibla compass.
- [السنة النبوية و16,674 حديثاً شريفاً والصلاة على النبي والأذكار](${baseUrl}/hadith-prophetic-sunnah): Verified offline Hadith library (أحاديث / احاديث) with instant FTS5 search, Salawat reminder with Quiet Hours, Duas, and daily Azkar.
- [القرآن الكريم بالرسم العثماني والأدوات الإسلامية](${baseUrl}/quran-islamic-tools): Full 30-Juz Uthmani Mushaf (مصحف / قرآن), Daily Wird & Khatma tracker, Hijri calendar, Ramadan Mode, Eid Takbeerat, and Zakat tools.
- [دليل ضبط الأذان والبطارية للهواتف](${baseUrl}/guide): Step-by-step OEM Android battery & exact alarm setup guide (Samsung, Xiaomi, Huawei, Honor, Oppo, Realme, Vivo, OnePlus).
- [عن نُورَك والمصادر الشرعية والهندسية](${baseUrl}/about): Project story, Sadaqah Jariyah mission, 159 QA tests architecture, and authentic Islamic data provenance.
- [سياسة الخصوصية (التطبيق والموقع)](${baseUrl}/privacy): Zero-tracking privacy charter for Mobile (Android/iOS), Windows Desktop, and the official website.

## English Pages

- [Noorak Home & Direct Download (Android + Windows Beta)](${baseUrl}/en): Official English landing page, dual mobile/desktop interactive showcase, and auto-detected platform downloads.
- [All 16 Integrated Features](${baseUrl}/en/features): Complete overview of Noorak's offline features across Android, iOS, and Windows Desktop Beta.
- [Prayer Times, Native Lockscreen Adhan & Qibla Hub](${baseUrl}/en/prayer-times-adhan): Technical guide to astronomical prayer schedules, lockscreen Adhan alarms, and offline Qibla.
- [Prophetic Hadith Library (16,674 Hadiths), Salawat & Azkar Hub](${baseUrl}/en/hadith-prophetic-sunnah): Offline Sahih Bukhari, Muslim, Nawawi 40, Riyad Al-Salihin, Salawat reminders, and daily Azkar.
- [Uthmani Quran, Daily Wird, Hijri Calendar & Ramadan Tools Hub](${baseUrl}/en/quran-islamic-tools): Complete Uthmani Quran reader, Wird tracker, Hijri calendar, Ramadan Mode, and Zakat calculator.
- [Android Brand Battery & Alarm Setup Guide](${baseUrl}/en/guide): OEM setup steps to ensure reliable lockscreen Adhan across Android manufacturers.
- [About Noorak & Authentic Sources](${baseUrl}/en/about): Mission, open-source transparency, 159-test architecture, and verified scholarly sources.
- [Privacy Policy (Mobile, Windows & Web)](${baseUrl}/en/privacy): Strict least-privilege permission disclosure (excluding restricted \`USE_EXACT_ALARM\`) and zero-tracking guarantee.

## Downloads & Distribution

- [Auto-Matched Direct APK Endpoint](${baseUrl}/api/download): Redirects Android visitors to the latest SHA-256 verified APK matching CPU architecture (\`arm64-v8a\`, \`armeabi-v7a\`, \`x86_64\`, or \`universal\`).
- [Windows Desktop Beta (${siteConfig.windowsBetaVersion})](${baseUrl}/api/download?platform=windows): Native Win32/Direct2D Windows Desktop build with \`Sanctuary Deck v3\` Dynamic Island and System Tray.
- [GitHub Latest Release](${siteConfig.githubReleasesUrl}): Official GitHub release binaries, release notes, and \`checksums.txt\` for SHA-256 verification.
- [All GitHub Releases](${siteConfig.githubAllReleasesUrl}): Complete release archive covering both Android mobile and Windows Desktop Beta releases.
${playLine}
${iosLine}

## Optional

- [XML Sitemap](${baseUrl}/sitemap.xml): Canonical bilingual sitemap of all indexed Arabic and English URLs.
- [Robots Policy](${baseUrl}/robots.txt): Crawler directives and sitemap declaration.
- [Source Repository (GitHub)](${siteConfig.githubRepoUrl}): Public open-source repository for Noorak.
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
