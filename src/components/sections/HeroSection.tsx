import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SearchBar } from "@/components/layout/SearchBar";
import { HeroSearchAnchor } from "@/components/layout/SearchVisibilityContext";
import { siteConfig } from "@/lib/site-config";
import type { HomepageContent } from "@/types/homepage";

interface HeroSectionProps {
  data: HomepageContent["hero"];
}

/**
 * Primary IGDMA hero section featuring growth-partner positioning, primary &
 * secondary CTAs, the scroll-observed Hero Search bar, and a strategic overview card.
 */
export function HeroSection({ data }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-surface-subtle via-white to-white py-14 sm:py-20 lg:py-24">
      {/* Subtle architectural background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-electric-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-navy-900/5 blur-3xl"
      />

      <Container className="relative">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Positioning, CTAs, and Hero Search */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric-500/25 bg-electric-500/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-electric-600">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-electric-500"
              />
              {data.eyebrow}
            </span>

            <h1 className="mt-5 font-heading text-3xl font-bold tracking-tight text-navy-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              {data.headlinePrefix}{" "}
              <span className="text-electric-500">{data.headlineHighlight}</span>{" "}
              {data.headlineSuffix}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {data.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={data.primaryCtaHref}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric-500 px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-md shadow-electric-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
              >
                <span>{data.primaryCtaLabel}</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                href={data.secondaryCtaHref}
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-heading text-sm font-semibold text-navy-900 transition-colors hover:border-navy-900 hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
              >
                {data.secondaryCtaLabel}
              </Link>
            </div>

            {/* Scroll-Observed Hero Search Box */}
            <HeroSearchAnchor className="mt-9 max-w-2xl">
              <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-sm backdrop-blur-sm sm:p-4">
                <SearchBar variant="hero" />
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-navy-800">
                    Quick explore:
                  </span>
                  {siteConfig.navigation.services.slice(0, 4).map((service) => (
                    <Link
                      key={service.id}
                      href={`/#${service.id}`}
                      className="rounded-full bg-surface-subtle px-2.5 py-1 font-medium text-navy-900 transition-colors hover:bg-electric-500/10 hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
                    >
                      {service.label}
                    </Link>
                  ))}
                </div>
              </div>
            </HeroSearchAnchor>
          </div>

          {/* Right Column: Restrained Corporate Growth Blueprint Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-navy-800 bg-navy-900 p-6 text-white shadow-2xl shadow-navy-900/15 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-electric-500/20 blur-2xl"
              />

              <div className="relative">
                <div className="flex items-center justify-between border-b border-navy-800 pb-4">
                  <div>
                    <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-400">
                      Growth Architecture
                    </p>
                    <p className="mt-1 font-heading text-lg font-semibold text-white">
                      End-to-End Agency Alignment
                    </p>
                  </div>
                  <span className="rounded-lg border border-electric-500/40 bg-electric-500/15 px-2.5 py-1 font-heading text-xs font-semibold text-electric-400">
                    {siteConfig.brand.domain}
                  </span>
                </div>

                {/* 5-Stage Framework Pill Sequence */}
                <div className="mt-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Execution Methodology
                  </p>
                  <ol className="mt-3 grid grid-cols-5 gap-1.5">
                    {data.frameworkHighlights.map((stage, index) => (
                      <li
                        key={stage}
                        className="rounded-xl border border-navy-800 bg-navy-950/80 px-1.5 py-2.5 text-center"
                      >
                        <span className="block text-[10px] font-semibold text-electric-400">
                          0{index + 1}
                        </span>
                        <span className="mt-0.5 block truncate font-heading text-[11px] font-semibold text-white">
                          {stage}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Core Disciplines Summary */}
                <div className="mt-6">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Core Disciplines
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {siteConfig.navigation.services.map((service) => (
                      <Link
                        key={service.id}
                        href={`/#${service.id}`}
                        className="rounded-lg border border-navy-800 bg-navy-800/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-electric-500 hover:bg-electric-500/20 hover:text-white focus-visible:outline-2 focus-visible:outline-electric-400"
                      >
                        {service.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

