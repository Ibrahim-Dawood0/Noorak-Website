import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { getPublishedBlogPosts } from "@/features/blog/infrastructure/supabase-blog.repo";

export const revalidate = 60;

export async function GET() {
  const baseUrl = siteConfig.siteUrl;
  const posts = await getPublishedBlogPosts();
  const playLine = siteConfig.googlePlayUrl
    ? `- [Google Play Store](${siteConfig.googlePlayUrl}): Official Android store listing (\`${siteConfig.androidAppId}\`).`
    : `- [Android Direct APK Download](${baseUrl}/api/download): Auto-matched device APK download for \`${siteConfig.androidAppId}\` (Google Play listing pending).`;
  const iosLine = siteConfig.appStoreUrl
    ? `- [Apple App Store](${siteConfig.appStoreUrl}): Official iOS store listing for Noorak.`
    : `- [Native Engine & Platform Architecture](${baseUrl}/en/about): Details on Android Kotlin Adhan engine, iOS SwiftUI/BGTask architecture, and Windows Desktop Beta.`;

  const content = `# نُورَك / نورك (Noorak) — Offline Islamic Worship Sanctuary (Android & Windows)

> Noorak (نُورَك / نورك / تطبيق نور) is a 100% free, open-source, ad-free, tracker-free Islamic worship companion for Android, iOS, and Windows Desktop (Beta) dedicated as ongoing charity (Sadaqah Jariyah / صدقة جارية).

تطبيق نُورَك (نورك) هو تطبيق إسلامي مجاني ومفتوح المصدر يعمل بدون نت وبلا إعلانات أو تتبع على أندرويد وآيفون وويندوز: يقدّم مواقيت الصلاة الفلكية الدقيقة، أذاناً أصلياً فوق شاشة القفل، المصحف الشريف بالرسم العثماني (114 سورة)، موسوعة 16,674 حديثاً نبوياً ببحث فوري، أذكار الصباح والمساء والنوم والاستيقاظ، بوصلة القبلة، التقويم الهجري (±4 أيام)، وضع رمضان والزكاة، وإصدار Windows التجريبي (${siteConfig.windowsBetaVersion}) بالجزيرة التفاعلية (Sanctuary Deck v3).

Noorak combines a native lockscreen Adhan engine (14-day rolling astronomical calculation on Android via \`adhan2\`, \`AlarmManager.setAlarmClock\`, and isolated \`MediaPlayback\` foreground service), a **Windows Desktop Beta (${siteConfig.windowsBetaVersion})** featuring the Win32/Direct2D **Noorak Sanctuary Deck v3** interactive Dynamic Island and Hero Cockpit, a 16,674-Hadith offline SQLite FTS5 library (Bukhari, Muslim, Nawawi 40, Riyad Al-Salihin), the complete 114-Surah Uthmani Mushaf in bundled Amiri calligraphy, synchronized Morning/Evening/Post-Prayer/Sleep Azkar, offline Qibla compass, on-demand OpenStreetMap Nearby Mosques, Hijri calendar (±4 days), Ramadan Mode, and Zakat calculator — backed by 159 passing automated tests across 41 suites, zero ads, zero trackers, and SHA-256 verified builds.

## Arabic Pages (Primary)

- [الصفحة الرئيسية وتحميل تطبيق نورك للأندرويد وويندوز](${baseUrl}/): معاينة الموبايل والكمبيوتر وتحميل نُورَك (نورك) APK ونسخة Windows Beta الموثقة بصمة SHA-256 — Home page, dual showcase, native Adhan reliability, and verified downloads.
- [جميع مميزات تطبيق نورك (16 ميزة للموبايل وسطح المكتب)](${baseUrl}/features): دليل المميزات الكاملة لمواقيت الصلاة والأذان والقرآن والحديث والجزيرة التفاعلية — Complete catalog of all 16 integrated offline features.
- [مقالات وأدلة تطبيق نورك](${baseUrl}/blog): أدلة عملية لحل توقف الأذان، برنامج نُورَك لويندوز، المصحف والحديث بلا نت، والخصوصية — Practical guides covering Adhan reliability, Windows Desktop, Quran/Hadith, and privacy.
- [مواقيت الصلاة والأذان الأصيل واتجاه القبلة بدون نت](${baseUrl}/prayer-times-adhan): مواقيت الصلاة، الأذان فوق شاشة القفل، تنبيه ما قبل الأذان، متابعة «صلّيت ✓»، وبوصلة القبلة — Offline prayer calculation, native lockscreen Adhan, and Qibla compass.
- [السنة النبوية و16,674 حديثاً شريفاً والصلاة على النبي والأذكار](${baseUrl}/hadith-prophetic-sunnah): صحيح البخاري ومسلم والأربعين النووية ببحث FTS5 بدون نت وتذكير «صلِّ على محمد ﷺ» وحصن المسلم — Verified offline Hadith library, Salawat reminder, and daily Azkar.
- [القرآن الكريم بالرسم العثماني والأدوات الإسلامية](${baseUrl}/quran-islamic-tools): المصحف الشريف 114 سورة بخط Amiri، متتبع الوِرد والختمة، التقويم الهجري ±4 أيام، رمضان والزكاة — Uthmani Mushaf, Wird tracker, Hijri calendar, Ramadan Mode, and Zakat.
- [حل مشكلة توقف الأذان — دليل ضبط الهواتف وويندوز](${baseUrl}/guide): خطوات ضبط البطارية والمنبهات الدقيقة لهواتف شاومي وسامسونج وهونر وهواوي وأوبو وويندوز — OEM battery & exact alarm setup guide.
- [عن تطبيق نورك والمصادر الشرعية والهندسية](${baseUrl}/about): قصة الوقف الرقمي (صدقة جارية)، 159 اختبار جودة، وتوثيق المصادر الشرعية والحديثية — Project mission, Sadaqah Jariyah, and scholarly sources.
- [سياسة الخصوصية لتطبيق نورك والموقع الرسمي](${baseUrl}/privacy): ميثاق انعدام الإعلانات والتتبع وتوضيح أذونات الأندرويد وويندوز والويب — Zero-tracking privacy charter for Mobile, Windows, and Web.

## English Pages

- [Noorak Home & Direct Download (Android + Windows Beta)](${baseUrl}/en): Official English landing page, dual mobile/desktop interactive showcase, and auto-detected platform downloads.
- [All 16 Integrated Features](${baseUrl}/en/features): Complete overview of Noorak's offline features across Android, iOS, and Windows Desktop Beta.
- [Prayer Times, Native Lockscreen Adhan & Qibla Hub](${baseUrl}/en/prayer-times-adhan): Technical guide to astronomical prayer schedules, lockscreen Adhan alarms, and offline Qibla.
- [Prophetic Hadith Library (16,674 Hadiths), Salawat & Azkar Hub](${baseUrl}/en/hadith-prophetic-sunnah): Offline Sahih Bukhari, Muslim, Nawawi 40, Riyad Al-Salihin, Salawat reminders, and daily Azkar.
- [Uthmani Quran, Daily Wird, Hijri Calendar & Ramadan Tools Hub](${baseUrl}/en/quran-islamic-tools): Complete Uthmani Quran reader, Wird tracker, Hijri calendar, Ramadan Mode, and Zakat calculator.
- [Android Brand Battery & Alarm Setup Guide](${baseUrl}/en/guide): OEM setup steps to ensure reliable lockscreen Adhan across Android manufacturers.
- [About Noorak & Authentic Sources](${baseUrl}/en/about): Mission, open-source transparency, 159-test architecture, and verified scholarly sources.
- [Privacy Policy (Mobile, Windows & Web)](${baseUrl}/en/privacy): Strict least-privilege permission disclosure (excluding restricted \`USE_EXACT_ALARM\`) and zero-tracking guarantee.

## Guides & Articles (/blog)

${posts
  .map(
    (post) =>
      `- [${post.title_ar}](${baseUrl}/blog/${post.slug}): ${post.excerpt_ar}${post.title_en ? ` | ${post.title_en}` : ""}`
  )
  .join("\n")}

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
