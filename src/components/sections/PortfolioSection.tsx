import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface PortfolioSectionProps {
  data: HomepageContent["portfolio"];
}

/**
 * Featured portfolio showcase using clearly labeled sample placeholder slots.
 * Never displays fabricated client names, logos, or performance claims.
 */
export function PortfolioSection({ data }: PortfolioSectionProps) {
  return (
    <section
      id="portfolio"
      className="scroll-mt-24 border-t border-slate-200/80 bg-surface-subtle py-16 sm:py-20 lg:py-24"
    >
      <Container>
        <RevealOnScroll>
          <SectionHeader
            eyebrow={data.eyebrow}
            title={data.title}
            description={data.description}
          />

          <div
            role="note"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-electric-500/25 bg-white px-4 py-3.5 text-sm text-navy-900 shadow-2xs"
          >
            <span
              aria-hidden="true"
              className="mt-1 h-2 w-2 shrink-0 rounded-full bg-electric-500"
            />
            <p>{data.disclaimer}</p>
          </div>
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {data.items.map((item, index) => (
            <RevealOnScroll key={item.id} delayMs={index * 60}>
              <article className="flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white transition-all duration-200 hover:border-electric-500/50 hover:shadow-md hover:shadow-navy-900/5">
                {/* Visual Placeholder Frame */}
                <div className="relative flex h-44 flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-5 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-electric-400/40 bg-electric-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-electric-400">
                      {item.slotLabel}
                    </span>
                    <span className="text-[11px] font-medium text-slate-300">
                      CMS Visual Slot
                    </span>
                  </div>
                  <p className="font-heading text-xs font-medium uppercase tracking-wider text-slate-300">
                    {item.category}
                  </p>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-heading text-lg font-semibold leading-snug text-navy-900">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                  </div>

                  <p className="mt-5 border-t border-slate-100 pt-3 text-xs font-medium italic text-slate-500">
                    Awaiting real case study content via CMS
                  </p>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}

