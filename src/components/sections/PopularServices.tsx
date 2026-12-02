"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Container } from "@/components/layout/Container";

type PopularIconId =
  | "seo"
  | "social"
  | "video"
  | "web"
  | "ecommerce"
  | "sem"
  | "email"
  | "content"
  | "branding"
  | "strategy";

interface PopularServiceItem {
  id: string;
  title: string;
  icon: PopularIconId;
  href: string;
}

/**
 * Horizontal discovery list mapped strictly to existing IGDMA service routes.
 */
const POPULAR_SERVICES: PopularServiceItem[] = [
  {
    id: "seo",
    title: "SEO",
    icon: "seo",
    href: "/services/seo",
  },
  {
    id: "social-media-marketing",
    title: "Social Media Marketing",
    icon: "social",
    href: "/services/social-media-marketing",
  },
  {
    id: "video-marketing",
    title: "Video Marketing",
    icon: "video",
    href: "/services/social-media-marketing",
  },
  {
    id: "website-design-development",
    title: "Website Design & Development",
    icon: "web",
    href: "/services/website-design-development",
  },
  {
    id: "ecommerce-marketing",
    title: "E-Commerce Marketing",
    icon: "ecommerce",
    href: "/services/paid-advertising",
  },
  {
    id: "sem",
    title: "Search Engine Marketing (SEM)",
    icon: "sem",
    href: "/services/paid-advertising",
  },
  {
    id: "email-marketing",
    title: "Email Marketing",
    icon: "email",
    href: "/services/email-marketing",
  },
  {
    id: "content-marketing",
    title: "Content Marketing",
    icon: "content",
    href: "/services/content-marketing",
  },
  {
    id: "branding",
    title: "Branding & Creative Design",
    icon: "branding",
    href: "/services/branding",
  },
  {
    id: "marketing-strategy",
    title: "Marketing Strategy",
    icon: "strategy",
    href: "/services/marketing-strategy",
  },
];

function ServiceLineIcon({ icon }: { icon: PopularIconId }) {
  const commonProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
    "aria-hidden": true,
  };

  switch (icon) {
    case "seo":
      return (
        <svg {...commonProps}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "social":
      return (
        <svg {...commonProps}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        </svg>
      );
    case "video":
      return (
        <svg {...commonProps}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="m10 9 5 3-5 3V9Z" />
        </svg>
      );
    case "web":
      return (
        <svg {...commonProps}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case "ecommerce":
      return (
        <svg {...commonProps}>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "sem":
      return (
        <svg {...commonProps}>
          <path d="M3 3v18h18" />
          <path d="m7 15 4-4 4 3 5-6" />
        </svg>
      );
    case "email":
      return (
        <svg {...commonProps}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
    case "content":
      return (
        <svg {...commonProps}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "branding":
      return (
        <svg {...commonProps}>
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="m2 2 7.586 7.586" />
        </svg>
      );
    case "strategy":
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      );
  }
}

/**
 * Minimal horizontal "Most Popular in Digital Marketing" service bar
 * placed directly underneath the homepage Hero section.
 */
export function PopularServices() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateArrowStates = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const frame = window.requestAnimationFrame(updateArrowStates);
    window.addEventListener("resize", updateArrowStates);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateArrowStates);
    };
  }, [updateArrowStates]);

  function scrollTrack(direction: "prev" | "next") {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.65));
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <section
      aria-labelledby="popular-services-heading"
      className="overflow-x-hidden border-b border-slate-200/70 bg-white py-8 sm:py-10"
    >
      <Container>
        {/* Heading + Circular Arrow Controls */}
        <div className="flex items-center justify-between gap-4">
          <h2
            id="popular-services-heading"
            className="font-heading text-[19px] font-bold tracking-tight text-navy-900 sm:text-[24px]"
          >
            Most Popular in Digital Marketing
          </h2>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack("prev")}
              disabled={!canScrollPrev}
              aria-label="Scroll popular services left"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M12.5 15 7.5 10l5-5" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => scrollTrack("next")}
              disabled={!canScrollNext}
              aria-label="Scroll popular services right"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-navy-900 shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="m7.5 15 5-5-5-5" />
              </svg>
            </button>
          </div>
        </div>

        {/* Single-Row Horizontal Flexbox Strip */}
        <div
          ref={trackRef}
          onScroll={updateArrowStates}
          role="region"
          aria-label="Popular digital marketing services"
          className="-mx-4 mt-5 flex flex-nowrap items-center gap-3.5 overflow-x-auto scroll-pl-4 px-4 py-1.5 snap-x snap-mandatory no-scrollbar sm:-mx-6 sm:scroll-pl-6 sm:px-6 lg:mx-0 lg:scroll-pl-0 lg:px-0"
        >
          {POPULAR_SERVICES.map((service) => (
            <Link
              key={service.id}
              href={service.href}
              className="group inline-flex min-h-[74px] shrink-0 snap-start items-center gap-3.5 rounded-[15px] border border-slate-200/90 bg-white px-3.5 py-3 shadow-[0_2px_10px_rgba(10,25,47,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_6px_18px_rgba(10,25,47,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F9] text-navy-900 transition-colors duration-200 group-hover:bg-electric-500/10 group-hover:text-electric-600">
                <ServiceLineIcon icon={service.icon} />
              </span>

              <span className="whitespace-nowrap font-heading text-[14px] font-semibold text-navy-900 sm:text-[15px]">
                {service.title}
              </span>

              <span
                aria-hidden="true"
                className="ml-1 inline-flex items-center text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-electric-500"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M4 10h12M11 5l5 5-5 5" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
