import Link from "next/link";
import { ServiceVisual } from "@/components/sections/ServiceVisuals";
import type { ServiceCardTheme, ServiceDetail } from "@/types/content";
import { ViewportAnimationBox } from "./ViewportAnimationBox";

interface ServiceCardProps {
  service: ServiceDetail;
  className?: string;
}

const THEME_VISUAL_SURFACE: Record<ServiceCardTheme, string> = {
  navy: "bg-gradient-to-br from-[#0A192F] via-[#13294B] to-[#050D1C]",
  lavender: "bg-gradient-to-br from-[#F7F1FB] via-[#FBF7FD] to-[#EEF2FF]",
  sky: "bg-gradient-to-br from-[#EFF6FF] via-[#F5F9FF] to-[#E0EDFF]",
  neutral: "bg-gradient-to-br from-[#F4F5F7] via-[#FAF9F7] to-[#EAECEF]",
  amber: "bg-gradient-to-br from-[#FEF9EC] via-[#FFFDF7] to-[#FDF2D6]",
  violet: "bg-gradient-to-br from-[#F3F0FF] via-[#F8F6FF] to-[#E9E4FF]",
  sage: "bg-gradient-to-br from-[#ECFDF5] via-[#F4FDF9] to-[#DCFCE7]",
  ice: "bg-gradient-to-br from-[#F0F9FF] via-[#F7FCFF] to-[#E0F2FE]",
};

/**
 * Fiverr/Upwork-inspired marketplace service card:
 * Large rounded visual area with pastel/navy backdrop, category badge,
 * title, short description, and functional link to `/services/[slug]`.
 */
export function ServiceCard({ service, className = "" }: ServiceCardProps) {
  const isDarkVisual = service.cardTheme === "navy";

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-electric-500/40 hover:shadow-xl hover:shadow-navy-900/10 ${className}`.trim()}
    >
      {/* Large Visual Showcase Area */}
      <Link
        href={`/services/${service.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block overflow-hidden p-4 sm:p-5 ${THEME_VISUAL_SURFACE[service.cardTheme]}`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-heading text-[11px] font-semibold ${
              isDarkVisual
                ? "bg-white/15 text-white"
                : "bg-white/90 text-navy-900 shadow-2xs"
            }`}
          >
            {service.category}
          </span>
          <span
            className={`font-heading text-xs font-bold ${
              isDarkVisual ? "text-electric-400" : "text-navy-800/70"
            }`}
          >
            {service.number}
          </span>
        </div>

        <ViewportAnimationBox className="transition-transform duration-300 group-hover:scale-[1.02]">
          <ServiceVisual id={service.slug} isDark={isDarkVisual} />
        </ViewportAnimationBox>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="font-heading text-lg font-bold tracking-tight text-navy-900 transition-colors group-hover:text-electric-600 sm:text-xl">
            <Link
              href={`/services/${service.slug}`}
              className="focus-visible:outline-2 focus-visible:outline-electric-500"
            >
              {service.title}
            </Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {service.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-navy-900 transition-colors group-hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
          >
            <span>Explore service</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>

          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface-subtle text-xs text-navy-900 transition-colors group-hover:bg-electric-500 group-hover:text-white"
          >
            &rarr;
          </span>
        </div>
      </div>
    </article>
  );
}
