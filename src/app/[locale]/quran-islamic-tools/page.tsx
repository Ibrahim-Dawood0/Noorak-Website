import type { Metadata } from "next";
import {
  generateTopicHubMetadata,
  renderTopicHubPage,
} from "@/features/landing/presentation/pages/topic-hub-page";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return generateTopicHubMetadata(locale, "quran");
}

export default async function QuranIslamicToolsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return renderTopicHubPage(locale, "quran");
}
