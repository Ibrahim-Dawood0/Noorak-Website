"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  ScrollText,
  Search,
  X,
} from "lucide-react";
import { BLOG_CATEGORIES, pickLocalizedPost } from "@/features/blog/domain/blog-rules";
import { formatUtcDate } from "@/shared/lib/format";
import {
  BlogMessages,
  buildLocalizedPath,
  CommonMessages,
  Locale,
} from "@/lib/i18n";
import { BlogPostCategory, BlogPostItem } from "@/shared/domain/entities";
import { FooterSection } from "@/features/landing/presentation/FooterSection";
import {
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
} from "@/shared/ui/GeometricMotifs";
import {
  CountUpMetric,
  ParallaxWatermark,
  ScrollProgressSpine,
  ScrollProgressThread,
  ScrollReveal,
} from "@/shared/ui/MotionSanctuary";
import { SiteHeader } from "@/features/landing/presentation/SiteHeader";

export function BlogIndexView({
  locale,
  common,
  messages: t,
  posts,
}: {
  locale: Locale;
  common: CommonMessages;
  messages: BlogMessages;
  posts: BlogPostItem[];
}) {
  const isAr = locale === "ar";
  const DirectionalArrow = isAr ? ArrowLeft : ArrowRight;
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | BlogPostCategory
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  const localizedPosts = useMemo(
    () => posts.map((post) => pickLocalizedPost(post, locale)),
    [posts, locale]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<BlogPostCategory, number> = {
      adhan_reliability: 0,
      desktop_windows: 0,
      quran_hadith: 0,
      privacy_seasons: 0,
    };
    for (const p of localizedPosts) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [localizedPosts]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilter =
    selectedCategory !== "all" || normalizedQuery.length > 0;

  const featuredPost = !hasActiveFilter
    ? (localizedPosts.find((p) => p.isFeatured) ?? localizedPosts[0] ?? null)
    : null;

  const ledgerPosts = useMemo(() => {
    return localizedPosts.filter((p) => {
      if (!hasActiveFilter && featuredPost && p.slug === featuredPost.slug) {
        return false;
      }
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.excerpt.toLowerCase().includes(normalizedQuery) ||
        (p.tldr ?? "").toLowerCase().includes(normalizedQuery)
      );
    });
  }, [
    featuredPost,
    hasActiveFilter,
    localizedPosts,
    normalizedQuery,
    selectedCategory,
  ]);

  const archiveMetrics = [
    {
      value: String(localizedPosts.length),
      label: t.statsMetrics.articlesLabel,
      detail: t.statsMetrics.articlesDetail,
    },
    {
      value: String(BLOG_CATEGORIES.length),
      label: t.statsMetrics.categoriesLabel,
      detail: t.statsMetrics.categoriesDetail,
    },
    {
      value: "100%",
      label: t.statsMetrics.offlineLabel,
      detail: t.statsMetrics.offlineDetail,
    },
  ];

  const featuredLead = localizedPosts.find((p) => p.isFeatured) ?? localizedPosts[0];

  return (
    <div className="min-h-screen bg-[#07100D] text-[#F2EFE9]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="blog" />

      <main id="main-content">
        {/* Asymmetric 7/5 Editorial Hero + Archive Ledger */}
        <section className="relative overflow-hidden border-b border-[var(--sanctuary-border)] bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D] py-14 sm:py-20">
          <ParallaxWatermark
            speed={0.05}
            className="pointer-events-none absolute inset-0 text-[#2A8772]"
          >
            <OctagramPatternOverlay />
          </ParallaxWatermark>

          <div className="sanctuary-container relative grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div
                style={{ animationDelay: "40ms" }}
                className="animate-sanctuary-rise inline-flex items-center gap-2 rounded-sm border border-[#D8B467]/35 bg-[#0D1915] px-4 py-1.5 text-xs font-bold text-[#E0B866]"
              >
                <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
                <span>{t.eyebrow}</span>
              </div>

              <h1
                style={{ animationDelay: "110ms" }}
                className="animate-sanctuary-rise font-sacred mt-5 text-3xl leading-[1.24] font-bold text-[#F4EFE4] sm:text-5xl"
              >
                {t.title}
              </h1>

              <p
                style={{ animationDelay: "170ms" }}
                className="animate-sanctuary-rise mt-4 max-w-2xl text-sm leading-relaxed text-[#9BB0A6] sm:text-base"
              >
                {t.subtitle}
              </p>

              {featuredLead && (
                <div
                  style={{ animationDelay: "230ms" }}
                  className="animate-sanctuary-rise mt-7 flex flex-wrap items-center gap-3.5"
                >
                  <Link
                    href={buildLocalizedPath(locale, `/blog/${featuredLead.slug}`)}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                  >
                    <BookOpen className="h-4 w-4 text-[#F2D184]" />
                    <span>{t.heroLatestBtn}</span>
                    <DirectionalArrow className="h-4 w-4" />
                  </Link>

                  <Link
                    href={buildLocalizedPath(locale, "/guide")}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
                  >
                    <span>{t.articlePage.ctaGuide}</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Sharp-Ruled Archive Telemetry Ledger (~42%) */}
            <div
              style={{ animationDelay: "200ms" }}
              className="animate-sanctuary-rise relative border border-[#D8B467]/30 bg-[#0A1511]/95 lg:col-span-5"
            >
              <ManuscriptCorners color="rgba(216, 180, 103, 0.45)" />
              <div className="divide-y divide-[#D8B467]/15">
                {archiveMetrics.map((metric, idx) => (
                  <div
                    key={metric.label}
                    className="flex items-center justify-between gap-4 px-5 py-4.5 sm:px-6"
                  >
                    <div>
                      <span className="font-latin text-[10px] font-bold tracking-widest text-[#D8B467]/75">
                        0{idx + 1}
                      </span>
                      <span className="mt-0.5 block text-sm font-bold text-[#F4EFE4]">
                        {metric.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#92A49B]">
                        {metric.detail}
                      </span>
                    </div>
                    <CountUpMetric
                      value={metric.value}
                      locale={locale}
                      className="font-latin shrink-0 text-2xl font-black text-[#F5DFA4] tabular-nums sm:text-3xl"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 38/62 Sticky Companion & Scroll-Lit Vertical Reading Ledger */}
        <section className="sanctuary-container sanctuary-section-y">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Sticky Companion Rail (38% / 4 cols) */}
            <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-24">
              {/* Search & Category Index */}
              <div className="relative rounded-2xl border border-[#D8B467]/30 bg-[#0D1915] p-5">
                <ManuscriptCorners color="rgba(216, 180, 103, 0.35)" />

                <label
                  htmlFor="blog-search-input"
                  className="block text-xs font-bold text-[#F5DFA4]"
                >
                  {t.searchLabel}
                </label>
                <div className="relative mt-2.5">
                  <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#92A49B]" />
                  <input
                    id="blog-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="h-11 w-full rounded-xl border border-[#D8B467]/25 bg-[#07100D] ps-9 pe-9 text-xs text-[#F2EFE9] placeholder:text-[#7E9289] focus:border-[#D8B467] focus:outline-none focus:ring-2 focus:ring-[#D8B467]/40"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={t.clearFiltersBtn}
                      className="absolute top-1/2 end-2.5 -translate-y-1/2 rounded-md p-1 text-[#92A49B] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-6 border-t border-[#D8B467]/15 pt-4">
                  <h2 className="text-xs font-bold tracking-wide text-[#F5DFA4]">
                    {t.filterTitle}
                  </h2>
                  <div className="mt-3 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("all")}
                      className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                        selectedCategory === "all"
                          ? "border-[#D8B467]/70 bg-[#1B5E4F]/45 text-[#F5DFA4]"
                          : "border-[#D8B467]/15 bg-[#07100D]/80 text-[#CBD5CE] hover:border-[#D8B467]/40 hover:text-white"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        {selectedCategory === "all" && (
                          <RubElHizbMark className="h-2.5 w-2.5 text-[#D8B467]" />
                        )}
                        <span>{t.allCategories}</span>
                      </span>
                      <span className="font-latin rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2 py-0.5 text-[10px] font-extrabold text-[#E5C67E] tabular-nums">
                        {localizedPosts.length}
                      </span>
                    </button>

                    {BLOG_CATEGORIES.map((catId) => {
                      const active = selectedCategory === catId;
                      return (
                        <button
                          key={catId}
                          type="button"
                          onClick={() => setSelectedCategory(catId)}
                          className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                            active
                              ? "border-[#D8B467]/70 bg-[#1B5E4F]/45 text-[#F5DFA4]"
                              : "border-[#D8B467]/15 bg-[#07100D]/80 text-[#CBD5CE] hover:border-[#D8B467]/40 hover:text-white"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 text-start">
                            {active && (
                              <RubElHizbMark className="h-2.5 w-2.5 shrink-0 text-[#D8B467]" />
                            )}
                            <span>{t.categories[catId]}</span>
                          </span>
                          <span className="font-latin shrink-0 rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2 py-0.5 text-[10px] font-extrabold text-[#E5C67E] tabular-nums">
                            {categoryCounts[catId]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Internal Specialized Hubs Box */}
              <div className="rounded-2xl border border-[#D8B467]/20 bg-[#0A1511] p-5">
                <h2 className="text-xs font-bold tracking-wide text-[#F5DFA4]">
                  {t.topicsNavTitle}
                </h2>
                <div className="mt-3 space-y-1.5 border-t border-[#D8B467]/15 pt-3 text-xs">
                  <Link
                    href={buildLocalizedPath(locale, "/prayer-times-adhan")}
                    className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-[#CBD5CE] transition-colors hover:bg-[#0D1915] hover:text-[#F5DFA4]"
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
                    <span>{t.articlePage.hubPrayer}</span>
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/hadith-prophetic-sunnah")}
                    className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-[#CBD5CE] transition-colors hover:bg-[#0D1915] hover:text-[#F5DFA4]"
                  >
                    <ScrollText className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
                    <span>{t.articlePage.hubHadith}</span>
                  </Link>
                  <Link
                    href={buildLocalizedPath(locale, "/quran-islamic-tools")}
                    className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-[#CBD5CE] transition-colors hover:bg-[#0D1915] hover:text-[#F5DFA4]"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" />
                    <span>{t.articlePage.hubQuran}</span>
                  </Link>
                </div>
              </div>
            </aside>

            {/* Primary Reading Column (62% / 8 cols) */}
            <div className="space-y-8 lg:col-span-8">
              {/* Featured Monument Plaque */}
              {featuredPost && (
                <ScrollReveal>
                  <article className="relative overflow-hidden rounded-2xl border border-[#D8B467]/50 bg-gradient-to-br from-[#0F241C] via-[#0C1914] to-[#08120F] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.48)] sm:p-8">
                    <ManuscriptCorners color="rgba(216, 180, 103, 0.55)" />

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/45 bg-[#1B5E4F]/45 px-2.5 py-1 font-bold text-[#F5DFA4]">
                        <RubElHizbMark className="h-2.5 w-2.5" />
                        <span>{t.featuredBadge}</span>
                      </span>
                      <span className="rounded-sm border border-[#D8B467]/25 bg-[#07100D] px-2.5 py-1 font-semibold text-[#D8B467]">
                        {t.categories[featuredPost.category]}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#9FB0A8]">
                        <Clock className="h-3 w-3 text-[#D8B467]" />
                        <span>
                          <span className="font-latin font-bold">
                            {featuredPost.readingMinutes}
                          </span>{" "}
                          {t.readingTimeSuffix}
                        </span>
                      </span>
                    </div>

                    <h2 className="font-sacred mt-4 text-2xl font-bold leading-snug text-[#F7F1E3] sm:text-3xl">
                      <Link
                        href={buildLocalizedPath(
                          locale,
                          `/blog/${featuredPost.slug}`
                        )}
                        className="transition-colors hover:text-[#F5DFA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                      >
                        {featuredPost.title}
                      </Link>
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-[#B6C5BE] sm:text-base">
                      {featuredPost.excerpt}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8B467]/15 pt-5">
                      {featuredPost.publishedAt && (
                        <span className="text-xs text-[#92A49B]">
                          {t.publishedPrefix}:{" "}
                          <span className="font-latin font-semibold text-[#E5C67E]">
                            {formatUtcDate(featuredPost.publishedAt, locale)}
                          </span>
                        </span>
                      )}

                      <Link
                        href={buildLocalizedPath(
                          locale,
                          `/blog/${featuredPost.slug}`
                        )}
                        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
                      >
                        <BookOpen className="h-4 w-4 text-[#F2D184]" />
                        <span>{t.readArticleBtn}</span>
                        <DirectionalArrow className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                </ScrollReveal>
              )}

              {/* Scroll-Lit Vertical Reading Ledger */}
              {ledgerPosts.length === 0 && !featuredPost ? (
                <div className="rounded-2xl border border-[#D8B467]/25 bg-[#0A1410] p-8 text-center">
                  <p className="text-sm text-[#92A49B]">{t.emptyState}</p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory("all");
                        setSearchQuery("");
                      }}
                      className={`mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${SANCTUARY_SECONDARY_BTN}`}
                    >
                      <span>{t.clearFiltersBtn}</span>
                    </button>
                  )}
                </div>
              ) : (
                ledgerPosts.length > 0 && (
                  <div className="relative">
                    <ScrollProgressSpine className="absolute top-6 bottom-6 start-3.5 hidden sm:block" />

                    <div className="space-y-5 sm:ps-10">
                      {ledgerPosts.map((post, idx) => (
                        <ScrollReveal key={post.slug} delayMs={idx * 45}>
                          <article className="group relative rounded-2xl border border-[#D8B467]/25 bg-[#0A1410] p-6 transition-all duration-300 hover:border-[#D8B467]/60 hover:bg-[#0D1915]">
                            <ManuscriptCorners color="rgba(216, 180, 103, 0.28)" />

                            {/* Start Hover Accent Bar */}
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-6 start-0 w-[3px] rounded-full bg-gradient-to-b from-[#2A8772] via-[#D8B467] to-[#F5DFA4] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />

                            {/* Spine Numeral Node */}
                            <span
                              aria-hidden="true"
                              className="font-latin absolute -start-[2.95rem] top-7 hidden h-7 w-7 items-center justify-center rounded-full border border-[#D8B467]/40 bg-[#07120E] text-[11px] font-extrabold text-[#D8B467] transition-colors group-hover:border-[#F5DFA4] group-hover:bg-[#D8B467] group-hover:text-[#07100D] sm:inline-flex"
                            >
                              0{idx + 1}
                            </span>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-latin rounded-sm border border-[#D8B467]/30 bg-[#07100D] px-2 py-0.5 font-extrabold text-[#F5DFA4] sm:hidden">
                                  0{idx + 1}
                                </span>
                                <span className="rounded-sm border border-[#D8B467]/30 bg-[#07100D] px-2.5 py-0.5 font-bold text-[#D8B467]">
                                  {t.categories[post.category]}
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-[#92A49B]">
                                <Clock className="h-3 w-3 text-[#2A8772]" />
                                <span>
                                  <span className="font-latin font-bold">
                                    {post.readingMinutes}
                                  </span>{" "}
                                  {t.readingTimeSuffix}
                                </span>
                              </span>
                            </div>

                            <h2 className="font-sacred mt-3.5 text-xl font-bold leading-snug text-[#F4EFE4] sm:text-2xl">
                              <Link
                                href={buildLocalizedPath(
                                  locale,
                                  `/blog/${post.slug}`
                                )}
                                className="transition-colors group-hover:text-[#F5DFA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                              >
                                {post.title}
                              </Link>
                            </h2>

                            <p className="mt-2.5 text-sm leading-relaxed text-[#A3B5AC]">
                              {post.excerpt}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D8B467]/12 pt-4">
                              {post.publishedAt && (
                                <span className="font-latin text-xs font-medium text-[#92A49B]">
                                  {formatUtcDate(post.publishedAt, locale)}
                                </span>
                              )}

                              <Link
                                href={buildLocalizedPath(
                                  locale,
                                  `/blog/${post.slug}`
                                )}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6EE7B7] transition-colors hover:text-[#F5DFA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                              >
                                <span>{t.readArticleBtn}</span>
                                <DirectionalArrow className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </article>
                        </ScrollReveal>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </section>
      </main>

      <FooterSection locale={locale} messages={common} />
    </div>
  );
}
