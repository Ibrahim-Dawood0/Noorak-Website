"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Clock } from "lucide-react";
import { BLOG_CATEGORIES, pickLocalizedPost } from "@/lib/blog-shared";
import { formatUtcDate } from "@/lib/format";
import {
  BlogMessages,
  buildLocalizedPath,
  CommonMessages,
  Locale,
} from "@/lib/i18n";
import { BlogPostCategory, BlogPostItem } from "@/lib/supabase/config";
import { FooterSection } from "./FooterSection";
import {
  GoldHairlineDivider,
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SectionSanctuaryHeader,
} from "./GeometricMotifs";
import {
  ParallaxWatermark,
  ScrollProgressThread,
  ScrollReveal,
} from "./MotionSanctuary";
import { SiteHeader } from "./SiteHeader";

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

  const localizedPosts = useMemo(
    () => posts.map((post) => pickLocalizedPost(post, locale)),
    [posts, locale]
  );

  const featuredPost =
    selectedCategory === "all"
      ? (localizedPosts.find((p) => p.isFeatured) ?? localizedPosts[0] ?? null)
      : null;

  const filteredPosts = useMemo(() => {
    const base =
      selectedCategory === "all"
        ? localizedPosts.filter((p) => p.slug !== featuredPost?.slug)
        : localizedPosts.filter((p) => p.category === selectedCategory);
    return base;
  }, [featuredPost?.slug, localizedPosts, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#07100D]">
      <ScrollProgressThread locale={locale} />
      <SiteHeader locale={locale} messages={common} activePage="blog" />

      <main id="main-content">
        {/* Hero Header */}
        <section className="relative overflow-hidden border-b border-[#D8B467]/15 bg-[#091511] py-14 sm:py-16">
          <ParallaxWatermark
            speed={0.05}
            className="pointer-events-none absolute inset-0"
          >
            <OctagramPatternOverlay />
          </ParallaxWatermark>

          <div className="sanctuary-container relative">
            <SectionSanctuaryHeader
              eyebrow={t.eyebrow}
              title={t.title}
              subtitle={t.subtitle}
            />

            {/* Category Filter Strip */}
            <div className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                  selectedCategory === "all"
                    ? "border-[#D8B467] bg-[#1B5E4F] text-[#F5DFA4]"
                    : "border-[#D8B467]/25 bg-[#0D1915] text-[#CBD5CE] hover:border-[#D8B467]/50"
                }`}
              >
                {selectedCategory === "all" && (
                  <RubElHizbMark className="h-2.5 w-2.5" />
                )}
                <span>{t.allCategories}</span>
              </button>

              {BLOG_CATEGORIES.map((catId) => {
                const active = selectedCategory === catId;
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => setSelectedCategory(catId)}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                      active
                        ? "border-[#D8B467] bg-[#1B5E4F] text-[#F5DFA4]"
                        : "border-[#D8B467]/25 bg-[#0D1915] text-[#CBD5CE] hover:border-[#D8B467]/50"
                    }`}
                  >
                    {active && <RubElHizbMark className="h-2.5 w-2.5" />}
                    <span>{t.categories[catId]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="sanctuary-container sanctuary-section-y space-y-10">
          {/* Featured Article Monument */}
          {featuredPost && (
            <ScrollReveal>
              <article className="relative overflow-hidden rounded-2xl border border-[#D8B467]/45 bg-[#0D1915] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
                <ManuscriptCorners color="rgba(216, 180, 103, 0.5)" />

                <div className="lg:col-span-8">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8B467]/45 bg-[#1B5E4F]/35 px-2.5 py-1 font-bold text-[#F5DFA4]">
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
                      className="hover:text-[#F5DFA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                    >
                      {featuredPost.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#B6C5BE] sm:text-base">
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#D8B467]/15 pt-5 lg:col-span-4 lg:mt-0 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
                  {featuredPost.publishedAt && (
                    <div className="text-xs text-[#92A49B]">
                      <span>{t.publishedPrefix}: </span>
                      <span className="font-latin font-semibold text-[#E5C67E]">
                        {formatUtcDate(featuredPost.publishedAt, locale)}
                      </span>
                    </div>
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

          {/* Editorial Reading List (2-Column Architectural Layout, Not Bento) */}
          {filteredPosts.length === 0 && !featuredPost ? (
            <div className="rounded-2xl border border-[#D8B467]/20 bg-[#0A1410] p-8 text-center text-sm text-[#92A49B]">
              {t.emptyState}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredPosts.map((post, idx) => (
                <ScrollReveal key={post.slug} delayMs={idx * 45}>
                  <article className="group relative flex h-full flex-col justify-between rounded-2xl border border-[#D8B467]/25 bg-[#0A1410] p-6 transition-all duration-300 hover:border-[#D8B467]/55 hover:bg-[#0D1915]">
                    <ManuscriptCorners color="rgba(216, 180, 103, 0.25)" />

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="rounded-sm border border-[#D8B467]/30 bg-[#07100D] px-2.5 py-0.5 font-bold text-[#D8B467]">
                          {t.categories[post.category]}
                        </span>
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

                      <h2 className="font-sacred mt-4 text-xl font-bold leading-snug text-[#F4EFE4] sm:text-2xl">
                        <Link
                          href={buildLocalizedPath(locale, `/blog/${post.slug}`)}
                          className="transition-colors group-hover:text-[#F5DFA4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
                        >
                          {post.title}
                        </Link>
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#A3B5AC]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#D8B467]/12 pt-4">
                      {post.publishedAt && (
                        <span className="font-latin text-xs font-medium text-[#92A49B]">
                          {formatUtcDate(post.publishedAt, locale)}
                        </span>
                      )}

                      <Link
                        href={buildLocalizedPath(locale, `/blog/${post.slug}`)}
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
          )}
        </section>

        <GoldHairlineDivider />
      </main>

      <FooterSection locale={locale} messages={common} />
    </div>
  );
}
