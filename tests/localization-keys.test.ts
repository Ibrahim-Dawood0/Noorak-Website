import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import test from "node:test";
import {
  APPLE_APP_STORE_LISTINGS,
  GOOGLE_PLAY_LISTINGS,
  validateAsoMetadata,
} from "../src/config/aso.ts";
import {
  buildLocalizedPath,
  isValidLocale,
  switchLocaleInPath,
} from "../src/lib/i18n.ts";

const LOCALES_ROOT = path.resolve(process.cwd(), "src", "locales");

function readJson(locale: "ar" | "en", namespace: string): unknown {
  const filePath = path.join(LOCALES_ROOT, locale, `${namespace}.json`);
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as unknown;
}

/**
 * Deeply compares two data structures (ar and en) to ensure complete key symmetry,
 * matching array lengths, and non-empty strings.
 */
function assertStructureSymmetry(
  ar: unknown,
  en: unknown,
  keyPath = "root"
): void {
  const typeAr = typeof ar;
  const typeEn = typeof en;

  assert.equal(
    typeAr,
    typeEn,
    `Type mismatch at ${keyPath}: AR is "${typeAr}", EN is "${typeEn}"`
  );

  if (ar === null || ar === undefined) {
    assert.equal(en, ar, `Null mismatch at ${keyPath}`);
    return;
  }

  if (typeof ar === "string") {
    assert.ok(
      ar.trim().length > 0,
      `AR string at ${keyPath} is empty or only whitespace`
    );
    assert.ok(
      (en as string).trim().length > 0,
      `EN string at ${keyPath} is empty or only whitespace`
    );
    return;
  }

  if (typeof ar === "boolean" || typeof ar === "number") {
    return;
  }

  if (Array.isArray(ar)) {
    assert.ok(Array.isArray(en), `Expected array in EN at ${keyPath}`);
    assert.equal(
      ar.length,
      (en as unknown[]).length,
      `Array length mismatch at ${keyPath}: AR=${ar.length}, EN=${(en as unknown[]).length}`
    );
    for (let i = 0; i < ar.length; i++) {
      assertStructureSymmetry(ar[i], (en as unknown[])[i], `${keyPath}[${i}]`);
    }
    return;
  }

  if (typeof ar === "object") {
    assert.ok(
      typeof en === "object" && !Array.isArray(en),
      `Expected object in EN at ${keyPath}`
    );

    const keysAr = Object.keys(ar as Record<string, unknown>).sort();
    const keysEn = Object.keys(en as Record<string, unknown>).sort();

    const missingInEn = keysAr.filter((k) => !keysEn.includes(k));
    assert.deepEqual(
      missingInEn,
      [],
      `Keys in AR missing from EN at ${keyPath}: [${missingInEn.join(", ")}]`
    );

    const missingInAr = keysEn.filter((k) => !keysAr.includes(k));
    assert.deepEqual(
      missingInAr,
      [],
      `Keys in EN missing from AR at ${keyPath}: [${missingInAr.join(", ")}]`
    );

    for (const key of keysAr) {
      assertStructureSymmetry(
        (ar as Record<string, unknown>)[key],
        (en as Record<string, unknown>)[key],
        `${keyPath}.${key}`
      );
    }
  }
}

test("Modular Locale Files Completeness (src/locales/ar vs src/locales/en)", async (t) => {
  const arFiles = fs
    .readdirSync(path.join(LOCALES_ROOT, "ar"))
    .filter((f) => f.endsWith(".json"))
    .sort();
  const enFiles = fs
    .readdirSync(path.join(LOCALES_ROOT, "en"))
    .filter((f) => f.endsWith(".json"))
    .sort();

  await t.test("ar and en contain identical namespace JSON files", () => {
    assert.deepEqual(arFiles, enFiles);
    assert.ok(arFiles.includes("common.json"));
    assert.ok(arFiles.includes("home.json"));
    assert.ok(arFiles.includes("features.json"));
    assert.ok(arFiles.includes("about.json"));
    assert.ok(arFiles.includes("guide.json"));
    assert.ok(arFiles.includes("privacy.json"));
    assert.ok(arFiles.includes("topics.json"));
    assert.ok(arFiles.includes("blog.json"));
    assert.ok(arFiles.includes("admin.json"));
  });

  for (const file of arFiles) {
    const ns = file.replace(/\.json$/, "");
    await t.test(`namespace '${ns}' has full AR/EN symmetry`, () => {
      const arData = readJson("ar", ns);
      const enData = readJson("en", ns);
      assertStructureSymmetry(arData, enData, ns);
    });
  }
});

