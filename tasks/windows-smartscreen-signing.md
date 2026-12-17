# مهام حل تحذير Windows SmartScreen و Edge لنسخة سطح المكتب — نُورَك

> **تاريخ الإنشاء:** 2026-12-16  
> **المشكلة المرصودة:** ظهور تحذير المتصفح في Microsoft Edge:  
> `Noorak-Desktop-desktop-v0.1.0-beta.1-setup-x64.exe isn't commonly downloaded. Make sure you trust ... before you open it.`  
> وتحذير `Windows protected your PC (Unknown publisher)` عند التشغيل، لأن ملف `.exe` غير موقّع رقمياً بشهادة `Code Signing` ولم يكوّن بعد سمعة (`SmartScreen Reputation`).

---

## 1. خطوات فورية مجانية (تُنفّذ بعد كل إصدار `.exe` على GitHub)

### أ) إرسال الملف يدوياً إلى Microsoft Security Intelligence
- [ ] حمّل ملف التثبيت الفعلي من GitHub Releases (`Noorak-Desktop-*-setup-x64.exe`).
- [ ] افتح نموذج Microsoft الرسمي لفحص الملفات:  
  `https://www.microsoft.com/en-us/wdsi/filesubmission`
- [ ] سجّل الدخول بحساب Microsoft واختر **Software developer** (مطور البرنامج).
- [ ] ارفع ملف الـ `.exe` واختر **Microsoft Defender SmartScreen** / **Incorrectly detected or blocked**, مع توضيح أن البرنامج مفتوح المصدر على:  
  `https://github.com/Ibrahim-Nasser0/islamic_app`
- [ ] تابع حالة التذكرة حتى يُعتمد الملف كـ **Clean / No malware**.

### ب) تحسين اسم ملف التثبيت في مستودع التطبيق (`islamic_app`)
- [ ] إزالة التكرار في اسم الملف (حالياً: `Noorak-Desktop-desktop-v0.1.0-beta.1-setup-x64.exe` يحتوي على `Desktop-desktop`).
- [ ] توحيده في GitHub Actions workflow إلى صيغة نظيفة مثل:
  - `Noorak-Desktop-v0.1.0-beta.1-x64-setup.exe` (أو تثبيت اسم `Noorak-Setup-x64.exe` داخل الـ asset لتراكم السمعة).
- [ ] التأكد من توليد وإرفاق `SHA256SUMS.txt` أو `checksums.txt` مع كل Release.

### ج) إضافة صندوق إرشاد توضيحي في الموقع (للبقاء بوضوح مع المستخدمين)
- [ ] إضافة تنبيه مختصر وواضح أسفل زر تحميل Windows في `DownloadSection.tsx` (وعبر `/guide` ومقال الويندوز في `/blog`) يشرح للزائر عند ظهور رسالة Edge / SmartScreen:
  1. في **Microsoft Edge**: اضغط القائمة **`...`** بجانب التنبيه ← **Keep (الاحتفاظ)** ← **Show more** ← **Keep anyway**.
  2. في **Windows SmartScreen** (*Windows protected your PC*): اضغط **More info (مزيد من المعلومات)** ← **Run anyway (التشغيل على أي حال)**.
  3. تذكير الزائر أن التطبيق **مفتوح المصدر 100%** ويمكنه مطابقة بصمة **SHA-256** في نفس الصفحة.

---

## 2. الحل المجاني الجذري للمشاريع مفتوحة المصدر (`SignPath Foundation`)

> لأن تطبيق **نُورَك** مفتوح المصدر وصدقة جارية غير ربحية، يمكنك التقديم للحصول على **توقيع رقمي مجاني (`Authenticode Code Signing`)** بدلاً من دفع `$100–$300` سنوياً.

- [ ] مراجعة متطلبات الأهلية على: `https://signpath.org/` (منظمة Open Source، رخصة مفتوحة واضحة مثل `MIT` / `GPL-3.0`, كود نظيف في مستودع عام على GitHub, بناء أوتوماتيكي عبر GitHub Actions).
- [ ] إضافة ملف `LICENSE` رسمي واضح في جذر مستودع `Ibrahim-Nasser0/islamic_app` إن لم يكن موجوداً.
- [ ] إنشاء حساب في **SignPath** وربط مستودع `Ibrahim-Nasser0/islamic_app`.
- [ ] إعداد توقيع ملف `.exe` (ومثبّت Inno Setup / MSIX) تلقائياً داخل GitHub Actions release workflow بمجرد الموافقة على الطلب.

---

## 3. توزيع رسمي يلغي SmartScreen كلياً (مجاني / منخفض التكلفة)

### أ) حزمة **WinGet** الرسمية (`microsoft/winget-pkgs`)
- [ ] بعد توقيع الملف أو استقرار الإصدار، إنشاء Manifest في مستودع Microsoft الرسمي:  
  `https://github.com/microsoft/winget-pkgs`
- [ ] يصبح التثبيت متاحاً عبر PowerShell / CMD بأمر رسمي موثوق:
  ```powershell
  winget install Ibrahim-Nasser0.Noorak
  ```
- [ ] إضافة أمر `winget` داخل قسم Windows في صفحة `#download` ومقال الويندوز.

### ب) النشر على **Microsoft Store** (بصيغة `.msix`)
- [ ] تجهيز حزمة `.msix` لـ Windows (عبر Flutter `msix` package).
- [ ] التسجيل في **Microsoft Partner Center** والنشر في **Microsoft Store**.
- [ ] عند التحميل من Microsoft Store تتولى **Microsoft نفسها توقيع التطبيق**، وتختفي رسالة Edge وSmartScreen تماماً عن جميع مستخدمي Windows 10/11.

---

## 4. البديل التجاري المدفوع (في حال الرغبة بثقة فورية قبل Store/SignPath)
- [ ] **Azure Trusted Signing** (حوالي `$9.99/شهرياً` — خيار Microsoft الرسمي الأرخص الذي يعطي سمعة فورية في SmartScreen مع GitHub Actions عبر `azure/trusted-signing-action`).
- [ ] *أو* شهادة **EV Code Signing** تقليدية (أعلى تكلفة ولا يُنصح بها مع توفر SignPath وMicrosoft Store للعمل الوقفي المفتوح المصدر).

---

## معايير التحقق عند الانتهاء
- [ ] تنزيل المثبّت في **Microsoft Edge** على جهاز جديد دون ظهور رسالة `isn't commonly downloaded`.
- [ ] تشغيل المثبّت على **Windows 10/11** مع ظهور اسم الناشر الصحيح بدلاً من `Unknown publisher` وبدون شاشة المنع الحمراء/الزرقاء.
