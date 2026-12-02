import Link from "next/link";
import { Container } from "@/components/layout/Container";

/**
 * Closing CTA section on the `/services` marketplace landing page.
 */
export function ServicesCTA() {
  return (
    <section className="bg-[#FAF8F5] py-14 sm:py-20">
      <Container>
        <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to Grow Your Business Online?
          </h2>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Let&apos;s discuss your goals and find the right digital marketing
            solution for your business.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric-500 px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-lg shadow-electric-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-electric-400 sm:w-auto"
            >
              <span>Discuss Your Project</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="#services-browse"
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-electric-400 sm:w-auto"
            >
              Explore Our Services
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
