import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface HowWeWorkSectionProps {
  data: HomepageContent["howWeWork"];
}

/**
 * Five-stage IGDMA methodology: Discover, Attract, Engage, Convert, Grow.
 */
export function HowWeWorkSection({ data }: HowWeWorkSectionProps) {
  return (
    <section id="approach" className="scroll-mt-24 bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <RevealOnScroll>
          <SectionHeader
            eyebrow={data.eyebrow}
            title={data.title}
            description={data.description}
            align="center"
          />
        </RevealOnScroll>

        <ol className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {data.steps.map((step, index) => (
            <RevealOnScroll key={step.stepNumber} delayMs={index * 65}>
              <li className="group relative flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-surface-subtle p-6 transition-all duration-300 hover:-translate-y-1 hover:border-electric-500/50 hover:bg-white hover:shadow-lg hover:shadow-navy-900/5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 font-heading text-sm font-bold text-white transition-colors group-hover:bg-electric-500">
                      {step.stepNumber}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-electric-600">
                      {step.focus}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-xl font-bold text-navy-900">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {step.summary}
                  </p>
                </div>

                <div
                  aria-hidden="true"
                  className="mt-6 h-1 w-12 rounded-full bg-electric-500/30 transition-all duration-300 group-hover:w-full group-hover:bg-electric-500"
                />
              </li>
            </RevealOnScroll>
          ))}
        </ol>
      </Container>
    </section>
  );
}

