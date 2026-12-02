import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { ServiceDiscoveryBrowser } from "@/components/services/ServiceDiscoveryBrowser";
import { servicesData } from "@/lib/services-data";

/**
 * Redesigned homepage Services section inspired by modern digital service
 * marketplaces: warm cream surface, live search, horizontally scrollable
 * category pills, and Fiverr-style horizontal swipe/carousel cards.
 */
export function ServicesSection() {
  return (
    <section
      id="services"
      className="scroll-mt-24 overflow-x-hidden border-y border-slate-200/80 bg-[#FAF8F5] py-16 sm:py-20 lg:py-24"
    >
      <Container size="wide">
        <div className="rounded-[2rem] border border-slate-200/70 bg-white/75 p-5 shadow-sm backdrop-blur-xs sm:p-8 lg:p-12">
          <RevealOnScroll>
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-electric-500/20 bg-electric-500/5 px-3 py-1 font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
                  WHAT WE DO
                </span>
                <h2 className="mt-3.5 font-heading text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:leading-[1.15]">
                  Find the Right Digital Marketing Solution for Your Business
                </h2>
                <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  From building your online presence to generating qualified
                  leads, explore the digital marketing solutions that help your
                  business grow.
                </p>
              </div>

              <Link
                href="/services"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-navy-900/15 bg-white px-5 py-3 font-heading text-sm font-semibold text-navy-900 shadow-2xs transition-colors hover:border-electric-500 hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
              >
                <span>View Services Marketplace</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </RevealOnScroll>

          <div className="mt-8">
            <ServiceDiscoveryBrowser
              services={servicesData}
              displayMode="carousel"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
