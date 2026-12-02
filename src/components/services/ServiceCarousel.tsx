"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ServiceDetail } from "@/types/content";
import { ServiceCard } from "./ServiceCard";

interface ServiceCarouselProps {
  services: ServiceDetail[];
}

/**
 * Horizontal marketplace service carousel:
 * - Mobile (< md): Native touch swipe with scroll-snap showing ~1.25 cards
 *   at a time so the next card remains partially visible.
 * - Desktop (md+): Horizontal discovery track with smooth Prev/Next buttons.
 */
export function ServiceCarousel({ services }: ServiceCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    const frame = window.requestAnimationFrame(updateScrollState);
    window.addEventListener("resize", updateScrollState);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [services, updateScrollState]);

  function scrollByDirection(direction: "prev" | "next") {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  }

  return (
    <div className="relative">
      {/* Desktop Carousel Controls */}
      {services.length > 1 ? (
        <div className="mb-4 hidden items-center justify-between md:flex">
          <p className="text-xs font-medium text-slate-500">
            Showing {services.length}{" "}
            {services.length === 1 ? "service" : "services"}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByDirection("prev")}
              disabled={!canScrollPrev}
              aria-label="Scroll services left"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-2xs transition-colors hover:border-electric-500 hover:text-electric-600 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-electric-500"
            >
              <span aria-hidden="true">&larr;</span>
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection("next")}
              disabled={!canScrollNext}
              aria-label="Scroll services right"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-2xs transition-colors hover:border-electric-500 hover:text-electric-600 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-electric-500"
            >
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Horizontal Scroll-Snap Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        role="region"
        aria-label="IGDMA service cards carousel"
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-4 px-4 pb-3 no-scrollbar sm:-mx-6 sm:scroll-pl-6 sm:px-6 md:mx-0 md:gap-5 md:scroll-pl-0 md:px-0"
      >
        {services.map((service) => (
          <div
            key={service.slug}
            className="w-[78vw] max-w-[310px] shrink-0 snap-start md:w-[calc(50%-10px)] md:max-w-none lg:w-[calc(33.333%-14px)] xl:w-[calc(29%-14px)]"
          >
            <ServiceCard service={service} className="min-h-[395px]" />
          </div>
        ))}
      </div>
    </div>
  );
}
