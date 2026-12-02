import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";

interface ContactCtaSectionProps {
  data: HomepageContent["contactCta"];
}

/**
 * High-contrast closing CTA section inviting visitors to begin a growth plan.
 */
export function ContactCtaSection({ data }: ContactCtaSectionProps) {
  return (
    <section
      id="contact"
      className="scroll-mt-24 border-t border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <Container>
        <RevealOnScroll>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-6 py-12 text-center text-white shadow-xl shadow-navy-900/15 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-electric-500/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-electric-400/15 blur-3xl"
            />

            <div className="relative mx-auto max-w-2xl">
              <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-400">
                {data.eyebrow}
              </p>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-4xl">
                {data.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {data.description}
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href={data.primaryHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric-500 px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-lg shadow-electric-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 sm:w-auto"
                >
                  <span>{data.primaryLabel}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
                <Link
                  href={data.secondaryHref}
                  className="inline-flex w-full items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-400 sm:w-auto"
                >
                  {data.secondaryLabel}
                </Link>
              </div>

              <p className="mt-6 text-xs text-slate-400">{data.cmsNote}</p>
            </div>
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  );
}