test("Domain-Specific Localization Rules", async (t) => {
  const homeAr = readJson("ar", "home") as {
    featuresSection: { cards: Array<{ id: string; techBadges: string[] }> };
    faqSection: { items: Array<{ q: string; a: string }> };
  };
  const homeEn = readJson("en", "home") as typeof homeAr;
  const guideAr = readJson("ar", "guide") as {
    brandsSection: { brands: Array<{ id: string; steps: string[] }> };
  };
  const guideEn = readJson("en", "guide") as typeof guideAr;
  const adminAr = readJson("ar", "admin") as { allAdmins: string };

  await t.test("native card techBadges contain Arabic explanation in AR locale", () => {
    const arNative = homeAr.featuresSection.cards.find((c) => c.id === "native");
    const enNative = homeEn.featuresSection.cards.find((c) => c.id === "native");
    assert.ok(arNative && arNative.techBadges.length === 3);
    assert.ok(enNative && enNative.techBadges.length === 3);

    for (const badge of arNative.techBadges) {
      assert.ok(
        /[\u0600-\u06FF]/.test(badge),
        `Expected Arabic explanation in badge "${badge}"`
      );
    }
  });

  await t.test("guide OEM phone brands match by ID and step count", () => {
    const arBrands = guideAr.brandsSection.brands;
    const enBrands = guideEn.brandsSection.brands;
    assert.ok(arBrands.length >= 7);
    assert.equal(arBrands.length, enBrands.length);
    for (let i = 0; i < arBrands.length; i++) {
      assert.equal(arBrands[i].id, enBrands[i].id);
      assert.equal(arBrands[i].steps.length, enBrands[i].steps.length);
    }
  });

  await t.test("FAQ items contain at least 8 Q&A pairs covering core topics", () => {
    assert.ok(homeAr.faqSection.items.length >= 8);
    assert.equal(homeAr.faqSection.items.length, homeEn.faqSection.items.length);
  });

  await t.test("topics hubs cover prayer, hadith, and quran cleanly in AR & EN", () => {
    const topicsAr = readJson("ar", "topics") as {
      hubs: Record<
        string,
        {
          slug: string;
          seo: { keywords: string[] };
          highlights: unknown[];
          table: { rows: unknown[] };
          faqSection: { items: unknown[] };
        }
      >;
    };
    const topicsEn = readJson("en", "topics") as typeof topicsAr;

    for (const id of ["prayer", "hadith", "quran"]) {
      const arHub = topicsAr.hubs[id];
      const enHub = topicsEn.hubs[id];
      assert.ok(arHub && enHub, `Missing topic hub "${id}"`);
      assert.equal(arHub.slug, enHub.slug);
      assert.ok(arHub.seo.keywords.length >= 5);
      assert.equal(arHub.highlights.length, 4);
      assert.ok(arHub.table.rows.length >= 4);
      assert.equal(arHub.faqSection.items.length, 4);
    }
  });

  await t.test("features catalog contains all 16 symmetric AR/EN items", () => {
    const featuresAr = readJson("ar", "features") as {
      chapters: Array<{ id: string; numeral: string; topicPath: string }>;
      items: Array<{ id: string; category: string; bullets: string[] }>;
    };
    const featuresEn = readJson("en", "features") as typeof featuresAr;
    assert.equal(featuresAr.chapters.length, 4);
    assert.equal(featuresEn.chapters.length, 4);
    const chapterIds = new Set(featuresAr.chapters.map((c) => c.id));
    assert.equal(featuresAr.items.length, 16);
    assert.equal(featuresEn.items.length, 16);
    for (let i = 0; i < featuresAr.items.length; i++) {
      assert.equal(featuresAr.items[i].id, featuresEn.items[i].id);
      assert.equal(featuresAr.items[i].category, featuresEn.items[i].category);
      assert.ok(chapterIds.has(featuresAr.items[i].category));
      assert.equal(
        featuresAr.items[i].bullets.length,
        featuresEn.items[i].bullets.length
      );
    }
  });

  await t.test("admin namespace has localized Arabic strings", () => {
    assert.ok(/[\u0600-\u06FF]/.test(adminAr.allAdmins));
  });

  await t.test("Arabic public SEO titles, descriptions, and H1 include un-diacritized brand and stay compact", () => {
    const arHomeFull = readJson("ar", "home") as {
      seo: { title: string; description: string };
      hero: { title: string };
    };
    const enHomeFull = readJson("en", "home") as {
      seo: { title: string; description: string };
      hero: { title: string };
    };
    assert.ok(arHomeFull.hero.title.includes("نورك"));
    assert.ok(arHomeFull.hero.title.includes("صلاة"));
    assert.ok(arHomeFull.hero.title.includes("القرآن"));
    assert.ok(enHomeFull.hero.title.includes("Noorak"));

    const namespaces = ["home", "features", "guide", "about", "privacy", "blog"] as const;
    for (const ns of namespaces) {
      const data = readJson("ar", ns) as {
        seo: { title: string; description: string };
      };
      assert.ok(
        data.seo.title.includes("نورك"),
        `Arabic ${ns}.seo.title should contain un-diacritized 'نورك'`
      );
      assert.ok(
        data.seo.title.length <= 62,
        `Arabic ${ns}.seo.title too long (${data.seo.title.length} chars): ${data.seo.title}`
      );
      assert.ok(
        data.seo.description.length <= 165,
        `Arabic ${ns}.seo.description too long (${data.seo.description.length} chars)`
      );
    }

    const topicsAr = readJson("ar", "topics") as {
      hubs: Record<string, { seo: { title: string; description: string } }>;
    };
    for (const [id, hub] of Object.entries(topicsAr.hubs)) {
      assert.ok(
        hub.seo.title.includes("نورك"),
        `Arabic topics.${id}.seo.title should contain un-diacritized 'نورك'`
      );
      assert.ok(
        hub.seo.title.length <= 62,
        `Arabic topics.${id}.seo.title too long (${hub.seo.title.length} chars)`
      );
      assert.ok(
        hub.seo.description.length <= 165,
        `Arabic topics.${id}.seo.description too long (${hub.seo.description.length} chars)`
      );
    }
  });
});

