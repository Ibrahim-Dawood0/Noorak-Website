import assert from "node:assert/strict";
import test from "node:test";
import { resolvePublishedBlogPostsUseCase } from "../src/features/blog/application/get-published-posts.ts";
import {
  normalizeBlogPostRow,
  pickLocalizedPost,
  validateCreateBlogPostInput,
} from "../src/features/blog/domain/blog-rules.ts";
import {
  extractReleaseNotesBullets,
  findMissingGithubReleases,
  validateCreateReleaseInput,
} from "../src/features/releases/domain/release-rules.ts";
import type { BlogPostItem } from "../src/shared/domain/entities.ts";

const SAMPLE_STARTER_POST: BlogPostItem = {
  id: "seed-1",
  slug: "fix-adhan-lockscreen-xiaomi-samsung",
  category: "adhan_reliability",
  status: "published",
  title_ar: "حل توقف الأذان على شاومي وسامسونج",
  title_en: "Fix Adhan Lockscreen on Xiaomi & Samsung",
  excerpt_ar: "شرح عملي لضبط الأذان في الخلفية.",
  excerpt_en: "Practical background Adhan setup.",
  tldr_ar: "أوقف تحسين البطارية وفعل التشغيل التلقائي.",
  tldr_en: "Disable battery optimization and enable autostart.",
  content_md_ar: "## الخطوات\n\nافتح الإعدادات.",
  content_md_en: "## Steps\n\nOpen settings.",
  seo_title_ar: "حل توقف الأذان | نورك",
  seo_title_en: "Fix Adhan Alarm | Noorak",
  seo_description_ar: "دليل سريع للأذان على شاشة القفل.",
  seo_description_en: "Quick lockscreen Adhan guide.",
  seo_keywords_ar: ["نورك", "الأذان"],
  seo_keywords_en: ["Noorak", "Adhan"],
  faq_ar: [{ q: "هل يعمل بلا نت؟", a: "نعم." }],
  faq_en: [{ q: "Works offline?", a: "Yes." }],
  reading_minutes: 4,
  is_featured: true,
  published_at: "2026-12-01T00:00:00.000Z",
  created_at: "2026-12-01T00:00:00.000Z",
  updated_at: "2026-12-01T00:00:00.000Z",
};

test("validateCreateBlogPostInput sanitizes fields and validates required SEO metadata", () => {
  const invalidSlug = validateCreateBlogPostInput({
    slug: "ab",
    title_ar: "عنوان",
    excerpt_ar: "مقتطف",
    content_md_ar: "محتوى",
  });
  assert.equal(invalidSlug.ok, false);

  const valid = validateCreateBlogPostInput({
    slug: "  New Noorak Guide! ",
    category: "desktop_windows",
    status: "published",
    title_ar: "دليل نورك للويندوز",
    excerpt_ar: "شرح الجزيرة التفاعلية.",
    content_md_ar: "## البدء",
    seo_keywords_ar: "نورك, ويندوز, نورك",
    faq_ar: [{ q: "سؤال", a: "جواب" }, { q: "", a: "invalid" }],
    reading_minutes: 120,
    is_featured: true,
  });

  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.payload.slug, "new-noorak-guide");
    assert.deepEqual(valid.payload.seo_keywords_ar, ["نورك", "ويندوز"]);
    assert.deepEqual(valid.payload.faq_ar, [{ q: "سؤال", a: "جواب" }]);
    assert.equal(valid.payload.reading_minutes, 60);
  }
});

test("pickLocalizedPost preserves SEO title, description, keywords, and FAQ per locale", () => {
  const arView = pickLocalizedPost(SAMPLE_STARTER_POST, "ar");
  assert.equal(arView.seoTitle, "حل توقف الأذان | نورك");
  assert.equal(arView.faq.length, 1);
  assert.equal(arView.faq[0].q, "هل يعمل بلا نت؟");

  const enView = pickLocalizedPost(SAMPLE_STARTER_POST, "en");
  assert.equal(enView.seoTitle, "Fix Adhan Alarm | Noorak");
  assert.equal(enView.seoDescription, "Quick lockscreen Adhan guide.");
  assert.deepEqual(enView.seoKeywords, ["Noorak", "Adhan"]);
});

test("resolvePublishedBlogPostsUseCase preserves starter SEO fallback and draft respect", async () => {
  const unconfigured = await resolvePublishedBlogPostsUseCase({
    port: null,
    starterPosts: [SAMPLE_STARTER_POST],
  });
  assert.equal(unconfigured.length, 1);
  assert.equal(unconfigured[0].slug, SAMPLE_STARTER_POST.slug);

  const intentionalAllDrafts = await resolvePublishedBlogPostsUseCase({
    port: {
      async fetchPublishedRows() {
        return { data: [], error: false };
      },
      async countTotalRows() {
        return { count: 2, error: false };
      },
    },
    starterPosts: [SAMPLE_STARTER_POST],
  });
  assert.equal(intentionalAllDrafts.length, 0);

  const normalized = normalizeBlogPostRow({
    id: "1",
    slug: "test-post",
    title_ar: "عنوان",
    excerpt_ar: "مقتطف",
    content_md_ar: "محتوى",
    status: "published",
    reading_minutes: 9,
  });
  assert.equal(normalized.reading_minutes, 9);
  assert.equal(normalized.category, "adhan_reliability");
});

test("release domain rules validate release input, filter missing GitHub tags, and extract bullets", () => {
  const bad = validateCreateReleaseInput({ version: "", title_ar: "تحديث" });
  assert.equal(bad.ok, false);

  const ok = validateCreateReleaseInput({
    version: "v1.2.0",
    release_type: "major",
    title_ar: "تحديث جديد",
    apk_url: "http://insecure.example/app.apk",
    github_release_url: "https://github.com/Ibrahim-Nasser0/islamic_app/releases/tag/v1.2.0",
    highlights_ar: [{ type: "fix", text: "إصلاح صوت الفجر" }, { type: "feature", text: "  " }],
    is_published: true,
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.payload.apk_url, null);
    assert.equal(ok.payload.highlights_ar.length, 1);
    assert.equal(ok.payload.highlights_ar[0].type, "fix");
  }

  const missing = findMissingGithubReleases(
    [{ version: "V1.1.0" }],
    [{ version: "v1.1.0" }, { version: "v1.2.0" }]
  );
  assert.deepEqual(missing, [{ version: "v1.2.0" }]);

  const bullets = extractReleaseNotesBullets("- Improved Adhan alarm\n* Added deck");
  assert.equal(bullets.length, 2);
  assert.equal(bullets[0].text, "Improved Adhan alarm");
});
