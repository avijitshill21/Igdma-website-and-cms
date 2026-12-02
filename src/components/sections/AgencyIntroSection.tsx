import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface AgencyIntroSectionProps {
  data: HomepageContent["agencyIntro"];
}

/**
 * Concise introduction to IGDMA using strictly verified brand and audience scope.
 */
export function AgencyIntroSection({ data }: AgencyIntroSectionProps) {
  return (
    <section id="about" className="scroll-mt-24 bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <RevealOnScroll>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-6">
              <SectionHeader eyebrow={data.eyebrow} title={data.title} />
              <p className="mt-5 text-base font-medium leading-relaxed text-navy-900 sm:text-lg">
                {data.lead}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                {data.body}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-6">
                <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-navy-900">
                  Who We Partner With
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {data.audiences.map((audience) => (
                    <li
                      key={audience}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-electric-500"
                      />
                      <span>{audience}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-navy-800 bg-navy-900 p-6 text-white">
                <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-electric-400">
                  Agency Standard
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {data.traits.map((trait) => (
                    <li
                      key={trait}
                      className="flex items-start gap-2.5 text-sm text-slate-200"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-electric-400"
                      />
                      <span>{trait}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  );
}