test("i18n Path & Locale Helpers", async (t) => {
  await t.test("isValidLocale accepts only ar and en", () => {
    assert.equal(isValidLocale("ar"), true);
    assert.equal(isValidLocale("en"), true);
    assert.equal(isValidLocale("fr"), false);
    assert.equal(isValidLocale(undefined), false);
  });

  await t.test("buildLocalizedPath uses unprefixed routes for primary Arabic locale", () => {
    assert.equal(buildLocalizedPath("ar", "/"), "/");
    assert.equal(buildLocalizedPath("ar", "/guide"), "/guide");
    assert.equal(buildLocalizedPath("ar", "/features"), "/features");
    assert.equal(buildLocalizedPath("ar", "/blog"), "/blog");
    assert.equal(buildLocalizedPath("ar", "/#download"), "/#download");
    assert.equal(buildLocalizedPath("en", "/"), "/en");
    assert.equal(buildLocalizedPath("en", "/guide"), "/en/guide");
    assert.equal(buildLocalizedPath("en", "/features"), "/en/features");
    assert.equal(buildLocalizedPath("en", "/blog"), "/en/blog");
    assert.equal(buildLocalizedPath("en", "/#download"), "/en#download");
  });

  await t.test("switchLocaleInPath preserves current route across locales", () => {
    assert.equal(switchLocaleInPath("/", "en"), "/en");
    assert.equal(switchLocaleInPath("/features", "en"), "/en/features");
    assert.equal(switchLocaleInPath("/en/features", "ar"), "/features");
    assert.equal(switchLocaleInPath("/guide", "en"), "/en/guide");
    assert.equal(switchLocaleInPath("/en", "ar"), "/");
    assert.equal(switchLocaleInPath("/en/privacy", "ar"), "/privacy");
    assert.equal(
      switchLocaleInPath("/prayer-times-adhan", "en"),
      "/en/prayer-times-adhan"
    );
    assert.equal(
      switchLocaleInPath("/en/hadith-prophetic-sunnah", "ar"),
      "/hadith-prophetic-sunnah"
    );
    assert.equal(
      switchLocaleInPath("/quran-islamic-tools", "en"),
      "/en/quran-islamic-tools"
    );
  });
});

test("ASO Metadata Store Limits & Compliance", async (t) => {
  await t.test("Play Store and App Store character caps pass", () => {
    const result = validateAsoMetadata();
    assert.equal(result.valid, true, result.errors.join("; "));
    assert.ok(GOOGLE_PLAY_LISTINGS.ar.title.length <= 30);
    assert.ok(GOOGLE_PLAY_LISTINGS.en.title.length <= 30);
    assert.ok(GOOGLE_PLAY_LISTINGS.ar.shortDescription.length <= 80);
    assert.ok(GOOGLE_PLAY_LISTINGS.en.shortDescription.length <= 80);
    assert.ok(APPLE_APP_STORE_LISTINGS.ar.name.length <= 30);
    assert.ok(APPLE_APP_STORE_LISTINGS.ar.subtitle.length <= 30);
    assert.ok(APPLE_APP_STORE_LISTINGS.ar.keywords.length <= 100);
    assert.ok(APPLE_APP_STORE_LISTINGS.en.keywords.length <= 100);
  });

  await t.test("Apple iOS keywords contain no duplicates inside keywords field", () => {
    for (const lang of ["ar", "en"] as const) {
      const tokens = APPLE_APP_STORE_LISTINGS[lang].keywords
        .split(",")
        .map((k) => k.trim().toLowerCase());
      assert.equal(
        new Set(tokens).size,
        tokens.length,
        `Duplicate keyword token found in iOS ${lang} keywords`
      );
    }
  });
});
