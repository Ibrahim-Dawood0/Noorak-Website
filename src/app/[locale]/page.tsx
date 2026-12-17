import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLatestReleaseInfo } from "@/lib/github-release";
import {
  getCommonMessages,
  getHomeMessages,
  isValidLocale,
} from "@/lib/i18n";
import { getLandingDynamicData } from "@/lib/landing-data";
import { buildHomeJsonLd, buildLocaleMetadata } from "@/lib/seo";
import { AppTourSection } from "@/features/landing/presentation/AppTourSection";
import { DownloadSection } from "@/features/landing/presentation/DownloadSection";
import { FaqSection } from "@/features/landing/presentation/FaqSection";
import { FeaturesBento } from "@/features/landing/presentation/FeaturesBento";
import { FeedbackSection } from "@/features/landing/presentation/FeedbackSection";
import { FooterSection } from "@/features/landing/presentation/FooterSection";
import { HeroSection } from "@/features/landing/presentation/HeroSection";
import { LandingStateProvider } from "@/features/landing/presentation/LandingStateProvider";
import { NativeReliabilitySection } from "@/features/landing/presentation/NativeReliabilitySection";
import { ReleasesTimelineSection } from "@/features/landing/presentation/ReleasesTimelineSection";
import { SectionScrollRail } from "@/features/landing/presentation/SectionScrollRail";
import { SiteHeader } from "@/features/landing/presentation/SiteHeader";
import { SiteNoticeBanner } from "@/features/landing/presentation/SiteNoticeBanner";
import { StickyMobileCta } from "@/features/landing/presentation/StickyMobileCta";
import { TrustStrip } from "@/features/landing/presentation/TrustStrip";
import { InteractiveLockscreenShowcase } from "@/features/landing/presentation/lockscreen-showcase/InteractiveLockscreenShowcase";
import { GoldHairlineDivider } from "@/shared/ui/GeometricMotifs";
import { JsonLd } from "@/shared/ui/JsonLd";
import { ScrollProgressThread } from "@/shared/ui/MotionSanctuary";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const [common, home] = await Promise.all([
    getCommonMessages(locale),
    getHomeMessages(locale),
  ]);

  return buildLocaleMetadata({
    locale,
    path: "/",
    title: home.seo.title,
    description: home.seo.description,
    siteName: common.seo.siteName,
    keywords: home.seo.keywords,
  });
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [common, home, release, dynamicData] = await Promise.all([
    getCommonMessages(locale),
    getHomeMessages(locale),
    getLatestReleaseInfo(),
    getLandingDynamicData(),
  ]);

  const jsonLd = buildHomeJsonLd({
    locale,
    siteName: common.seo.siteName,
    description: home.seo.description,
    releaseVersion: release.version,
    faqItems: home.faqSection.items,
  });

  return (
    <LandingStateProvider
      locale={locale}
      release={release}
      initialDownloadCount={dynamicData.downloadCount}
      modalMessages={home.releaseModal}
    >
      <JsonLd data={jsonLd} />
      <div className="min-h-screen">
        <ScrollProgressThread locale={locale} />
        <SiteNoticeBanner
          notice={dynamicData.activeNotice}
          locale={locale}
          messages={common.siteNotice}
        />
        <SiteHeader locale={locale} messages={common} activePage="home" />

        <main id="main-content">
          <HeroSection
            locale={locale}
            messages={home.hero}
            tagline={common.tagline}
            release={release}
            initialDownloadCount={dynamicData.downloadCount}
          />
          <TrustStrip items={home.trust} />
          <GoldHairlineDivider />
          <FeaturesBento
            locale={locale}
            section={home.featuresSection}
            topicLinks={common.footer.topicLinks}
          />
          <InteractiveLockscreenShowcase
            locale={locale}
            messages={home.spotlight}
            desktopMockup={home.hero.desktopMockup}
            mockup={home.hero.mockup}
          />
          <AppTourSection locale={locale} messages={home.appTour} />
          <GoldHairlineDivider />
          <NativeReliabilitySection
            locale={locale}
            messages={home.reliability}
          />
          <GoldHairlineDivider />
          <DownloadSection
            locale={locale}
            messages={home.downloadSection}
            release={release}
            initialDownloadCount={dynamicData.downloadCount}
            siteSettings={dynamicData.siteSettings}
          />
          <GoldHairlineDivider />
          <ReleasesTimelineSection
            locale={locale}
            messages={home.timeline}
            releases={dynamicData.releasesTimeline}
            latestFallback={release}
          />
          <FaqSection messages={home.faqSection} />
          <FeedbackSection
            locale={locale}
            messages={home.feedbackSection}
            appVersion={release.version}
          />
        </main>

        <FooterSection
          locale={locale}
          messages={common}
          releaseVersion={release.version}
          downloadCount={dynamicData.downloadCount}
        />

        <StickyMobileCta
          locale={locale}
          messages={home.stickyCta}
          releaseVersion={release.version}
        />

        <SectionScrollRail locale={locale} messages={home.sectionRail} />
      </div>
    </LandingStateProvider>
  );
}
