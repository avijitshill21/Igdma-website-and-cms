"use client";

import { useMemo, useState } from "react";
import { SERVICE_FILTER_CATEGORIES } from "@/lib/services-data";
import type { ServiceDetail } from "@/types/content";
import { ServiceCarousel } from "./ServiceCarousel";
import { ServiceGrid } from "./ServiceGrid";
import { ServiceSearch } from "./ServiceSearch";

interface ServiceDiscoveryBrowserProps {
  services: ServiceDetail[];
  displayMode?: "carousel" | "grid";
  externalQuery?: string;
  onExternalQueryChange?: (value: string) => void;
  showSearchInput?: boolean;
}

/**
 * Interactive marketplace browser combining live search, horizontally
 * scrollable category pills, empty-state handling, and carousel/grid views.
 */
export function ServiceDiscoveryBrowser({
  services,
  displayMode = "carousel",
  externalQuery,
  onExternalQueryChange,
  showSearchInput = true,
}: ServiceDiscoveryBrowserProps) {
  const [internalQuery, setInternalQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Services");

  const query = externalQuery !== undefined ? externalQuery : internalQuery;
  const setQuery = onExternalQueryChange ?? setInternalQuery;

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();

    return services.filter((service) => {
      const matchesCategory =
        selectedCategory === "All Services" ||
        service.filterCategory === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        service.title.toLowerCase().includes(q) ||
        service.shortTitle.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q) ||
        service.summary.toLowerCase().includes(q) ||
        service.keywords.some((kw) => kw.includes(q))
      );
    });
  }, [services, selectedCategory, query]);

  return (
    <div className="space-y-6">
      {/* Search Input */}
      {showSearchInput ? (
        <div className="max-w-xl">
          <ServiceSearch
            value={query}
            onChange={setQuery}
            placeholder="What service are you looking for?"
          />
        </div>
      ) : null}

      {/* Horizontally Scrollable Category Pills */}
      <div
        role="tablist"
        aria-label="Filter services by category"
        className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {SERVICE_FILTER_CATEGORIES.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full px-4 py-2 font-heading text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500 sm:text-sm ${
                isActive
                  ? "bg-navy-900 text-white shadow-sm"
                  : "border border-slate-200/90 bg-white text-navy-900 hover:border-electric-500/40 hover:bg-surface-subtle"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Results or Honest Empty State */}
      {filteredServices.length > 0 ? (
        displayMode === "carousel" ? (
          <ServiceCarousel services={filteredServices} />
        ) : (
          <ServiceGrid services={filteredServices} />
        )
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-heading text-base font-semibold text-navy-900">
            No matching services found
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            Try clearing your search or switching back to All Services.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("All Services");
            }}
            className="mt-4 rounded-xl bg-electric-500 px-4 py-2 font-heading text-xs font-semibold text-white transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
