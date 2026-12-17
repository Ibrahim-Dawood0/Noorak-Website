import { HomeMessages } from "@/lib/i18n";
import { RubElHizbMark } from "@/shared/ui/GeometricMotifs";
import { CountUpMetric, ScrollReveal } from "@/shared/ui/MotionSanctuary";

export function TrustStrip({ items }: { items: HomeMessages["trust"] }) {
  return (
    <section className="border-b border-[#D8B467]/15 bg-[#0B1713]/95">
      <div className="sanctuary-container grid grid-cols-2 divide-y divide-[#D8B467]/12 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:rtl:divide-x-reverse">
        {items.map((item, idx) => (
          <ScrollReveal
            key={item.label}
            delayMs={idx * 70}
            className="px-3 py-5 text-center sm:px-5 sm:py-6 sm:text-start lg:px-6 lg:py-7"
          >
            <div className="inline-flex items-center gap-2">
              <RubElHizbMark className="h-3.5 w-3.5 shrink-0 text-[#D8B467]/80" />
              <CountUpMetric
                value={item.metric}
                className="font-sacred block text-2xl font-bold text-[#E0B866] tabular-nums sm:text-3xl xl:text-4xl"
              />
            </div>
            <p className="mt-1 text-xs font-bold text-[#F2EFE9] sm:text-sm">
              {item.label}
            </p>
            <p className="mt-0.5 text-[11px] text-[#92A49B] sm:text-xs">
              {item.detail}
            </p>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
