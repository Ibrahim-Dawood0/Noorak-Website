import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Smartphone,
} from "lucide-react";
import {
  buildLocalizedPath,
  CommonMessages,
  Locale,
  TopicHubId,
  TopicsMessages,
} from "@/lib/i18n";
import { FaqSection } from "../FaqSection";
import { FooterSection } from "../FooterSection";
import {
  GoldHairlineDivider,
  ManuscriptCorners,
  OctagramPatternOverlay,
  RubElHizbMark,
  SANCTUARY_PRIMARY_CTA,
  SANCTUARY_SECONDARY_BTN,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import { SiteHeader } from "../SiteHeader";

interface TopicHubViewProps {
  locale: Locale;
  topicId: TopicHubId;
  common: CommonMessages;
  topics: TopicsMessages;
  releaseVersion?: string;
  downloadCount?: number;
}

const HUB_IDS: TopicHubId[] = ["prayer", "hadith", "quran"];

export function TopicHubView({
  locale,
  topicId,
  common,
  topics,
  releaseVersion,
  downloadCount,
}: TopicHubViewProps) {
  const hub = topics.hubs[topicId];
  const otherHubs = HUB_IDS.filter((id) => id !== topicId).map(
    (id) => topics.hubs[id]
  );

  const homeHref = buildLocalizedPath(locale, "/");
  const featuresHref = buildLocalizedPath(locale, "/features");
  const downloadHref = buildLocalizedPath(locale, "/#download");
  const guideHref = buildLocalizedPath(locale, "/guide");
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-[#07100D] text-[#F2EFE9]">
      <SiteHeader locale={locale} messages={common} activePage="features" />

      <main id="main-content">
        {/* Topic Hero Banner + Semantic Breadcrumbs */}
        <section className="relative overflow-hidden border-b border-[var(--sanctuary-border)] bg-gradient-to-b from-[#07100D] via-[#0B1713] to-[#07100D] py-14 sm:py-20">
          <div className="text-[#2A8772]">
            <OctagramPatternOverlay />
          </div>
          <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#92A49B]"
            >
              <Link
                href={homeHref}
                className="transition-colors hover:text-[#F5DFA4]"
              >
                {common.nav.home}
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href={featuresHref}
                className="transition-colors hover:text-[#F5DFA4]"
              >
                {topics.breadcrumbFeatures}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#E0B866]">
                {hub.shortLabel}
              </span>
            </nav>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8B467]/35 bg-[#0D1915] px-4 py-1.5 text-xs font-semibold text-[#E0B866]">
              <RubElHizbMark className="h-3.5 w-3.5 text-[#E0B866]" />
              <span>{hub.eyebrow}</span>
            </div>

            <h1 className="font-sacred mt-5 text-3xl leading-tight font-bold text-[#F4EFE4] sm:text-5xl">
              {hub.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#92A49B] sm:text-base">
              {hub.subtitle}
            </p>
            <p className="mt-3 text-xs font-medium text-[#D8B467]/85">
              {topics.lastUpdated}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={downloadHref}
                className={`inline-flex min-h-12 items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_PRIMARY_CTA}`}
              >
                <Download className="h-4 w-4 text-[#F2D184]" />
                <span>{topics.downloadCta}</span>
              </Link>
              <Link
                href={topicId === "prayer" ? guideHref : featuresHref}
                className={`inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${SANCTUARY_SECONDARY_BTN}`}
              >
                <Smartphone className="h-4 w-4 text-[#D8B467]" />
                <span>
                  {topicId === "prayer" ? topics.guideCta : topics.featuresCta}
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Core Deep-Dive Cards */}
        <section className="sanctuary-container sanctuary-section-y">
          <div className="grid gap-6 md:grid-cols-2">
            {hub.highlights.map((card) => (
              <article
                key={card.title}
                className="relative overflow-hidden rounded-[28px] border border-[#D8B467]/25 bg-[#0D1915] p-6 sm:p-8"
              >
                <ManuscriptCorners color="rgba(216, 180, 103, 0.28)" />
                <span className="font-latin inline-flex rounded-xl border border-[#D8B467]/35 bg-[#08120F] px-3 py-1 text-sm font-extrabold text-[#F5DFA4]">
                  {card.metric}
                </span>
                <h2 className="mt-4 text-xl font-bold text-[#F4EFE4]">
                  {card.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9BB0A6]">
                  {card.desc}
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--sanctuary-border)] pt-4">
                  {card.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#C4D4CC] sm:text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2A8772]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <GoldHairlineDivider />

        {/* Semantic Technical & Scholarly Table */}
        <section className="sanctuary-container sanctuary-section-y">
          <SectionSanctuaryHeader
            centered
            eyebrow={topics.specsEyebrow}
            title={topics.specsTitle}
          />

          <div className="mt-10 overflow-x-auto rounded-3xl border border-[#D8B467]/30 bg-[#0D1915]">
            <table className="w-full min-w-[600px] border-collapse text-start">
              <thead>
                <tr className="border-b border-[#D8B467]/20 bg-[#0A1410] text-xs font-bold text-[#E0B866]">
                  <th scope="col" className="px-6 py-4 text-start">
                    {hub.table.colFeature}
                  </th>
                  <th scope="col" className="px-6 py-4 text-start text-[#D7E2DC]">
                    {hub.table.colSpec}
                  </th>
                  <th scope="col" className="px-6 py-4 text-start text-[#6EE7B7]">
                    {hub.table.colOffline}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sanctuary-border)]">
                {hub.table.rows.map((row) => (
                  <tr key={row.feature} className="align-top text-sm">
                    <th
                      scope="row"
                      className="px-6 py-4.5 text-start font-bold text-[#F4EFE4]"
                    >
                      {row.feature}
                    </th>
                    <td className="px-6 py-4.5 text-xs leading-relaxed text-[#B2C2BA] sm:text-sm">
                      {row.spec}
                    </td>
                    <td className="px-6 py-4.5 text-xs font-semibold text-[#D6F5E8]">
                      {row.offline}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Focused Topic FAQ Section */}
        <FaqSection messages={hub.faqSection} />

        {/* Cross-Linking Sibling Topic Hubs */}
        <section className="sanctuary-container sanctuary-section-y">
          <SectionSanctuaryHeader
            centered
            eyebrow={topics.relatedEyebrow}
            title={topics.relatedTitle}
          />

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {otherHubs.map((other) => (
              <Link
                key={other.slug}
                href={buildLocalizedPath(locale, other.slug)}
                className="group flex flex-col justify-between rounded-3xl border border-[#D8B467]/25 bg-[#0D1915] p-6 transition-all hover:border-[#D8B467]/60 hover:bg-[#10201A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
              >
                <div>
                  <span className="text-[11px] font-bold text-[#E0B866]">
                    {other.eyebrow}
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-[#F4EFE4] group-hover:text-[#F6E2A8]">
                    {other.shortLabel}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#9BB0A6] sm:text-sm">
                    {other.shortDesc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#D8B467]">
                  <span>{topics.featuresCta}</span>
                  <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <FooterSection
        locale={locale}
        messages={common}
        releaseVersion={releaseVersion}
        downloadCount={downloadCount}
      />
    </div>
  );
}
