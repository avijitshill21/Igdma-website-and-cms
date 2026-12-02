"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CaseStudyItem } from "@/types/content";

interface PortfolioGridProps {
  items: CaseStudyItem[];
}

export function PortfolioGrid({ items }: PortfolioGridProps) {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.category)))],
    [items]
  );
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredItems = useMemo(
    () =>
      selectedCategory === "All"
        ? items
        : items.filter((item) => item.category === selectedCategory),
    [items, selectedCategory]
  );

  return (
    <div>
      {/* Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter portfolio by category"
        className="flex flex-wrap gap-2"
      >
        {categories.map((category) => {
          const isActive = category === selectedCategory;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-xl px-4 py-2 font-heading text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-electric-500 sm:text-sm ${
                isActive
                  ? "bg-navy-900 text-white"
                  : "border border-slate-200 bg-surface-subtle text-navy-900 hover:border-electric-500/50 hover:bg-white"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {filteredItems.map((item) => (
          <Link
            key={item.slug}
            href={`/portfolio/${item.slug}`}
            className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-dashed border-slate-300 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-electric-500/60 hover:shadow-lg hover:shadow-navy-900/5 focus-visible:outline-2 focus-visible:outline-electric-500"
          >
            <div className="flex h-44 flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-6 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-electric-400/40 bg-electric-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-electric-400">
                  {item.slotLabel}
                </span>
                <span className="text-[11px] font-medium text-slate-300">
                  Template Preview
                </span>
              </div>
              <p className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-300">
                {item.category}
              </p>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="font-heading text-lg font-bold leading-snug text-navy-900 group-hover:text-electric-600">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 border-t border-slate-100 pt-3 font-heading text-xs font-semibold text-electric-600">
                <span>View case study blueprint</span>
                <span aria-hidden="true">&rarr;</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
