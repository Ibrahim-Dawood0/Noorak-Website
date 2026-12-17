import { BlogPostItem } from "@/shared/domain/entities";

export const STARTER_BLOG_POSTS: ReadonlyArray<BlogPostItem> = [
  {
    id: "seed-fix-adhan-lockscreen",
    slug: "fix-adhan-lockscreen-xiaomi-samsung",
    category: "adhan_reliability",
    status: "published",
    title_ar: "حل مشكلة توقف الأذان على شاشة القفل في شاومي وسامسونج وهونر",
    title_en: "How to Fix Silent Adhan on Xiaomi, Samsung & Honor Lockscreens",
    excerpt_ar:
      "لماذا تمنع بعض هواتف أندرويد رنين الأذان عند قفل الشاشة؟ دليلك العملي لضبط البطارية ومنبه AlarmClock في دقائق لتطبيق نُورَك (نورك).",
    excerpt_en:
      "Why aggressive Android battery managers silence prayer alarms overnight, and how Noorak uses AlarmClock + simple one-time OEM toggles to ring reliably.",
    tldr_ar:
      "يتوقف الأذان في أغلب هواتف أندرويد بسبب قيود توفير البطارية (Doze / Autostart) وليس بسبب التطبيق نفسه. في تطبيق نُورَك (نورك) نعتمد على AlarmManager.setAlarmClock وقناة الصوت USAGE_ALARM؛ وعند تفعيل «بطارية غير مقيدة» و«التشغيل التلقائي» يصدح الأذان فوق شاشة القفل دون انقطاع حتى لو لم تفتح التطبيق لأسابيع.",
    tldr_en:
      "Silent Fajr Adhan is almost always caused by OEM battery killers rather than the app. Noorak pairs native AlarmManager.setAlarmClock with USAGE_ALARM audio focus—once you grant Unrestricted Battery and Autostart once, lockscreen Adhan rings reliably for weeks without opening the app.",
    content_md_ar: `## لماذا تنقطع أصوات الأذان بعد إغلاق الهاتف؟

تطبّق شركات تصنيع هواتف أندرويد الحديثة أنظمة صارمة لتوفير الطاقة توقف أي تطبيق يظل في الخلفية لعدة ساعات — خصوصاً بين وقت النوم وصلاة الفجر. وعندما يعتمد تطبيق الصلاة على إشعارات عادية فقط، يتم تأجيلها أو إسكاتها فور دخول الهاتف في وضع السكون العميق (Doze Mode).

## كيف يعالج تطبيق نُورَك (نورك) المشكلة هندسياً؟

- **حساب محلي يتجدد ذاتياً لمدة 14 يوماً:** يحسب التطبيق مواقيت الصلاة فلكياً عبر مكتبة \`adhan2\` داخل طبقة Kotlin الأصلية، ويجدّد الجدول يومياً عبر \`AlarmReplenishReceiver\` حتى لو لم تفتح التطبيق لأسابيع.
- **منبهات عالية الأولوية (\`AlarmManager.setAlarmClock\`):** نستخدم مسار المنبه الرسمي الذي يعطي وقت الصلاة أولوية قصوى تتجاوز القيود الاعتيادية.
- **قناة صوت مستقلة (\`AudioAttributes.USAGE_ALARM\`):** يصدح صوت المؤذن على قناة المنبهات فلا يختفي حتى لو خفضت صوت الوسائط أو المقاطع.

## خطوات الضبط السريعة حسب نوع هاتفك

1. **Xiaomi / Redmi / Poco (HyperOS & MIUI):** افتح معلومات التطبيق ← فعّل **التشغيل التلقائي (Autostart)** ← اختر **بلا قيود (No Restrictions)** للبطارية ← فعّل الظهور على شاشة القفل.
2. **Samsung (One UI):** افتح معلومات التطبيق ← البطارية ← اختر **غير مقيد (Unrestricted)** ← تأكد من إبقاء التطبيق خارج قائمة التطبيقات الخاملة.
3. **Honor / Huawei (MagicOS / EMUI):** الإعدادات ← التطبيقات ← تشغيل التطبيقات ← أوقف **الإدارة التلقائية** لتطبيق نُورَك وفعّل الخيارات الثلاثة يدوياً.

> يمكنك مراجعة خطوات كل شركة بالتفصيل وتجربة شاشة القفل مباشرة خلال 10 ثوانٍ من [دليل ضبط الأذان للهواتف](/guide) أو العودة [لصفحة الصلاة والأذان](/prayer-times-adhan).`,
    content_md_en: `## Why Android Silences Prayer Alarms Overnight

Modern Android skins aggressively freeze background apps between midnight and Fajr to preserve battery life. Prayer apps that rely on standard notification channels get deferred once the device enters deep Doze mode.

## How Noorak Solves Lockscreen Adhan Natively

- **Rolling 14-Day Native Scheduling:** Noorak computes astronomical timings locally using \`adhan2\` inside Kotlin and replenishes schedules automatically even if you do not open the app for weeks.
- **System AlarmClock Priority:** Every prayer uses \`AlarmManager.setAlarmClock\`, signaling to Android that it is a time-critical user alarm.
- **Isolated USAGE_ALARM Channel:** Playback stays audible even when media volume is turned down, paired with a lightweight (~12 MB) native lockscreen overlay.

## Quick One-Time Setup by Brand

1. **Xiaomi / Redmi (HyperOS & MIUI):** Open App Info -> enable **Autostart** -> set Battery Saver to **No restrictions** -> allow Show on Lock screen.
2. **Samsung (One UI):** App Info -> Battery -> select **Unrestricted** and keep Noorak out of Sleeping Apps.
3. **Honor / Huawei:** Settings -> Apps -> App Launch -> disable **Manage automatically** and toggle all three switches on manually.

> Follow exact menu labels for every phone brand on the [Adhan Setup Guide](/en/guide) or review the [Prayer Times & Adhan Hub](/en/prayer-times-adhan).`,
    seo_title_ar: "حل مشكلة توقف الأذان على شاشة القفل — دليل نورك",
    seo_title_en: "Fix Silent Lockscreen Adhan on Xiaomi & Samsung — Noorak",
    seo_description_ar:
      "حل نهائي لمشكلة عدم رنين الأذان على هواتف شاومي وسامسونج وهونر عند قفل الشاشة عبر AlarmClock وضبط البطارية في تطبيق نورك.",
    seo_description_en:
      "Learn why Android phones silence Adhan overnight and how to configure Xiaomi, Samsung, and Honor battery settings for Noorak's native lockscreen Adhan.",
    seo_keywords_ar: [
      "حل مشكلة توقف الأذان",
      "الأذان لا يعمل على شاشة القفل",
      "ضبط الأذان شاومي",
      "ضبط الأذان سامسونج",
      "تطبيق نورك",
    ],
    seo_keywords_en: [
      "fix silent adhan android",
      "xiaomi lockscreen adhan",
      "samsung unrestricted battery prayer app",
      "noorak alarmclock",
    ],
    faq_ar: [
      {
        q: "هل أحتاج لإعادة ضبط الأذان بعد إغلاق الهاتف وإعادة تشغيله؟",
        a: "لا؛ يلتقط مستقبل NativeBootReceiver إشارة إعادة التشغيل ويعيد جدولة منبهات الـ 14 يوماً القادمة تلقائياً فور فتح النظام.",
      },
      {
        q: "هل يعمل الأذان إذا كان الهاتف في وضع الصامت؟",
        a: "يعتمد تطبيق نُورَك على قناة USAGE_ALARM ويمكنك من الإعدادات اختيار احترام وضع عدم الإزعاج أو تشغيل منبه خفيف يوقظك لصلاة الفجر.",
      },
    ],
    faq_en: [
      {
        q: "Do I need to open Noorak after rebooting my phone?",
        a: "No. NativeBootReceiver automatically listens for device boot events and restores your 14-day prayer alarm schedule immediately.",
      },
      {
        q: "Does Adhan pause if my media volume is muted?",
        a: "No. Noorak routes playback through AudioAttributes.USAGE_ALARM so alarm audio stays independent from muted media or video volume.",
      },
    ],
    reading_minutes: 4,
    is_featured: true,
    published_at: "2026-12-10T08:00:00.000Z",
    created_at: "2026-12-10T08:00:00.000Z",
    updated_at: "2026-12-16T12:00:00.000Z",
  },
  {
    id: "seed-windows-desktop-island",
    slug: "noorak-windows-desktop-adhan-island",
    category: "desktop_windows",
    status: "published",
    title_ar: "برنامج مواقيت الصلاة والأذان للكمبيوتر ويندوز 10 و11 بدون نت",
    title_en: "Noorak for Windows 10/11: Offline Adhan App & Dynamic Island",
    excerpt_ar:
      "تعرّف على نسخة نُورَك التجريبية لسطح المكتب (Windows Beta) مع الجزيرة التفاعلية العلوية Sanctuary Deck v3 وصينية النظام بصفر استهلاك للمعالج.",
    excerpt_en:
      "Meet Noorak Windows Desktop Beta (v0.1.0-beta.1): a Win32/Direct2D floating Dynamic Island (Sanctuary Deck v3), Hero Cockpit, and System Tray at zero idle CPU.",
    tldr_ar:
      "يتيح إصدار نُورَك لسطح المكتب (Windows 10/11 Beta) متابعة مواقيت الصلاة، الأذان الصوتي، أذكار الصباح والمساء، والوِرد القرآني دون إنترنت أو إعلانات عبر نافذة Win32/Direct2D علوية غير خاطفة للتركيز (Sanctuary Deck v3) تعمل مع صينية النظام System Tray.",
    tldr_en:
      "Noorak Desktop Beta brings offline prayer times, Adhan alerts, timed Azkar, and Quran Wird to Windows 10/11 through a zero-idle Win32/Direct2D floating Dynamic Island (Sanctuary Deck v3) that never steals keyboard focus.",
    content_md_ar: `## برنامج أذان للكمبيوتر لا يشتتك عن العمل أو الدراسة

كثير من برامج المواقيت على الحاسوب تفتقر للتصميم الهادئ أو تفتح نوافذ مزعجة تقطع تركيزك أثناء البرمجة أو الاجتماعات. صُمّمت نسخة **نُورَك لسطح المكتب (\`v0.1.0-beta.1 Beta\`)** لتبقى حاضرة بهدوء تام.

## وضعيات الجزيرة التفاعلية (\`Sanctuary Deck v3\`)

- **Always Open Deck (لوحة القراءة الحرة):** نافذة علوية مضبّطة بخاصية \`WS_EX_NOACTIVATE\` تعرض أذكار الوقت الحالي والوِرد القرآني والمسبحة السريعة وزر «صلّيت ✓» دون خطف التركيز من نافذة عملك.
- **Slim Countdown Pill (شريط العدّاد المدمج):** كبسولة رفيعة تبرز اسم الصلاة القادمة ووقتها مع عدّاد ثابت العرض (\`HH:MM:SS\`) وفتح تلقائي ذكي أثناء الأذكار.
- **Mini Rub el-Hizb Orb (۞):** تصغر إلى أيقونة ربع الحزب المضيئة في زاوية الشاشة العلوية عند الحاجة لأقصى هدوء بصري.

## هندسة صفر استهلاك للموارد على Windows

1. **مؤقت C++ بتردد 1Hz:** يتم تحديث العدّاد مباشرة داخل Win32/Direct2D دون استدعاءات متكررة لجسر Flutter.
2. **تجميد ذكي تلقائي:** تتجمّد مؤقتات الواجهة تلقائياً عند قفل شاشة الكمبيوتر أو وضع السكون أو عند تشغيل الألعاب وبرامج ملء الشاشة.
3. **اختصارات سريعة:** استخدم \`Ctrl+Alt+N\` لطيّ/فتح الجزيرة، و\`Ctrl+Alt+S\` لتسبيحة فورية من أي مكان، مع التنقل داخل التطبيق بـ \`Ctrl+1..5\`.

> يمكنك معاينة الجزيرة التفاعلية مباشرة من المتصفح في [قسم شاشة القفل والجزيرة](/#lockscreen) أو تحميل النسخة التجريبية من [بوابة التحميل](/#download).`,
    content_md_en: `## A Prayer Companion for Windows That Never Steals Focus

Desktop prayer utilities often rely on dated popups that interrupt meetings or coding sessions. **Noorak Windows Beta (\`v0.1.0-beta.1\`)** sits calmly along the top edge of your monitor without taking window focus.

## Three Adaptive Island Modes (\`Sanctuary Deck v3\`)

- **Always Open Deck:** Built with \`WS_EX_NOACTIVATE\`, displaying timed Azkar, Daily Wird in bundled Amiri calligraphy, Quick Tasbeeh, and instant 'Prayed ✓' confirmation.
- **Slim Countdown Pill:** Compact status bar featuring the next prayer name, 12-hour time, and tabular \`HH:MM:SS\` countdown.
- **Mini Rub el-Hizb Orb (۞):** Collapses down to an illuminated geometric crest during deep work.

## Zero Idle CPU Architecture

1. **Local 1Hz C++ Ticker:** Renders via cached Direct2D/DirectWrite resources with zero per-second Flutter platform channel chatter.
2. **Automatic Freeze:** Halts UI timers automatically on workstation lock, sleep, or fullscreen apps.
3. **Global Shortcuts:** Toggle the island anytime with \`Ctrl+Alt+N\` or increment Tasbeeh with \`Ctrl+Alt+S\`.

> Test all three Dynamic Island modes directly in your browser on the [Lockscreen & Desktop Stage](/en#lockscreen) or download from the [Download Portal](/en#download).`,
    seo_title_ar: "برنامج أذان ومواقيت صلاة للكمبيوتر ويندوز — نورك",
    seo_title_en: "Noorak Windows Desktop Beta: Offline Adhan & Island",
    seo_description_ar:
      "حمّل برنامج نُورَك (نورك) للكمبيوتر Windows 10 و11 بدون نت: مواقيت الصلاة، الأذان، أذكار الصباح والمساء، والجزيرة التفاعلية Win32/Direct2D مجاناً.",
    seo_description_en:
      "Discover Noorak for Windows 10/11 Desktop Beta featuring Sanctuary Deck v3 Dynamic Island, offline prayer schedules, and System Tray alerts with zero ads.",
    seo_keywords_ar: [
      "برنامج أذان للكمبيوتر",
      "برنامج مواقيت الصلاة ويندوز 11",
      "تطبيق إسلامي للكمبيوتر بدون نت",
      "نورك ويندوز",
      "الجزيرة التفاعلية نورك",
    ],
    seo_keywords_en: [
      "windows 11 prayer times app",
      "offline adhan windows desktop",
      "noorak sanctuary deck v3",
      "islamic desktop dynamic island",
    ],
    faq_ar: [
      {
        q: "هل تسرق الجزيرة التفاعلية تركيز الماوس أو لوحة المفاتيح أثناء الكتابة؟",
        a: "لا؛ تعتمد نافذة الجزيرة في Windows على النمط الأصلي WS_EX_NOACTIVATE حتى تظل قراءتك وتنبيهاتك مرئية دون إخراجك من محرر النصوص أو المتصفح.",
      },
      {
        q: "هل يستهلك التطبيق بطارية اللابتوب في الخلفية؟",
        a: "تم تحسين المحرك ليعتمد على عدّاد C++ بتردد 1Hz وبوابة TickerMode لإيقاف الحركات عند التصغير في صينية النظام System Tray وعند قفل الشاشة.",
      },
    ],
    faq_en: [
      {
        q: "Does Sanctuary Deck v3 steal keyboard focus while I work?",
        a: "No. Its Win32 layered window uses WS_EX_NOACTIVATE so reading Azkar or viewing the countdown never pulls focus away from your active window.",
      },
      {
        q: "Does minimizing Noorak to the Windows System Tray save resources?",
        a: "Yes. UI tickers pause via TickerMode when minimized to tray, and the island's 1Hz C++ loop freezes automatically during sleep, lock, or fullscreen apps.",
      },
    ],
    reading_minutes: 4,
    is_featured: false,
    published_at: "2026-12-12T10:00:00.000Z",
    created_at: "2026-12-12T10:00:00.000Z",
    updated_at: "2026-12-16T12:00:00.000Z",
  },
  {
    id: "seed-quran-hadith-offline",
    slug: "uthmani-quran-and-hadith-offline",
    category: "quran_hadith",
    status: "published",
    title_ar: "قراءة المصحف العثماني والبحث في 16,674 حديثاً نبوياً بدون نت",
    title_en: "Offline Uthmani Quran & 16,674 Hadith FTS5 Search in Noorak",
    excerpt_ar:
      "كيف تضمن قراءة القرآن بالرسم العثماني بخط Amiri والوصول لصحيح البخاري ومسلم وبقية كتب السنة خلال ثوانٍ دون اتصال بالإنترنت أو إعلانات.",
    excerpt_en:
      "Read the complete 114-Surah Uthmani Mushaf in Amiri calligraphy and search 16,674 Hadiths offline via SQLite FTS5 with zero ads or font downloads.",
    tldr_ar:
      "يدمج تطبيق نُورَك (نورك) النص الكامل للمصحف الشريف (114 سورة و30 جزءاً) وخط Amiri العثماني محلياً بالكامل، بالإضافة إلى قاعدة بيانات مستقلة تضم 16,674 حديثاً نبوياً مفهرسة بمحرك SQLite FTS5 للبحث السريع بلا إنترنت وبلا أي إعلان يقطع تلاوتك.",
    tldr_en:
      "Noorak bundles all 114 Surahs in Uthmani script with offline Amiri typography alongside a standalone SQLite FTS5 library of 16,674 Prophetic Hadiths (Bukhari, Muslim, and classical collections) — searchable in milliseconds without internet.",
    content_md_ar: `## تلاوة بلا مقاطعة ولا تحميل صفحات أثناء القراءة

تطلب بعض التطبيقات اتصالاً دائماً لتحميل صور الصفحات أو الخطوط، وتضع إعلانات تجارية أسفل الآيات الكريمة. في **نُورَك**، صُمّم المصحف ليكون معك في السفر والطائرة وأماكن ضعف الشبكة:

- **114 سورة و30 جزءاً كاملة محلياً:** مع حفظ الإشارات المرجعية وموضع التلاوة في \`Drift SQLite\`.
- **متتبع الوِرد القرآني اليومي والختمة:** بطاقة تحريرية أنيقة في الشاشة الرئيسية تقيس نسبة ختمتك وتعيدك لآخر آية بلمسة واحدة.
- **سلامة النص العربي:** تظل آيات القرآن الكريم والأذكار والأحاديث النبوية بنصها العربي الأصيل دائماً حتى لو فعّلت واجهة التطبيق الإنجليزية.

## موسوعة 16,674 حديثاً بمحرك بحث FTS5

1. تضم قاعدة \`HadithCatalogDatabase\` أحاديث من **صحيح البخاري** و**صحيح مسلم** و**الأربعين النووية** و**رياض الصالحين** وأمهات كتب السنة.
2. يعالج محرك البحث \`FTS5\` التشكيل وتطابق الهمزات لتظهر النتائج فور الكتابة دون الحاجة لأي خادم سحابي.
3. تتكامل السنة النبوية مع تذكير دوري مخصص بـ **«صلِّ على محمد ﷺ» (+1)** بساعات هدوء محترمة لوقت نومك.

> استكشف التفاصيل الكاملة في [محور القرآن والأدوات الإسلامية](/quran-islamic-tools) و[محور السنة والحديث والأذكار](/hadith-prophetic-sunnah).`,
    content_md_en: `## Uninterrupted Uthmani Reading Anywhere

Many mobile Quran apps rely on remote page images or distract readers with ad banners. Noorak ships everything locally in clean vector typography:

- **All 114 Surahs & 30 Juz Offline:** Bundled Uthmani script rendered with local **Amiri** calligraphy and Drift SQLite bookmark persistence.
- **Daily Wird & Khatma Tracker:** Pick up right where you stopped from a calm editorial card on the home screen.
- **Protected Arabic Scripture:** Quranic verses, Azkar, and Hadith always remain in authentic Arabic script even in English interface mode.

## Instant SQLite FTS5 Search Across 16,674 Hadiths

1. Dedicated \`HadithCatalogDatabase\` indexing **Sahih al-Bukhari**, **Sahih Muslim**, **Nawawi's 40**, and **Riyad al-Salihin**.
2. Diacritic-normalized **FTS5** full-text indexing delivers instant search results without any remote API latency.
3. Paired with the configurable **'Salli Ala Muhammad ﷺ' (+1)** periodic reminder and Quiet Hours.

> Explore more inside the [Quran & Islamic Tools Hub](/en/quran-islamic-tools) and the [Hadith & Sunnah Hub](/en/hadith-prophetic-sunnah).`,
    seo_title_ar: "المصحف العثماني و16,674 حديثاً بدون نت — نورك",
    seo_title_en: "Offline Uthmani Quran & 16,674 Hadiths (FTS5) — Noorak",
    seo_description_ar:
      "اقرأ القرآن الكريم بالرسم العثماني بخط Amiri وابحث في 16,674 حديثاً من صحيح البخاري ومسلم ببحث FTS5 سريع بدون إنترنت أو إعلانات في تطبيق نورك.",
    seo_description_en:
      "Read the full 114-Surah Uthmani Quran offline and search 16,674 authentic Hadiths via local SQLite FTS5 in Noorak with zero ads or account required.",
    seo_keywords_ar: [
      "مصحف بدون نت وبدون اعلانات",
      "القرآن الكريم بالرسم العثماني",
      "موسوعة احاديث بدون نت",
      "صحيح البخاري ومسلم بدون نت",
      "تطبيق نورك للقرآن",
    ],
    seo_keywords_en: [
      "offline uthmani quran app",
      "ad free mushaf android",
      "16674 hadiths fts5 offline",
      "bukhari muslim offline search",
    ],
    faq_ar: [
      {
        q: "هل أحتاج لتحميل السور أو الصوتيات الإضافية للقراءة بعد التثبيت؟",
        a: "نص المصحف الكامل وخطوطه وقاعدة بيانات الـ 16,674 حديثاً والأذكار كلها مدمجة جاهزة داخل التطبيق مباشرة بعد التثبيت بلا أي تحميل إضافي.",
      },
      {
        q: "كيف أتابع ختمة القرآن اليومية داخل نُورَك؟",
        a: "حدّد هدف الصفحات اليومي في قسم الوِرد، وستظهر لك حلقة التقدم المئوية في الرئيسية وعلى شاشة سطح المكتب والجزيرة التفاعلية لتواصل من آخر صفحة.",
      },
    ],
    faq_en: [
      {
        q: "Do I need to download Mushaf pages or fonts after installing?",
        a: "No. The complete Uthmani script, Amiri/Cairo fonts, and 16,674-Hadith SQLite catalog ship ready to use immediately offline.",
      },
      {
        q: "Can I track my Daily Wird across Mobile and Desktop?",
        a: "Each platform keeps a calm, completely private local Khatma percentage ring and last-read bookmark stored securely in Drift SQLite.",
      },
    ],
    reading_minutes: 4,
    is_featured: false,
    published_at: "2026-12-14T09:00:00.000Z",
    created_at: "2026-12-14T09:00:00.000Z",
    updated_at: "2026-12-16T12:00:00.000Z",
  },
  {
    id: "seed-privacy-hijri-crescent",
    slug: "zero-tracking-privacy-and-hijri-crescent",
    category: "privacy_seasons",
    status: "published",
    title_ar: "لماذا بلا إعلانات أو تتبع؟ وضبط تحرّي الهلال ±4 أيام في التقويم الهجري",
    title_en: "Zero-Tracking Privacy & ±4 Days Hijri Crescent Adjustment",
    excerpt_ar:
      "ميثاق نُورَك (نورك) كصدقة جارية تحترم خصوصية موقعك الجغرافي، مع شرح ميزة تعديل بداية الشهر الهجري ±4 أيام لتتطابق مع الرؤية الشرعية لبلدك.",
    excerpt_en:
      "Why Noorak refuses ad SDKs and background GPS tracking, plus how ±4 days Hijri offset keeps Ramadan, Eid, and White Days aligned with your local moon sighting.",
    tldr_ar:
      "بُني تطبيق نُورَك (نورك) كصدقة جارية خالصة خالية من حزم التتبع والإعلانات ومن صلاحيات تتبع الموقع في الخلفية؛ كما يوفر التقويم الهجري إمكانية ضبط فارق الهلال من -4 إلى +4 أيام لتوافق الصيام والأيام البيض وبداية رمضان والعيد مع الرؤية الشرعية في بلدك.",
    tldr_en:
      "Built as a Sadaqah Jariyah, Noorak contains zero ad networks or background GPS tracking while offering a ±4 day Hijri crescent offset so Ramadan, Eid, and Ayyam al-Beed always match your local announcement.",
    content_md_ar: `## عبادتك أمانة لا تُباع لشبكات الإعلانات

اشتهرت في الأعوام الأخيرة قضايا بيع بيانات المواقع الجغرافية للمستخدمين داخل بعض تطبيقات المواقيت التجارية. لذا اعتمدنا في **نُورَك (\`com.ibrahimnasser.noorak\`)** مبادئ تقنية واضحة:

- **صفر إعلانات وحزم تتبع:** لا يضم التطبيق أي شبكة إعلانية أو حزمة تحليلات سلوكية.
- **الموقع الجغرافي عند الطلب فقط:** تُحفظ إحداثيات مدينتك محلياً لحساب المواقيت واتجاه القبلة، ولا يُستخدم الإنترنت إلا اختيارياً عندما تفتح خريطة المساجد القريبة (\`OpenStreetMap\`).
- **تطبيق مفتوح المصدر:** يمكنك مراجعة كود التطبيق ومطابقة بصمة \`SHA-256\` لملف التثبيت قبل التثبيت.

## لماذا يوفّر نُورَك تعديل الهلال من -4 إلى +4 أيام؟

تعتمد الحسابات الفلكية الثابتة مثل تقويم أم القرى على معادلة رياضية، وقد يتقدم إعلان بداية الشهر الهجري أو يتأخر يوماً أو يومين حسب الرؤية الشرعية للهلال في كل بلد.

1. افتح **التقويم الهجري** في نُورَك.
2. اضغط على زر **ضبط الهلال** وحدّد الإزاحة بين \`-4\` و\`+4\` أيام.
3. ينعكس التعديل فوراً على الشاشة الرئيسية، تنبيهات صيام **الأيام البيض (13-14-15)**، و**وضع رمضان وتكبيرات العيد**.

> راجع الميثاق الكامل للأذونات والبيانات في [سياسة الخصوصية](/privacy) وتعرّف على قصة التطبيق في [صفحة عن نُورَك](/about).`,
    content_md_en: `## Your Worship Data Should Never Be Monetized

Commercial prayer apps have repeatedly faced scrutiny for bundling third-party location brokers inside SDKs. **Noorak (\`com.ibrahimnasser.noorak\`)** takes the opposite stance:

- **Zero Ads & Trackers:** No ad SDKs, behavioral telemetry, or account walls.
- **Strict Least-Privilege Location:** Coordinates stay strictly on-device for astronomical prayer calculations and Qibla; network requests occur strictly on-demand inside the Nearby Mosques map (\`OpenStreetMap\`).
- **Full Open-Source & SHA-256 Verification:** Verify every release artifact against GitHub \`checksums.txt\`.

## Why ±4 Days Hijri Crescent Offset Matters

Astronomical calendar tables sometimes differ by a day or more from official moon sighting announcements in your region.

1. Open the **Hijri Calendar** screen in Noorak.
2. Adjust the **Crescent Offset** between \`-4\` and \`+4\` days.
3. Your home plaque, **Ayyam al-Beed** reminders, **Ramadan Mode**, and **Eid Takbeerat** stay seamlessly synchronized.

> Review our complete data disclosure inside the [Privacy Policy](/en/privacy) and [About Noorak](/en/about).`,
    seo_title_ar: "خصوصية تطبيق نورك وضبط تحرّي الهلال ±4 أيام",
    seo_title_en: "Zero-Tracking Privacy & Hijri ±4d Crescent Offset — Noorak",
    seo_description_ar:
      "لماذا يعمل تطبيق نُورَك (نورك) بلا إعلانات أو تتبع موقع في الخلفية، وكيف تضبط التقويم الهجري ±4 أيام للأيام البيض ورمضان والعيد حسب بلدك.",
    seo_description_en:
      "Learn how Noorak protects worship privacy with zero ads or GPS tracking, and how ±4 day Hijri crescent tuning keeps Ramadan and Ayyam al-Beed accurate.",
    seo_keywords_ar: [
      "تطبيق صلاة بدون إعلانات وتجسس",
      "تعديل التاريخ الهجري تحري الهلال",
      "حساب الأيام البيض ورمضان",
      "خصوصية تطبيق نورك",
    ],
    seo_keywords_en: [
      "privacy friendly prayer app",
      "hijri calendar moon sighting offset",
      "ad free islamic companion",
      "noorak privacy policy",
    ],
    faq_ar: [
      {
        q: "هل يتطلب تطبيق نُورَك إنشاء حساب أو بريد إلكتروني؟",
        a: "لا أبداً؛ يعمل التطبيق فور التثبيت دون تسجيل دخول، وتبقى كافة بيانات صلاتك وختمتك وأذكارك على جهازك فقط.",
      },
      {
        q: "هل يشمل التقويم الهجري حاسبة الزكاة ووضع رمضان؟",
        a: "نعم؛ تتكامل المواسم الإسلامية مع حاسبة الزكاة المحلية، إمساكية رمضان، منبهات السحور والوتر، وتكبيرات العيد بصوت الحرم المكي.",
      },
    ],
    faq_en: [
      {
        q: "Does Noorak require creating an account or signing in?",
        a: "Never. Everything runs offline locally on your phone or Windows PC without registration.",
      },
      {
        q: "Are Ramadan tools and Zakat calculation included offline?",
        a: "Yes. Noorak includes local Ramadan schedules, Suhoor/Taraweeh reminders, Makkah Eid Takbeerat, and an offline Zakat calculator.",
      },
    ],
    reading_minutes: 3,
    is_featured: false,
    published_at: "2026-12-15T11:00:00.000Z",
    created_at: "2026-12-15T11:00:00.000Z",
    updated_at: "2026-12-16T12:00:00.000Z",
  },
];
