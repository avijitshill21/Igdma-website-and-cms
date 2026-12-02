"use client";

import { useRef, useState } from "react";
import { Container } from "@/components/layout/Container";
import { servicesData } from "@/lib/services-data";
import type { ServiceDetail } from "@/types/content";
import { ServiceCategories } from "./ServiceCategories";
import { ServiceDiscoveryBrowser } from "./ServiceDiscoveryBrowser";
import { ServicesHero } from "./ServicesHero";

interface ServicesMarketplaceClientProps {
  services?: ServiceDetail[];
}

/**
 * Interactive orchestrator for the `/services` marketplace page, connecting
 * the Hero search & popular tags directly to the Featured Services browser.
 */
export function ServicesMarketplaceClient({
  services = servicesData,
}: ServicesMarketplaceClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const browseRef = useRef<HTMLElement | null>(null);

  function scrollToBrowse() {
    browseRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSelectPopular(term: string) {
    setSearchQuery(term);
    scrollToBrowse();
  }

  return (
    <>
      <ServicesHero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={scrollToBrowse}
        onSelectPopularSearch={handleSelectPopular}
      />

      <ServiceCategories />

      <section
        id="services-browse"
        ref={browseRef}
        className="scroll-mt-24 bg-[#FAF8F5] py-14 sm:py-20"
      >
        <Container>
          <div className="mb-8 max-w-2xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
              Featured Services
            </p>
            <h2 className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Browse &amp; Filter All Growth Services
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Search by capability or filter by category to explore deliverables,
              process, and scope.
            </p>
          </div>

          <ServiceDiscoveryBrowser
            services={services}
            displayMode="grid"
            externalQuery={searchQuery}
            onExternalQueryChange={setSearchQuery}
            showSearchInput
          />
        </Container>
      </section>
    </>
  );
}
