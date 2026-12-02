import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface WhyIgdmaSectionProps {
  data: HomepageContent["whyIgdma"];
}

/**
 * Strategic positioning section highlighting how IGDMA thinks and operates,
 * without fabricated statistics, awards, or client claims.
 */
export function WhyIgdmaSection({ data }: WhyIgdmaSectionProps) {
  return (
    <section
      id="why-igdma"
      className="scroll-mt-24 bg-navy-900 py-16 text-white sm:py-20 lg:py-24"
    >
      <Container>
        <RevealOnScroll>
          <SectionHeader
            eyebrow={data.eyebrow}
            title={data.title}
            description={data.description}
            theme="dark"
          />
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {data.pillars.map((pillar, index) => (
            <RevealOnScroll key={pillar.id} delayMs={index * 60}>
              <article className="h-full rounded-2xl border border-navy-800 bg-navy-950/60 p-6 transition-colors duration-200 hover:border-electric-500/60 sm:p-7">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-electric-500/15 font-heading text-xs font-bold text-electric-400">
                  0{index + 1}
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {pillar.description}
                </p>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}

