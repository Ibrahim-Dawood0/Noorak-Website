"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CheckCircle2, Cpu, ShieldCheck } from "lucide-react";
import { buildLocalizedPath, HomeMessages, Locale } from "@/lib/i18n";
import {
  ManuscriptCorners,
  OctagonalIconFrame,
  RubElHizbMark,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import { ScrollReveal } from "@/shared/ui/MotionSanctuary";

export function NativeReliabilitySection({
  locale,
  messages: rel,
}: {
  locale: Locale;
  messages: HomeMessages["reliability"];
}) {
  const [selectedOem, setSelectedOem] = useState<string>(rel.oems[0].id);
  const currentOem = rel.oems.find((o) => o.id === selectedOem) ?? rel.oems[0];

  return (
    <section
      id="reliability"
      className="scroll-mt-28 mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
    >
      <ScrollReveal>
        <SectionSanctuaryHeader
          eyebrow={rel.eyebrow}
          title={rel.title}
          subtitle={rel.subtitle}
        />
      </ScrollReveal>

      {/* Connected 3-Stage Architectural Signal Pipeline */}
      <div className="relative mt-10">
        <ScrollReveal
          variant="line"
          className="pointer-events-none absolute top-11 right-16 left-16 hidden md:block"
        >
          <div className="h-px w-full bg-gradient-to-r from-[#D8B467]/15 via-[#D8B467]/45 to-[#D8B467]/15" />
        </ScrollReveal>

        <div className="grid gap-5 md:grid-cols-3">
          {rel.steps.map((s, idx) => (
            <ScrollReveal key={s.step} delayMs={idx * 80}>
              <div className="group relative h-full rounded-xl border border-[var(--sanctuary-border)] bg-[#0D1915] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D8B467]/50">
                <div className="flex items-center justify-between">
                  <OctagonalIconFrame active>
                    <span className="font-sacred text-sm font-bold text-[#F5DFA4]">
                      {s.step}
                    </span>
                  </OctagonalIconFrame>
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#2A8772]/35 bg-[#081511] px-2.5 py-1 text-[10px] font-bold text-[#6EE7B7]">
                    <Cpu className="h-3.5 w-3.5 text-[#2A8772]" />
                    <span className="font-latin">{s.step}</span>
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#F2EFE9]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#92A49B]">
                  {s.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Technical OEM Setup Drawer */}
      <ScrollReveal delayMs={60}>
        <div className="mt-8 rounded-2xl border border-[#D8B467]/25 bg-[#0A1511] p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[#D8B467]/15 pb-5 md:flex-row md:items-center md:justify-between">
            <h3 className="font-sacred text-lg font-bold text-[#F2EFE9] sm:text-xl">
              {rel.oemTitle}
            </h3>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#D8B467]/20 bg-[#07100D] p-1">
              {rel.oems.map((oem) => (
                <button
                  key={oem.id}
                  type="button"
                  onClick={() => setSelectedOem(oem.id)}
                  className={`min-h-10 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                    oem.id === currentOem.id
                      ? "border-[#D8B467]/50 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F6E2A8]"
                      : "border-transparent text-[#92A49B] hover:text-[#E5C67E]"
                  }`}
                >
                  {oem.name}
                </button>
              ))}
            </div>
          </div>

          <ol className="mt-5 divide-y divide-[#D8B467]/12">
            {currentOem.steps.map((stepText, idx) => (
              <li
                key={stepText}
                className="flex items-start gap-3 py-3.5 text-xs leading-relaxed text-[#B2C2BA] first:pt-1 last:pb-1 sm:text-sm"
              >
                <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-sm border border-[#D8B467]/30 bg-[#0D1915] px-2 py-0.5 font-latin text-[11px] font-bold text-[#E0B866]">
                  <RubElHizbMark className="h-2.5 w-2.5" />
                  0{idx + 1}
                </span>
                <span className="flex-1">{stepText}</span>
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2A8772]" />
              </li>
            ))}
          </ol>

          <div className="mt-5 flex justify-end border-t border-[#D8B467]/15 pt-4">
            <Link
              href={buildLocalizedPath(locale, "/guide")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D8B467]/35 bg-[#07100D] px-4 py-2 text-xs font-bold text-[#E5C67E] transition-colors hover:border-[#D8B467]/60 hover:bg-[#132922] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
            >
              <span>{rel.fullGuideBtn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </ScrollReveal>

      {/* Architectural Permissions & Privacy Seal */}
      <ScrollReveal delayMs={100}>
        <div className="relative mt-8 overflow-hidden rounded-2xl border border-[#D8B467]/35 bg-[#091511] p-6 sm:p-8">
          <ManuscriptCorners color="rgba(216, 180, 103, 0.4)" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#E0B866]" />
              <h3 className="font-sacred text-lg font-bold text-[#F2EFE9] sm:text-xl">
                {rel.privacyTitle}
              </h3>
            </div>
            <Link
              href={buildLocalizedPath(locale, "/privacy")}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#D8B467]/35 bg-[#07100D] px-3.5 py-1.5 text-xs font-bold text-[#E5C67E] transition-colors hover:border-[#D8B467]/60 hover:bg-[#132922] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]"
            >
              <span>{rel.fullPrivacyBtn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-5 grid divide-y divide-[#D8B467]/15 border border-[#D8B467]/15 bg-[#07100D]/85 md:grid-cols-3 md:divide-x md:divide-y-0 md:rtl:divide-x-reverse">
            {rel.privacyItems.map((item) => (
              <div key={item.perm} className="p-4 sm:p-5">
                <p className="text-sm font-bold text-[#E0B866]">{item.perm}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#92A49B]">
                  {item.why}
                </p>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
