import type { Metadata } from "next";
import { getConfiguredScreenshotPaths } from "@/config/screenshots";
import { siteConfig } from "@/config/site";
import { buildLocalizedPath, Locale } from "@/lib/i18n";

const DEFAULT_SEO_KEYWORDS: Record<Locale, string[]> = {
  ar: [
    "نُورَك",
    "نورك",
    "نور",
    "تطبيق نور",
    "تطبيق نُورَك",
    "تطبيق إسلامي بدون إعلانات",
    "مواقيت الصلاة",
    "صلاه",
    "أذان على شاشة القفل",
    "اذان",
    "مصحف",
    "القرآن الكريم",
    "قران بدون نت",
    "أحاديث النبي ﷺ",
    "احاديث",
    "صحيح البخاري ومسلم",
    "الصلاة على النبي ﷺ",
    "أذكار الصباح والمساء",
    "برنامج أذان للكمبيوتر ويندوز",
    "اتجاه القبلة",
    "التقويم الهجري",
    "تحميل APK أندرويد",
  ],
  en: [
    "Noorak",
    "Noorak Islamic app",
    "Noor Islamic app",
    "ad-free prayer app",
    "offline prayer times",
    "lockscreen Adhan",
    "Windows Desktop Adhan app",
    "Windows Dynamic Island Islamic app",
    "Uthmani Quran",
    "Mushaf offline",
    "Prophet Muhammad Hadith",
    "Sahih Bukhari Muslim",
    "Salawat reminder",
    "Morning Evening Azkar",
    "Qibla compass",
    "Ramadan Hijri calendar",
    "Android APK",
  ],
};

function mergeKeywords(
  locale: Locale,
  customKeywords?: readonly string[]
): string[] {
  const merged = [...(customKeywords ?? []), ...DEFAULT_SEO_KEYWORDS[locale]];
  return Array.from(new Set(merged.map((k) => k.trim()).filter(Boolean))).slice(
    0,
    24
  );
}

