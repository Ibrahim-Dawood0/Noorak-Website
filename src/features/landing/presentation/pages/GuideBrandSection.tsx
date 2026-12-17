"use client";

import { useState } from "react";
import { AlertCircle, Check, CheckCircle2, Monitor, Smartphone } from "lucide-react";
import { GuideMessages } from "@/lib/i18n";
import {
  ManuscriptCorners,
  OctagonalIconFrame,
  RubElHizbMark,
  SectionSanctuaryHeader,
} from "@/shared/ui/GeometricMotifs";
import { ScrollReveal } from "@/shared/ui/MotionSanctuary";

export function GuideBrandSection({
  messages,
}: {
  messages: GuideMessages["brandsSection"];
}) {
  const [selectedBrandId, setSelectedBrandId] = useState<string>("all");
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(
    {}
  );

  const visibleBrands =
    selectedBrandId === "all"
      ? messages.brands
      : messages.brands.filter((b) => b.id === selectedBrandId);

  const handleSelectBrand = (brandId: string) => {
    setSelectedBrandId(brandId);
    const anchor = document.getElementById("guide-brands");
    if (!anchor) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const yOffset = anchor.getBoundingClientRect().top + window.scrollY - 76;
    if (window.scrollY > yOffset + 40) {
      window.scrollTo({
        top: Math.max(0, yOffset),
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  };

  const toggleStep = (stepKey: string) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepKey]: !prev[stepKey],
    }));
  };

  return (
    <section id="guide-brands" className="scroll-mt-24 py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ScrollReveal>
          <SectionSanctuaryHeader
            eyebrow={messages.eyebrow}
            title={messages.title}
            subtitle={messages.subtitle}
          />
        </ScrollReveal>
      </div>

      {/* Sticky Brand Selector Dock directly beneath collapsed SiteHeader */}
      <div className="sticky top-[60px] z-30 mt-8 border-y border-[#D8B467]/20 bg-[#07100D]/96 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5 sm:px-8">
          <button
            type="button"
            aria-pressed={selectedBrandId === "all"}
            onClick={() => handleSelectBrand("all")}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
              selectedBrandId === "all"
                ? "border-[#D8B467]/60 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F6E2A8]"
                : "border-[var(--sanctuary-border)] bg-[#0D1915] text-[#92A49B] hover:border-[#D8B467]/40 hover:text-[#F2EFE9]"
            }`}
          >
            {selectedBrandId === "all" && (
              <RubElHizbMark className="h-2.5 w-2.5 text-[#E5C67E]" />
            )}
            <span>{messages.allBrandsLabel}</span>
          </button>

          {messages.brands.map((b) => {
            const active = selectedBrandId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectBrand(b.id)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                  active
                    ? "border-[#D8B467]/60 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#F6E2A8]"
                    : "border-[var(--sanctuary-border)] bg-[#0D1915] text-[#92A49B] hover:border-[#D8B467]/40 hover:text-[#F2EFE9]"
                }`}
              >
                {active && (
                  <RubElHizbMark className="h-2.5 w-2.5 text-[#E5C67E]" />
                )}
                <span>{b.brand}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand Setup Cards with Interactive Tap-to-Complete Step Checklists */}
      <div className="mx-auto mt-10 max-w-6xl px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {visibleBrands.map((brand, bIdx) => {
            const doneCount = brand.steps.filter(
              (_, sIdx) => completedSteps[`${brand.id}:${sIdx}`]
            ).length;
            const allDone =
              brand.steps.length > 0 && doneCount === brand.steps.length;

            return (
              <ScrollReveal
                key={brand.id}
                delayMs={Math.min((bIdx % 2) * 80, 160)}
              >
                <article
                  className={`relative flex h-full flex-col justify-between overflow-hidden rounded-xl border p-6 shadow-sm transition-colors sm:p-7 ${
                    allDone
                      ? "border-[#2A8772]/70 bg-[#0B1D17]"
                      : "border-[#D8B467]/30 bg-[#0D1915] hover:border-[#D8B467]/50"
                  }`}
                >
                  {allDone && (
                    <ManuscriptCorners color="rgba(42, 135, 114, 0.55)" />
                  )}

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <OctagonalIconFrame active>
                          {brand.id === "windows" ? (
                            <Monitor className="h-4 w-4" />
                          ) : (
                            <Smartphone className="h-4 w-4" />
                          )}
                        </OctagonalIconFrame>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-latin text-[11px] font-bold text-[#D8B467]/80">
                              0{bIdx + 1}
                            </span>
                            <h3 className="text-base font-bold text-[#F4EFE4] sm:text-lg">
                              {brand.brand}
                            </h3>
                          </div>
                          <span className="font-latin text-xs text-[#D8B467]">
                            {brand.osName}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`font-latin inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-[11px] font-bold tabular-nums ${
                          allDone
                            ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#6EE7B7]"
                            : "border-[#D8B467]/25 bg-[#08120F] text-[#D8B467]"
                        }`}
                      >
                        {allDone && <Check className="h-3 w-3" />}
                        <span>
                          {doneCount}/{brand.steps.length}
                        </span>
                      </span>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-[#92A49B] sm:text-sm">
                      {brand.summary}
                    </p>

                    <ul className="mt-4 space-y-2.5 border-t border-[#D8B467]/15 pt-4">
                      {brand.steps.map((step, idx) => {
                        const key = `${brand.id}:${idx}`;
                        const checked = Boolean(completedSteps[key]);
                        return (
                          <li key={step}>
                            <button
                              type="button"
                              aria-pressed={checked}
                              onClick={() => toggleStep(key)}
                              className={`flex min-h-11 w-full items-start gap-3 rounded-lg border p-3 text-start text-xs leading-relaxed transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467] ${
                                checked
                                  ? "border-[#2A8772]/60 bg-[#0B2019] text-[#B8D7CC]"
                                  : "border-[var(--sanctuary-border)] bg-[#07100D] text-[#D7E0DC] hover:border-[#D8B467]/40"
                              }`}
                            >
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                                  checked
                                    ? "border-[#10B981] bg-[#10B981] text-[#07100D]"
                                    : "border-[#D8B467]/40 bg-[#0D1915] text-transparent"
                                }`}
                              >
                                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                              </span>
                              <div className="flex-1">
                                <span className="inline-flex items-center gap-1 font-bold text-[#E5C67E]">
                                  <RubElHizbMark className="h-2.5 w-2.5" />
                                  {messages.stepPrefix} {idx + 1}:
                                </span>{" "}
                                <span
                                  className={
                                    checked ? "line-through opacity-80" : ""
                                  }
                                >
                                  {step}
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {"note" in brand && typeof brand.note === "string" && brand.note && (
                    <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>{brand.note}</span>
                    </div>
                  )}

                  {allDone && (
                    <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-[#6EE7B7]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>100% ✓</span>
                    </div>
                  )}
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
