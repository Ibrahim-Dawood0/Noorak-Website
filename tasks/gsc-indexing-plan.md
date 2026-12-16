# خطة فهرسة ومتابعة الظهور في البحث — نُورَك (نورك)

> **تاريخ الإنشاء:** 2026-12-16  
> **الهدف:** استكمال طلبات الفهرسة في Google Search Console بعد تجدّد الحد اليومي (خلال 24 ساعة)، وفحص الصفحتين غير المفهرستين، وربط محركات البحث الإضافية.  
> **تلميح الاستخدام:** هذا الملف بامتداد `.md` (Markdown) ليدعم مربعات الاختيار التفاعلية `- [ ]` داخل المحرر والمعاينة (`Ctrl+Shift+V`) وعلى GitHub مباشرة.

---

## 0. ما تم إنجازه اليوم (2026-12-16)
- [x] تحديث الـ `<h1>` والعناوين (`50–60` حرفاً) وإضافة الاسم بدون تشكيل (`نورك`) و`SoftwareApplication` JSON-LD للكمبيوتر وتحديث `llms.txt`.
- [x] إضافة **GitHub Topics** ورابط الموقع في خانة **About** بمستودعي الموقع والتطبيق.
- [ ] التأكد من رفع آخر تعديلات الكود (`git push`) وانتظار اكتمال النشر (`Ready`) على Vercel.

---

## 1. مهام غداً (بعد تجدّد الحد اليومي لـ Google Search Console — ~24 ساعة)

### أ) التحقق من Sitemap وفحص الروابط العربية الأساسية
- [ ] افتح [Google Search Console](https://search.google.com/search-console) ← **ملفات Sitemap** وتأكد أن `https://noorak.vercel.app/sitemap.xml` حالته **نجح** ويعرض `16` عنوان URL.
- [ ] افحص الروابط التالية (اضغط **طلب الفهرسة** لأي رابط لم تطلبه اليوم أو يحتاج إعادة فهرسة بعد آخر Deploy):
  - [ ] `https://noorak.vercel.app/` (الرئيسية — الأهم)
  - [ ] `https://noorak.vercel.app/prayer-times-adhan` (محور الصلاة والأذان والقبلة)
  - [ ] `https://noorak.vercel.app/hadith-prophetic-sunnah` (محور الأحاديث والأذكار والصلاة على النبي ﷺ)
  - [ ] `https://noorak.vercel.app/quran-islamic-tools` (محور القرآن الكريم والهجري ورمضان والزكاة)
  - [ ] `https://noorak.vercel.app/features` (كتالوج الـ 16 ميزة)

### ب) استكمال بقية الصفحات العربية (إذا سمح الحد اليومي، وإلا ترحّل لليوم الذي يليه)
- [ ] `https://noorak.vercel.app/guide` (دليل ضبط الأذان لهواتف أندرويد وويندوز)
- [ ] `https://noorak.vercel.app/about` (عن نورك والمصادر الشرعية)
- [ ] `https://noorak.vercel.app/privacy` (سياسة الخصوصية)

### ج) مراجعة الصفحتين «غير المفهرستين»
- [ ] ادخل إلى **الفهرسة ← الصفحات (Indexing → Pages)** ← جدول **لماذا لم تتم فهرسة الصفحات**.
- [ ] افتح السبب المذكور بجانبه الرقم `2` وسجّل الرابطين هنا للمراجعة:
  - الرابط 1: `__________________________` (لو `/ar` أو `/api/download` أو `/admin` ← وضع طبيعي ولا يُفهرس)
  - الرابط 2: `__________________________` (لو صفحة عامة حقيقية ← اطلب فهرستها ولا تستبعدها)

---

## 2. مهام اليوم التالي (الصفحات الإنجليزية — الأولوية الثانية)
- [ ] `https://noorak.vercel.app/en`
- [ ] `https://noorak.vercel.app/en/features`
- [ ] `https://noorak.vercel.app/en/prayer-times-adhan`
- [ ] `https://noorak.vercel.app/en/hadith-prophetic-sunnah`
- [ ] `https://noorak.vercel.app/en/quran-islamic-tools`
- [ ] `https://noorak.vercel.app/en/guide`
- [ ] `https://noorak.vercel.app/en/about`
- [ ] `https://noorak.vercel.app/en/privacy`

---

## 3. خطوة سريعة بدون حد يومي (تفيد نسخة Windows كثيراً)
- [ ] فتح [Bing Webmaster Tools](https://www.bing.com/webmasters) ← اختيار **Import from Google Search Console** للاستيراد بنقرة واحدة (يرفع الظهور في متصفح Edge ومستخدمي Windows).
- [ ] إرسال `https://noorak.vercel.app/sitemap.xml` في Bing أيضاً.

---

## 4. المتابعة بعد 3 إلى 7 أيام
- [ ] البحث في جوجل عن: `site:noorak.vercel.app` ومراجعة العناوين والأوصاف الجديدة في النتائج.
- [ ] اختبار البحث بدون تشكيل: `تطبيق نورك`، `نورك مواقيت الصلاة`، `برنامج نورك للكمبيوتر`.
- [ ] فحص تبويب **الأداء (Performance)** في Search Console لمعرفة الكلمات العربية التي بدأت تجلب مرات ظهور (Impressions) ونقرات.
