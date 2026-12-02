"use client";

import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { servicesData } from "@/lib/services-data";
import { ServiceSearch } from "./ServiceSearch";

interface ServicesHeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onSelectPopularSearch: (term: string) => void;
}

const POPULAR_SEARCHES = [
  { label: "SEO", query: "seo" },
  { label: "Social Media Marketing", query: "social" },
  { label: "Google Ads", query: "google ads" },
  { label: "Website Development", query: "website" },
  { label: "Branding", query: "branding" },
  { label: "Email Marketing", query: "email" },
];

/**
 * Fiverr/Upwork-inspired Services marketplace hero section.
 */
export function ServicesHero({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectPopularSearch,
}: ServicesHeroProps) {
  const previewServices = servicesData.slice(0, 4);

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-[#FAF8F5] py-14 sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-80 w-80 rounded-full bg-electric-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-navy-900/5 blur-3xl"
      />

      <Container className="relative">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Marketplace Search & Popular Tags */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric-500/20 bg-white px-3.5 py-1 font-heading text-xs font-semibold uppercase tracking-widest text-electric-600 shadow-2xs">
              IGDMA Services Marketplace
            </span>

            <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-navy-900 sm:text-5xl lg:leading-[1.12]">
              Everything Your Business Needs to{" "}
              <span className="text-electric-500">Grow Online.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore digital marketing solutions designed to help your business
              build visibility, attract the right audience, and turn opportunities
              into growth.
            </p>

            {/* Prominent Search Bar */}
            <div className="mt-7 max-w-2xl">
              <ServiceSearch
                value={searchQuery}
                onChange={onSearchChange}
                onSubmit={onSearchSubmit}
                showButton
                buttonLabel="Search"
                placeholder="What service are you looking for?"
              />
            </div>

            {/* Popular Searches */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-navy-800">
                Popular:
              </span>
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSelectPopularSearch(item.query)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-navy-900 shadow-2xs transition-colors hover:border-electric-500 hover:bg-electric-500/5 hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Curated Marketplace Preview Cards */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {previewServices.map((service, index) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className={`group rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-electric-500 ${
                    index === 0
                      ? "border-navy-800 bg-navy-900 text-white"
                      : "border-slate-200 bg-white text-navy-900 hover:border-electric-500/40"
                  }`}
                >
                  <span
                    className={`inline-block font-heading text-[11px] font-bold ${
                      index === 0 ? "text-electric-400" : "text-electric-600"
                    }`}
                  >
                    {service.number} &bull; {service.category}
                  </span>
                  <h2
                    className={`mt-2 font-heading text-sm font-bold leading-snug sm:text-base ${
                      index === 0
                        ? "text-white"
                        : "text-navy-900 group-hover:text-electric-600"
                    }`}
                  >
                    {service.shortTitle}
                  </h2>
                  <p
                    className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
                      index === 0 ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {service.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
