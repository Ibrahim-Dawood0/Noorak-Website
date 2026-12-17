import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicHubView } from "@/features/landing/presentation/pages/TopicHubView";
import { JsonLd } from "@/shared/ui/JsonLd";
import { getLatestReleaseInfo } from "@/lib/github-release";
import {
  getCommonMessages,
  getTopicsMessages,
  isValidLocale,
  TopicHubId,
} from "@/lib/i18n";
import { getLandingDynamicData } from "@/lib/landing-data";
import { buildLocaleMetadata, buildSubpageJsonLd } from "@/lib/seo";

/**
 * Shared route helpers for the three Islamic Topic Hubs (prayer, hadith, quran)
 * keeping route files concise and preventing duplicated metadata/schema logic.
 */
export async function generateTopicHubMetadata(
  localeParam: string,
  topicId: TopicHubId
): Promise<Metadata> {
  if (!isValidLocale(localeParam)) return {};
  const [common, topics] = await Promise.all([
    getCommonMessages(localeParam),
    getTopicsMessages(localeParam),
  ]);
  const hub = topics.hubs[topicId];

  return buildLocaleMetadata({
    locale: localeParam,
    path: hub.slug,
    title: hub.seo.title,
    description: hub.seo.description,
    siteName: common.seo.siteName,
    keywords: hub.seo.keywords,
    ogType: "article",
  });
}

export async function renderTopicHubPage(
  localeParam: string,
  topicId: TopicHubId
) {
  if (!isValidLocale(localeParam)) {
    notFound();
  }

  const [common, topics, release, dynamicData] = await Promise.all([
    getCommonMessages(localeParam),
    getTopicsMessages(localeParam),
    getLatestReleaseInfo(),
    getLandingDynamicData(),
  ]);

  const hub = topics.hubs[topicId];
  const jsonLd = buildSubpageJsonLd({
    locale: localeParam,
    path: hub.slug,
    title: hub.seo.title,
    description: hub.seo.description,
    pageType: "WebPage",
    homeLabel: common.nav.home,
    pageLabel: hub.shortLabel,
    breadcrumbs: [
      { name: topics.breadcrumbFeatures, path: "/features" },
      { name: hub.shortLabel, path: hub.slug },
    ],
    faqItems: hub.faqSection.items,
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <TopicHubView
        locale={localeParam}
        topicId={topicId}
        common={common}
        topics={topics}
        releaseVersion={release.version}
        downloadCount={dynamicData.downloadCount}
      />
    </>
  );
}
