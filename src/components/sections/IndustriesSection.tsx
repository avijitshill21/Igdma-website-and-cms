import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface IndustriesSectionProps {
  data: HomepageContent["industries"];
}

/**
 * Industry categories served by IGDMA across local and international markets.
 */
export function IndustriesSection({ data }: IndustriesSectionProps) {
  return (
    <section
      id="industries"
      className="scroll-mt-24 border-t border-slate-200/80 bg-white py-16 sm:py-20 lg:py-24"
    >
      <Container>
        <RevealOnScroll>
          <SectionHeader
            eyebrow={data.eyebrow}
            title={data.title}
            description={data.description}
          />
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((industry, index) => (
            <RevealOnScroll key={industry.id} delayMs={index * 40}>
              <article className="h-full rounded-2xl border border-slate-200 bg-surface-subtle p-5 transition-all duration-200 hover:border-electric-500/40 hover:bg-white hover:shadow-md hover:shadow-navy-900/5">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-sm bg-electric-500"
                  />
                  <h3 className="font-heading text-base font-semibold text-navy-900">
                    {industry.name}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {industry.description}
                </p>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}