export function buildLocaleMetadata(params: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  siteName: string;
  keywords?: readonly string[];
  ogType?: "website" | "article";
}): Metadata {
  const { locale, path, title, description, siteName, keywords, ogType } =
    params;
  const arPath = buildLocalizedPath("ar", path);
  const enPath = buildLocalizedPath("en", path);
  const canonicalPath = locale === "en" ? enPath : arPath;
  const ogImageUrl = `${siteConfig.siteUrl}${buildLocalizedPath(
    locale,
    "/opengraph-image"
  )}`;

  return {
    title,
    description,
    applicationName: siteName,
    keywords: mergeKeywords(locale, keywords),
    authors: [{ name: siteName, url: siteConfig.siteUrl }],
    creator: siteName,
    publisher: siteName,
    category: "lifestyle",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: canonicalPath,
      languages: {
        ar: arPath,
        en: enPath,
        "x-default": arPath,
      },
    },
    openGraph: {
      title,
      description,
      siteName,
      url: `${siteConfig.siteUrl}${canonicalPath}`,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? "en_US" : "ar_EG",
      type: ogType ?? "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${siteName} — ${title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export function buildHomeJsonLd(params: {
  locale: Locale;
  siteName: string;
  description: string;
  releaseVersion: string;
  faqItems: readonly { q: string; a: string }[];
}) {
  const baseUrl = siteConfig.siteUrl;
  const pageUrl = `${baseUrl}${buildLocalizedPath(params.locale, "/")}`;
  const logoUrl = `${baseUrl}/images/app_logo.png`;
  const screenshots = getConfiguredScreenshotPaths().map(
    (item) => `${baseUrl}${item}`
  );
  const sameAs = [
    siteConfig.githubRepoUrl,
    ...(siteConfig.googlePlayUrl ? [siteConfig.googlePlayUrl] : []),
    ...(siteConfig.appStoreUrl ? [siteConfig.appStoreUrl] : []),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#org`,
        name: params.siteName,
        alternateName:
          params.locale === "ar"
            ? [
                "نورك",
                "تطبيق نورك",
                "نور",
                "تطبيق نور",
                "برنامج نورك",
                siteConfig.appNameEn,
              ]
            : ["Noorak", "Noorak App", "Noor Islamic App", siteConfig.appNameAr, "نورك"],
        knowsAbout:
          params.locale === "ar"
            ? [
                "مواقيت الصلاة بدون نت",
                "الأذان على شاشة القفل",
                "القرآن الكريم بالرسم العثماني",
                "الأحاديث النبوية",
                "أذكار الصباح والمساء",
                "اتجاه القبلة",
                "التقويم الهجري",
                "برنامج أذان للكمبيوتر ويندوز",
              ]
            : [
                "Offline Islamic Prayer Times",
                "Lockscreen Adhan Alarms",
                "Uthmani Quran Reader",
                "Prophetic Hadith Library",
                "Morning and Evening Azkar",
                "Qibla Compass",
                "Hijri Calendar",
                "Windows Desktop Islamic Companion",
              ],
        url: baseUrl,
        logo: logoUrl,
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: params.siteName,
        alternateName:
          params.locale === "ar"
            ? ["نورك", "تطبيق نورك", "نور", "تطبيق نُورَك للصلاة والأذان والقرآن والحديث"]
            : ["Noorak — Prayer Times, Adhan, Quran & Hadith"],
        description: params.description,
        inLanguage: params.locale === "ar" ? "ar" : "en",
        publisher: { "@id": `${baseUrl}/#org` },
      },
      {
        "@type": "MobileApplication",
        "@id": `${pageUrl}#app`,
        name: params.siteName,
        alternateName:
          params.locale === "ar"
            ? ["نورك", "تطبيق نورك", "نور", "تطبيق نور", "أذان نورك", siteConfig.appNameEn]
            : ["Noorak", "Noor", "Noorak App", siteConfig.appNameAr],
        description: params.description,
        operatingSystem: "Android 8.0+, iOS",
        applicationCategory: "LifestyleApplication",
        softwareVersion: params.releaseVersion,
        dateModified: siteConfig.contentLastUpdatedIso,
        isAccessibleForFree: true,
        downloadUrl: siteConfig.googlePlayUrl ?? `${baseUrl}/api/download`,
        installUrl: siteConfig.googlePlayUrl ?? pageUrl,
        softwareHelp: `${baseUrl}${buildLocalizedPath(params.locale, "/guide")}`,
        sameAs,
        image: logoUrl,
        ...(screenshots.length > 0 ? { screenshot: screenshots } : {}),
        author: { "@id": `${baseUrl}/#org` },
        publisher: { "@id": `${baseUrl}/#org` },
        inLanguage: ["ar", "en"],
        featureList:
          params.locale === "ar"
            ? [
                "محرك أذان لانهائي بلا إنترنت فوق شاشة القفل (adhan2 / Swift)",
                "متابعة الصلاة بعد الأذان (صلّيت ✓) مع الكتم الذكي",
                "تذكير دوري بالصلاة على النبي ﷺ (صلِّ على محمد ﷺ) بساعات هدوء",
                "المصحف الشريف بالرسم العثماني بخط Amiri مع متتبع الوِرد اليومي",
                "16,674 حديثاً نبوياً محلياً من البخاري ومسلم والكتب المعتمدة ببحث FTS5",
                "أذكار الصباح والمساء والنوم والاستيقاظ بمزامنة شاشة القفل وحصن المسلم",
                "بوصلة القبلة التفاعلية ودليل المساجد القريبة عبر OpenStreetMap",
                "لوحة إحصاءات العبادات والتقويم الهجري (±4 أيام) وإمساكية رمضان وتكبيرات العيد والزكاة",
                "تطبيق سطح مكتب لنظام Windows (v0.1.0-beta.1 Beta) بجزيرة تفاعلية Win32/Direct2D (Sanctuary Deck v3)",
              ]
            : [
                "Infinite offline native lockscreen Adhan engine (adhan2 / Swift)",
                "Post-Prayer Check-In ('Prayed ✓') with Smart Suppression",
                "Periodic Salawat upon Prophet Muhammad ﷺ (+1) reminder with Quiet Hours",
                "Complete 114-Surah Uthmani Quran with Amiri calligraphy & Daily Wird tracker",
                "16,674 offline Prophetic Hadiths (Bukhari, Muslim & classics) with FTS5 search",
                "Timed Morning, Evening, Sleep & Waking Azkar synced two-way with lockscreen",
                "Tactile Qibla compass and strictly on-demand Nearby Mosques map",
                "Worship Analytics Dashboard, Hijri Calendar (±4d), Ramadan, Eid & Zakat tools",
                "Windows Desktop Beta (v0.1.0-beta.1) featuring Win32/Direct2D Sanctuary Deck v3 Dynamic Island",
              ],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#desktop-app`,
        name:
          params.locale === "ar"
            ? "نُورَك لسطح المكتب (برنامج نورك للكمبيوتر)"
            : "Noorak for Windows Desktop",
        alternateName:
          params.locale === "ar"
            ? [
                "نورك ويندوز",
                "برنامج نورك",
                "برنامج أذان للكمبيوتر بدون نت",
                "الجزيرة التفاعلية نورك",
              ]
            : [
                "Noorak Desktop Beta",
                "Noorak Sanctuary Deck v3",
                "Windows Adhan App Offline",
              ],
        description:
          params.locale === "ar"
            ? "برنامج أذان ومواقيت صلاة وقرآن وأذكار لسطح المكتب (Windows 10/11) مع الجزيرة التفاعلية Win32/Direct2D وصينية النظام بدون إعلانات أو إنترنت."
            : "Native Windows 10/11 offline prayer times, Adhan alerts, Hero Cockpit, and Win32/Direct2D Sanctuary Deck v3 Dynamic Island at zero idle CPU.",
        operatingSystem: "Windows 10, Windows 11 (x64)",
        applicationCategory: "LifestyleApplication",
        softwareVersion: siteConfig.windowsBetaVersion,
        dateModified: siteConfig.contentLastUpdatedIso,
        isAccessibleForFree: true,
        downloadUrl: `${baseUrl}/api/download?platform=windows`,
        installUrl: `${baseUrl}${buildLocalizedPath(params.locale, "/#download")}`,
        softwareHelp: `${baseUrl}${buildLocalizedPath(params.locale, "/guide")}`,
        image: logoUrl,
        author: { "@id": `${baseUrl}/#org` },
        publisher: { "@id": `${baseUrl}/#org` },
        inLanguage: ["ar", "en"],
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: params.faqItems.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };
}

