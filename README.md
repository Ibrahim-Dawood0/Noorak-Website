# 🕊️ نُورَك — الموقع التعريفي الرسمي | Noorak Web

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

**Official bilingual (`AR` / `EN`) web portal, auto-matched multi-platform release router (`Android APK` + `Windows Desktop Beta`), SEO/GEO knowledge hubs, privacy charter, and maintainer console for [Noorak (`نُورَك`)](https://github.com/Ibrahim-Nasser0/islamic_app).**

🌐 **Live:** [noorak.vercel.app](https://noorak.vercel.app)

</div>

---

## ⚡ البدء السريع | Quick Start

```bash
# 1. الدخول إلى المشروع وتثبيت الحزم
cd islamic_app_landing
npm install

# 2. تهيئة متغيرات البيئة في .env.local (اختياري قبل ربط Supabase)
# راجع قسم متغيرات البيئة بالأسفل

# 3. تشغيل خادم التطوير
npm run dev
```

افتح `http://localhost:3000` (العربية افتراضياً على `/` دون بادئة، والإنجليزية على `/en`).

---

## ✨ أبرز قدرات البوابة | Key Capabilities

- **معاينة تفاعلية مزدوجة في Hero (`Mobile + Windows Desktop`)**: تتبدل تلقائياً بسلاسة بين هاتف الموبايل (`الرئيسية` / `متابعة الصلاة` / `شاشة القفل`) ومحاكاة تطبيق Windows (`v0.1.0-beta.1` — `Hero Cockpit` و`HeroDayArc` والجزيرة التفاعلية **`Sanctuary Deck v3`** بوضعياتها الثلاث).
- **بوابة تحميل ذكية حسب الجهاز (`Android` + `Windows Beta`)**:
  - تكتشف نظام التشغيل تلقائياً: زوار **Windows / Desktop** يظهر لهم إصدار **Windows Desktop (`v0.1.0-beta.1`)** مع إبقاء **رمز QR** مخصصاً لتحميل نسخة Android على الهاتف مباشرة.
  - زوار **Android** يتم توجيههم لحظياً إلى أخف نسخة APK مطابقة لمعمارية المعالج (`arm64-v8a` / `armeabi-v7a` / `x86_64` / `universal`) مع بصمة **`SHA-256`**.
- **سرد معماري وحركات تمرير GPU-Only**: قوائم مثبتة (`38/62`) في `#features` و`/features` و`/about` و`/privacy`، مسرح هاتف متزامن مع التمرير في `#tour` عبر 7 عوالم (تشمل عالم Windows Desktop)، وعمود زمني مضيء بالتمرير (`ScrollProgressSpine`) مع `ssrHidden = 0` لمحركات البحث.
- **تحسين SEO وGEO وASO**: دعم متكامل لمحركات البحث ونماذج الذكاء الاصطناعي عبر `sitemap.xml`، `robots.txt`، `llms.txt` بصيغة Markdown، بيانات JSON-LD ثنائية اللغة (`نُورَك` / `نورك` / `نور` / `Noorak`)، وصور OpenGraph عربية بخطوط Cairo المضمّنة محلياً.

---

## 🌐 الصفحات والمسارات | Routes & Endpoints

### الصفحات العامة (`src/app/[locale]/`)

| المسار (`AR` / `EN`) | الدور |
| :--- | :--- |
| `/` و `/en` | الصفحة الرئيسية: البطل المزدوج (`Mobile + Windows`)، المميزات (`7` ركائز)، معاينة الأذان والأذكار، الجولة (`7` عوالم)، الموثوقية (`OEM + Windows`)، التحميل المزدوج، الخط الزمني، الأسئلة، والملاحظات. |
| `/features` و `/en/features` | الدليل الشامل للمميزات الـ **16** (بما فيها Windows Desktop و`Sanctuary Deck v3`) مع تصفية وجدول مقارنة. |
| `/prayer-times-adhan` و `/en/prayer-times-adhan` | محور معرفي: مواقيت الصلاة، محرك الأذان فوق شاشة القفل، تنبيه ما قبل الأذان، القبلة، ونسخة Windows. |
| `/hadith-prophetic-sunnah` و `/en/hadith-prophetic-sunnah` | محور معرفي: مكتبة **16,674** حديثاً ببحث `FTS5`، تذكير الصلاة على النبي ﷺ، والأذكار والسبحة. |
| `/quran-islamic-tools` و `/en/quran-islamic-tools` | محور معرفي: المصحف العثماني (`114` سورة)، الوِرد اليومي، التقويم الهجري (`±4` أيام)، رمضان والعيد والزكاة. |
| `/guide` و `/en/guide` | دليل ضبط صلاحيات الأذان والبطارية وشاشة القفل لهواتف Android + إعدادات **Windows Desktop (Beta)**. |
| `/about` و `/en/about` | رسالة نُورَك (صدقة جارية)، الركائز الهندسية (`159` اختباراً عبر `41` مجموعة)، والمصادر الشرعية والتقنية. |
| `/privacy` و `/en/privacy` | **سياسة الخصوصية الموحّدة** (`com.ibrahimnasser.noorak`، انضباط الصلاحيات دون `USE_EXACT_ALARM`، وخصوصية Windows والويب). |
| `/admin` و `/admin/login` | لوحة تحكم المشرفين (الإحصائيات، الإصدارات، التنزيلات، الملاحظات، الإعلانات الشريطية، الفريق). |

### نقاط النهاية وملفات الاكتشاف (`src/app/`)

| المسار | الوظيفة |
| :--- | :--- |
| `GET /api/download` | توجيه فوري (`302`, `X-Robots-Tag: noindex`) لأخف APK حسب المعالج (`arm64-v8a` / `armeabi-v7a` / `x86_64` / `universal`) أو نسخة **Windows Beta** (`?platform=windows`) بدون حفظ IP أو Cookies. |
| `POST /api/feedback` | استقبال البلاغات والاقتراحات مع حماية `honeypot` و`idempotency_key` وتخزينها في Supabase (مع بديل GitHub Issues). |
| `/llms.txt` | ملف تعريفي متوافق مع معيار [llmstxt.org](https://llmstxt.org/) لمحركات الذكاء الاصطناعي (`25` رابط Markdown). |
| `/sitemap.xml` و `/robots.txt` | خريطة الموقع ثنائية اللغة (`16` رابطاً عاماً) وحجب مسارات الإدارة. |
| `/.well-known/*` | ملفات تحقق الروابط العميقة (`assetlinks.json` و`apple-app-site-association`). |

---

## 🏗️ هيكل المشروع | Project Structure

```text
islamic_app_landing/
├── DESIGN.md               # نظام التصميم المرجعي (Nocturnal Illuminated Sanctuary)
├── next.config.ts          # رؤوس الأمان (CSP, COOP, XFO, HSTS) + Accept-CH
├── public/
│   ├── audio/              # عينات الأذان المرجعية (islamweb.net)
│   ├── images/             # شعار نُورَك الرسمي
│   └── screenshots/        # لقطات شاشة اختيارية (src/config/screenshots.ts)
├── src/
│   ├── assets/fonts/       # خطوط Cairo OFL لتوليد صور OpenGraph العربية
│   ├── app/                # Next.js App Router ([locale], admin, api, llms.txt, sitemap, robots)
│   ├── components/         # أقسام الصفحة، HeroDesktopMockup، HeroPhone، MotionSanctuary، لوحة الإدارة
│   ├── config/             # site.ts، aso.ts (بيانات Play/App Store)، screenshots.ts
│   ├── data/               # بيانات إسلامية ومؤذنين للمعاينة (islamic-data.ts)
│   ├── lib/                # i18n، github-release، device-apk، format (تنسيق حتمي)، seo، supabase/
│   └── locales/{ar,en}/    # ملفات الترجمة المتطابقة (common, home, features, topics, about, guide, privacy, admin)
├── tests/
│   └── localization-keys.test.ts   # 24 اختباراً لتطابق ar/en وحدود ASO وتوجيه اللغات
├── supabase_schema.sql     # جداول Supabase الأساسية وسياسات RLS
├── supabase_feedback.sql   # تهيئة جدول البلاغات والمقترحات
└── package.json
```

---

## ⚙️ متغيرات البيئة | Configuration

أضف المتغيرات المطلوبة في `.env.local` (وفي **Vercel Environment Variables** عند النشر):

```env
NEXT_PUBLIC_SITE_URL=https://noorak.vercel.app
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_or_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

> ⚠️ احتفظ بـ `SUPABASE_SERVICE_ROLE_KEY` على الخادم فقط ولا تعرضه بأي متغير يبدأ بـ `NEXT_PUBLIC_`.

---

## 🧪 الفحص والتحقق | Verification

```bash
npm test        # تشغيل 24 اختباراً لتماثل ar/en وحدود ASO ومسارات اللغات
npm run lint    # فحص ESLint وقواعد React/Hooks
npm run build   # بناء نسخة الإنتاج وفحص TypeScript وجميع المسارات الثابتة والديناميكية
npm run start   # تشغيل نسخة الإنتاج محلياً
```

---

## 🤲 وقف خيري مفتوح المصدر

هذا الموقع جزء من منظومة **نُورَك (`Noorak`)** — مجاني تماماً دون إعلانات أو تتبع تجاري.
