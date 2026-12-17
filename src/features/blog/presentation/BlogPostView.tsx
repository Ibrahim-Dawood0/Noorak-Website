import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Download,
  ScrollText,
  Smartphone,
} from "lucide-react";
import { pickLocalizedPost } from "@/features/blog/domain/blog-rules";
import { formatUtcDate } from "@/shared/lib/format";
import {
  BlogMessages,
  buildLocalizedPath,
  CommonMessages,
  Locale,
} from "@/lib/i18n";
import { BlogPostItem } from "@/shared/domain/entities";
import { FooterSection } from "@/features/landing/presentation/FooterSection";
import {
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
} from "@/shared/ui/GeometricMotifs";
import {
  extractMarkdownHeadings,
  MarkdownArticleBody,
} from "@/shared/ui/MarkdownArticleBody";
import {
  ParallaxWatermark,
  ScrollProgressThread,
  ScrollReveal,
} from "@/shared/ui/MotionSanctuary";
import { SiteHeader } from "@/features/landing/presentation/SiteHeader";

export function BlogPostView({
  locale,
  common,
  messages: t,
  post,
  relatedPosts,
}: {
  locale: Locale;
  common: CommonMessages;
  messages: BlogMessages;
  post: BlogPostItem;
  relatedPosts: BlogPostItem[];
}) {
  const isAr = locale === "ar";
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const view = pickLocalizedPost(post, locale);
  const headings = extractMarkdownHeadings(view.contentMd);
  const homePath = buildLocalizedPath(locale, "/");
  const blogPath = buildLocalizedPath(locale, "/blog");

  return (
    <div className="min-h-screen bg-[#07100D]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="blog" />

      <main id="main-content">
        {/* Article Monument Header */}
        <section className="relative overflow-hidden border-b border-[#D8B467]/15 bg-[#091511] py-12 sm:py-16">
          <ParallaxWatermark
            speed={0.05}
            className="pointer-events-none absolute inset-0"
          >
            <OctagramPatternOverlay />
          </ParallaxWatermark>

          <div className="sanctuary-container relative">
            {/* Breadcrumb Trail */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-[#9FB0A8]"
            >
              <Link
                href={homePath}
                className="transition-colors hover:text-[#F5DFA4]"
              >
                {common.nav.home}
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href={blogPath}
                className="transition-colors hover:text-[#F5DFA4]"
              >
                {common.nav.blog}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="truncate font-semibold text-[#D8B467]">
                {t.categories[view.category]}
              </span>
            </nav>

            {/* Metadata Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/40 bg-[#1B5E4F]/35 px-3 py-1 font-bold text-[#F5DFA4]">
                <RubElHizbMark className="h-2.5 w-2.5" />
                <span>{t.categories[view.category]}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/20 bg-[#07100D] px-3 py-1 text-[#CBD5CE]">
                <Clock className="h-3.5 w-3.5 text-[#D8B467]" />
                <span>
                  <span className="font-latin font-bold">
                    {view.readingMinutes}
                  </span>{" "}
                  {t.readingTimeSuffix}
                </span>
              </span>
              {view.publishedAt && (
                <span className="rounded-sm border border-white/10 bg-[#07100D] px-3 py-1 text-[#92A49B]">
                  {t.updatedPrefix}:{" "}
                  <span className="font-latin font-semibold text-[#E5C67E]">
                    {formatUtcDate(view.updatedAt || view.publishedAt, locale)}
                  </span>
                </span>
              )}
            </div>

            <h1 className="font-sacred mt-5 max-w-4xl text-[clamp(1.75rem,3.4vw,3rem)] font-bold leading-[1.32] text-[#F7F1E3]">
              {view.title}
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#B6C5BE] sm:text-base">
              {view.excerpt}
            </p>
          </div>
        </section>

        {/* Main 38/62 Editorial Reading Layout */}
        <section className="sanctuary-container sanctuary-section-y">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Article Content Column (62% / 8 columns) */}
            <article className="space-y-8 lg:col-span-8">
              {/* GEO TL;DR Quick Answer Box */}
              {view.tldr && (
                <ScrollReveal>
                  <div className="relative rounded-2xl border border-[#D8B467]/40 bg-[#0D1915] p-6">
                    <ManuscriptCorners color="rgba(216, 180, 103, 0.45)" />
                    <div className="flex items-center gap-2 text-xs font-bold text-[#F5DFA4]">
                      <RubElHizbMark className="h-3.5 w-3.5 text-[#D8B467]" />
                      <span>{t.articlePage.tldrTitle}</span>
                    </div>
                    <p className="mt-3 text-sm leading-[1.85] text-[#E6ECE9] sm:text-base">
                      {view.tldr}
                    </p>
                  </div>
                </ScrollReveal>
              )}

              {/* Safe Structured Markdown Body */}
              <ScrollReveal delayMs={40}>
                <div className="rounded-2xl border border-[#D8B467]/20 bg-[#0A1410] p-6 sm:p-8">
                  <MarkdownArticleBody markdown={view.contentMd} />
                </div>
              </ScrollReveal>

              {/* Per-Article FAQ Section */}
              {view.faq.length > 0 && (
                <ScrollReveal delayMs={60}>
                  <div className="rounded-2xl border border-[#D8B467]/25 bg-[#0D1915] p-6 sm:p-8">
                    <div className="flex items-center gap-2 border-b border-[#D8B467]/15 pb-3">
                      <RubElHizbMark className="h-3.5 w-3.5 text-[#D8B467]" />
                      <h2 className="font-sacred text-2xl font-bold text-[#F7F1E3]">
                        {t.articlePage.faqTitle}
                      </h2>
                    </div>
                    <div className="mt-5 divide-y divide-[#D8B467]/15">
                      {view.faq.map((item, idx) => (
                        <div key={idx} className="py-4 first:pt-0 last:pb-0">
                          <h3 className="text-sm font-bold text-[#F5DFA4] sm:text-base">
                            {item.q}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#B6C5BE]">
                            {item.a}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              )}

              {/* Back to Blog Index */}
              <div className="pt-2">
                <Link
                  href={blogPath}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${SANCTUARY_SECONDARY_BTN}`}
                >
                  <BackArrow className="h-4 w-4 text-[#D8B467]" />
                  <span>{t.articlePage.backToBlog}</span>
                </Link>
              </div>
            </article>

            {/* Sticky Reading Companion & App CTA (38% / 4 columns) */}
            <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-24">
              {headings.length > 0 && (
                <div className="rounded-2xl border border-[#D8B467]/25 bg-[#0D1915] p-5">
                  <h2 className="text-xs font-bold tracking-wide text-[#F5DFA4]">
                    {t.articlePage.tocTitle}
                  </h2>
                  <ul className="mt-3 space-y-2 border-s border-[#D8B467]/25 ps-3.5">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className={`block text-xs leading-relaxed transition-colors hover:text-[#F5DFA4] ${
                            h.level === 3
                              ? "ps-3 text-[#92A49B]"
                              : "font-semibold text-[#CBD5CE]"
                          }`}
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick Noorak Download & Hubs Plaque */}
              <div className="relative rounded-2xl border border-[#D8B467]/40 bg-[#0A1612] p-5">
                <ManuscriptCorners color="rgba(216, 180, 103, 0.4)" />
                <h2 className="font-sacred text-xl font-bold text-[#F7F1E3]">
                  {t.articlePage.ctaTitle}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#A3B5AC]">
                  {t.articlePage.ctaDesc}
                </p>

                <div className="mt-4 space-y-2.5">
                  <Link
                    href={`${homePath}#download`}
                    className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${SANCTUARY_PRIMARY_CTA}`}
                  >
                    <Download className="h-4 w-4 text-[#F2D184]" />
                    <span>{t.articlePage.ctaDownload}</span>
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/guide")}
                    className={`inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${SANCTUARY_SECONDARY_BTN}`}
                  >
                    <Smartphone className="h-3.5 w-3.5 text-[#D8B467]" />
                    <span>{t.articlePage.ctaGuide}</span>
                  </Link>
                </div>

                {/* Internal Topic Hubs */}
                <div className="mt-5 space-y-1.5 border-t border-[#D8B467]/15 pt-4 text-xs">
                  <Link
                    href={buildLocalizedPath(locale, "/prayer-times-adhan")}
                    className="flex items-center gap-2 rounded-lg py-1.5 text-[#CBD5CE] hover:text-[#F5DFA4]"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#D8B467]" />
                    <span>{t.articlePage.hubPrayer}</span>
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/hadith-prophetic-sunnah")}
                    className="flex items-center gap-2 rounded-lg py-1.5 text-[#CBD5CE] hover:text-[#F5DFA4]"
                  >
                    <ScrollText className="h-3.5 w-3.5 text-[#D8B467]" />
                    <span>{t.articlePage.hubHadith}</span>
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/quran-islamic-tools")}
                    className="flex items-center gap-2 rounded-lg py-1.5 text-[#CBD5CE] hover:text-[#F5DFA4]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#D8B467]" />
                    <span>{t.articlePage.hubQuran}</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Related Guides */}
          {relatedPosts.length > 0 && (
            <ScrollReveal>
              <div className="mt-14 border-t border-[#D8B467]/15 pt-10">
                <h2 className="font-sacred text-2xl font-bold text-[#F7F1E3]">
                  {t.articlePage.relatedTitle}
                </h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {relatedPosts.slice(0, 3).map((rel) => {
                    const relView = pickLocalizedPost(rel, locale);
                    return (
                      <Link
                        key={relView.slug}
                        href={buildLocalizedPath(locale, `/blog/${relView.slug}`)}
                        className="group rounded-2xl border border-[#D8B467]/20 bg-[#0A1410] p-5 transition-colors hover:border-[#D8B467]/55 hover:bg-[#0D1915]"
                      >
                        <span className="rounded-sm border border-[#D8B467]/25 px-2 py-0.5 text-[10.5px] font-bold text-[#D8B467]">
                          {t.categories[relView.category]}
                        </span>
                        <h3 className="font-sacred mt-3 text-lg font-bold leading-snug text-[#F4EFE4] group-hover:text-[#F5DFA4]">
                          {relView.title}
                        </h3>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                          <span>{t.readArticleBtn}</span>
                          <ForwardArrow className="h-3 w-3" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>
          )}
        </section>
      </main>

      <FooterSection locale={locale} messages={common} />
    </div>
  );
}
