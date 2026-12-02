import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";

interface AboutSectionProps {
  data: HomepageContent["agencyIntro"];
}

/**
 * Editorial "About IGDMA" section featuring a two-column composition:
 * - Left: Agency positioning, supporting narrative, primary CTA, and secondary link.
 * - Right: Asymmetrical 5-card visual & strategic collage with staggered entrance.
 */
export function AboutSection({ data }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="scroll-mt-24 overflow-x-hidden bg-white py-16 sm:py-24 lg:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Narrative */}
          <div className="lg:col-span-5">
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 rounded-full border border-electric-500/20 bg-electric-500/5 px-3 py-1 font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
                {data.eyebrow}
              </span>

              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.14]">
                {data.title}
              </h2>

              <p className="mt-5 text-base font-medium leading-relaxed text-navy-900 sm:text-lg">
                {data.lead}
              </p>

              <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                {data.body}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6">
                <Link
                  href={data.primaryCtaHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-md shadow-navy-900/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
                >
                  <span>{data.primaryCtaLabel}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>

                <Link
                  href={data.secondaryCtaHref}
                  className="group inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-navy-900 transition-colors hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-500"
                >
                  <span className="underline decoration-electric-500/40 underline-offset-4 group-hover:decoration-electric-500">
                    {data.secondaryCtaLabel}
                  </span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  >
                    &rarr;
                  </span>
                </Link>
              </div>
            </RevealOnScroll>
          </div>

          {/* Right Column: Asymmetrical 5-Card Collage */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:gap-5">
              {/* Card 1: Large Visual — Digital Strategist Workspace */}
              <div className="sm:col-span-7">
                <RevealOnScroll delayMs={60} className="h-full">
                  <div className="group relative flex h-full min-h-[250px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-surface-subtle via-white to-blue-50/60 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-navy-900/10">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-navy-900 px-3 py-1 font-heading text-[11px] font-semibold text-white">
                        Digital Workspace
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        igdma.com
                      </span>
                    </div>

                    {/* Art-directed minimalist laptop & strategist workspace scene */}
                    <div
                      aria-hidden="true"
                      className="relative mx-auto my-5 w-full max-w-[300px] transition-transform duration-500 group-hover:scale-[1.03]"
                    >
                      <svg
                        viewBox="0 0 320 185"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-auto w-full drop-shadow-sm"
                      >
                        {/* Desk & Ambient Card */}
                        <rect
                          x="20"
                          y="148"
                          width="280"
                          height="10"
                          rx="5"
                          fill="#CBD5E1"
                        />
                        {/* Laptop Screen */}
                        <rect
                          x="58"
                          y="24"
                          width="204"
                          height="124"
                          rx="12"
                          fill="#0A192F"
                          stroke="#13294B"
                          strokeWidth="3"
                        />
                        {/* UI Header inside laptop */}
                        <rect
                          x="72"
                          y="38"
                          width="74"
                          height="8"
                          rx="4"
                          fill="#3B82F6"
                        />
                        <circle cx="242" cy="42" r="4" fill="#0066FF" />
                        <circle cx="230" cy="42" r="4" fill="#1E3A5F" />
                        {/* Analytics Curve */}
                        <rect
                          x="72"
                          y="56"
                          width="112"
                          height="76"
                          rx="8"
                          fill="#112545"
                        />
                        <path
                          d="M84 114C98 110 106 95 120 92C134 89 144 77 170 68"
                          stroke="#3B82F6"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <circle cx="170" cy="68" r="4" fill="#FFFFFF" />
                        {/* Strategy Sidebar */}
                        <rect
                          x="194"
                          y="56"
                          width="54"
                          height="22"
                          rx="6"
                          fill="#0066FF"
                          fillOpacity="0.25"
                        />
                        <rect
                          x="202"
                          y="64"
                          width="36"
                          height="6"
                          rx="3"
                          fill="#93C5FD"
                        />
                        <rect
                          x="194"
                          y="84"
                          width="54"
                          height="22"
                          rx="6"
                          fill="#1E3A5F"
                        />
                        <rect
                          x="202"
                          y="92"
                          width="30"
                          height="6"
                          rx="3"
                          fill="#CBD5E1"
                        />
                        <rect
                          x="194"
                          y="112"
                          width="54"
                          height="20"
                          rx="6"
                          fill="#1E3A5F"
                        />
                        {/* Laptop Base */}
                        <path
                          d="M36 148H284L272 158H48L36 148Z"
                          fill="#334155"
                        />
                      </svg>
                    </div>

                    <p className="font-heading text-sm font-semibold text-navy-900">
                      Research-backed execution across every digital channel
                    </p>
                  </div>
                </RevealOnScroll>
              </div>

              {/* Card 2: Light Info Card — Strategy First */}
              <div className="sm:col-span-5">
                <RevealOnScroll delayMs={130} className="h-full">
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-surface-subtle p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-electric-500/40 hover:bg-white hover:shadow-md hover:shadow-navy-900/5">
                    <div>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-electric-500/10 font-heading text-xs font-bold text-electric-600">
                        01
                      </span>
                      <h3 className="mt-4 font-heading text-xl font-bold text-navy-900">
                        {data.strategyCardTitle}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {data.strategyCardBody}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {data.audiences.slice(0, 2).map((audience) => (
                        <span
                          key={audience}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-navy-800"
                        >
                          {audience}
                        </span>
                      ))}
                    </div>
                  </div>
                </RevealOnScroll>
              </div>

              {/* Card 3: Portrait / Creative Craft Visual Card */}
              <div className="sm:col-span-5">
                <RevealOnScroll delayMs={190} className="h-full">
                  <div className="group flex h-full min-h-[210px] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-electric-500/40 hover:shadow-md hover:shadow-navy-900/5">
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Creative Craft
                      </span>
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-3 w-3 rounded-full bg-navy-900" />
                        <span className="h-3 w-3 rounded-full bg-electric-500" />
                        <span className="h-3 w-3 rounded-full bg-slate-200" />
                      </div>
                    </div>

                    <div className="my-4 rounded-2xl border border-slate-100 bg-surface-subtle p-4 transition-transform duration-300 group-hover:scale-[1.02]">
                      <div className="flex items-baseline justify-between">
                        <span className="font-heading text-3xl font-bold text-navy-900">
                          Aa
                        </span>
                        <span className="rounded-md bg-electric-500/10 px-2 py-0.5 text-[11px] font-semibold text-electric-600">
                          Poppins + Inter
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        <div className="h-2 w-4/5 rounded-full bg-navy-900/15" />
                        <div className="h-2 w-3/5 rounded-full bg-electric-500/30" />
                      </div>
                    </div>

                    <p className="text-xs font-medium text-slate-600">
                      Cohesive visual systems and high-clarity web experiences
                    </p>
                  </div>
                </RevealOnScroll>
              </div>

              {/* Card 4: Deep Navy Colored Card — Growth Focused */}
              <div className="sm:col-span-4">
                <RevealOnScroll delayMs={250} className="h-full">
                  <div className="flex h-full flex-col justify-between rounded-3xl bg-navy-900 p-6 text-white shadow-md shadow-navy-900/15 transition-all duration-300 hover:-translate-y-1 hover:bg-navy-800">
                    <div>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-electric-500 font-heading text-xs font-bold text-white">
                        02
                      </span>
                      <h3 className="mt-4 font-heading text-xl font-bold text-white">
                        {data.growthCardTitle}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                        {data.growthCardBody}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-electric-400">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-electric-400"
                      />
                      <span>Local &amp; International Reach</span>
                    </div>
                  </div>
                </RevealOnScroll>
              </div>

              {/* Card 5: Small Supporting Card — Collaboration & Expertise */}
              <div className="sm:col-span-3">
                <RevealOnScroll delayMs={310} className="h-full">
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-electric-500/25 bg-gradient-to-b from-electric-500/10 to-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-electric-500/50">
                    <div>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-electric-600 shadow-2xs">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      </span>
                      <h3 className="mt-3.5 font-heading text-base font-bold text-navy-900">
                        {data.collaborationTitle}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {data.collaborationBody}
                      </p>
                    </div>

                    <span className="mt-4 inline-block font-heading text-[11px] font-semibold uppercase tracking-wider text-electric-600">
                      Aligned Execution
                    </span>
                  </div>
                </RevealOnScroll>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