export function buildSubpageJsonLd(params: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  pageType: "AboutPage" | "TechArticle" | "WebPage" | "CollectionPage";
  homeLabel: string;
  pageLabel: string;
  breadcrumbs?: ReadonlyArray<{ name: string; path: string }>;
  itemList?: ReadonlyArray<{ name: string; description: string }>;
  howTo?: {
    name: string;
    description: string;
    steps: ReadonlyArray<{ name: string; text: string }>;
  };
  faqItems?: ReadonlyArray<{ q: string; a: string }>;
  dateModified?: string;
}) {
  const baseUrl = siteConfig.siteUrl;
  const homeUrl = `${baseUrl}${buildLocalizedPath(params.locale, "/")}`;
  const pageUrl = `${baseUrl}${buildLocalizedPath(params.locale, params.path)}`;

  const crumbItems =
    params.breadcrumbs && params.breadcrumbs.length > 0
      ? [
          {
            "@type": "ListItem",
            position: 1,
            name: params.homeLabel,
            item: homeUrl,
          },
          ...params.breadcrumbs.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 2,
            name: crumb.name,
            item: `${baseUrl}${buildLocalizedPath(params.locale, crumb.path)}`,
          })),
        ]
      : [
          {
            "@type": "ListItem",
            position: 1,
            name: params.homeLabel,
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: params.pageLabel,
            item: pageUrl,
          },
        ];

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": params.pageType,
      "@id": `${pageUrl}#page`,
      url: pageUrl,
      name: params.title,
      headline: params.title,
      description: params.description,
      dateModified: params.dateModified ?? siteConfig.contentLastUpdatedIso,
      inLanguage: params.locale === "ar" ? "ar" : "en",
      isPartOf: { "@id": `${baseUrl}/#website` },
      publisher: { "@id": `${baseUrl}/#org` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbItems,
    },
  ];

  if (params.itemList && params.itemList.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${pageUrl}#items`,
      numberOfItems: params.itemList.length,
      itemListElement: params.itemList.map((entry, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: entry.name,
        description: entry.description,
      })),
    });
  }

  if (params.howTo) {
    graph.push({
      "@type": "HowTo",
      "@id": `${pageUrl}#howto`,
      name: params.howTo.name,
      description: params.howTo.description,
      inLanguage: params.locale === "ar" ? "ar" : "en",
      step: params.howTo.steps.map((step, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: step.name,
        text: step.text,
      })),
    });
  }

  if (params.faqItems && params.faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: params.faqItems.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildBlogPostJsonLd(params: {
  locale: Locale;
  slug: string;
  title: string;
  description: string;
  articleType: "Article" | "TechArticle";
  homeLabel: string;
  blogLabel: string;
  datePublished: string;
  dateModified: string;
  keywords?: readonly string[];
  faqItems?: ReadonlyArray<{ q: string; a: string }>;
}) {
  const baseUrl = siteConfig.siteUrl;
  const homeUrl = `${baseUrl}${buildLocalizedPath(params.locale, "/")}`;
  const blogUrl = `${baseUrl}${buildLocalizedPath(params.locale, "/blog")}`;
  const postUrl = `${baseUrl}${buildLocalizedPath(params.locale, `/blog/${params.slug}`)}`;
  const logoUrl = `${baseUrl}/images/app_logo.png`;

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": params.articleType,
      "@id": `${postUrl}#article`,
      url: postUrl,
      headline: params.title,
      name: params.title,
      description: params.description,
      datePublished: params.datePublished,
      dateModified: params.dateModified,
      inLanguage: params.locale === "ar" ? "ar" : "en",
      image: logoUrl,
      ...(params.keywords && params.keywords.length > 0
        ? { keywords: params.keywords.join(", ") }
        : {}),
      author: { "@id": `${baseUrl}/#org` },
      publisher: { "@id": `${baseUrl}/#org` },
      isPartOf: { "@id": `${baseUrl}/#website` },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": postUrl,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: params.homeLabel,
          item: homeUrl,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: params.blogLabel,
          item: blogUrl,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: params.title,
          item: postUrl,
        },
      ],
    },
  ];

  if (params.faqItems && params.faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${postUrl}#faq`,
      mainEntity: params.faqItems.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
