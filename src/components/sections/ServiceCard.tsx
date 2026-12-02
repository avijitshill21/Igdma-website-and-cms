import Link from "next/link";
import type { ServiceShowcaseCardItem } from "@/types/homepage";
import { ServiceVisual } from "./ServiceVisuals";

interface ServiceCardProps {
  service: ServiceShowcaseCardItem;
  className?: string;
}

/**
 * Portfolio-grade service card pairing a numbered badge, live workspace
 * mockup animation, service description, and exploration link.
 */
export function ServiceCard({ service, className = "" }: ServiceCardProps) {
  const isDark = service.theme === "navy";

  const surfaceClasses =
    service.theme === "navy"
      ? "border-navy-800 bg-navy-900 text-white hover:border-electric-500/70"
      : service.theme === "light"
        ? "border-slate-200 bg-surface-subtle text-navy-900 hover:border-electric-500/50 hover:bg-white"
        : "border-slate-200 bg-white text-navy-900 hover:border-electric-500/50";

  return (
    <article
      id={service.id}
      className={`group flex h-full scroll-mt-24 flex-col justify-between rounded-3xl border p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-navy-900/10 sm:p-6 ${surfaceClasses} ${className}`.trim()}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-heading text-xs font-bold ${
              isDark
                ? "bg-electric-500/20 text-electric-400"
                : "bg-navy-900/5 text-navy-900"
            }`}
          >
            {service.number}
          </span>

          <Link
            href={service.href}
            aria-label={`Explore ${service.title}`}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-electric-500 ${
              isDark
                ? "border-navy-800 bg-navy-950/60 text-slate-300 group-hover:border-electric-500 group-hover:bg-electric-500 group-hover:text-white"
                : "border-slate-200 bg-white text-navy-900 group-hover:border-electric-500 group-hover:bg-electric-500 group-hover:text-white"
            }`}
          >
            <span aria-hidden="true" className="text-sm">
              &rarr;
            </span>
          </Link>
        </div>

        {/* Service-specific real-world visual mockup */}
        <div className="mt-4">
          <ServiceVisual id={service.id} isDark={isDark} />
        </div>

        <h3
          className={`mt-5 font-heading text-lg font-bold tracking-tight sm:text-xl ${
            isDark ? "text-white" : "text-navy-900"
          }`}
        >
          {service.title}
        </h3>
        <p
          className={`mt-2 text-sm leading-relaxed ${
            isDark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {service.description}
        </p>
      </div>

      <div
        className={`mt-5 border-t pt-3.5 ${
          isDark ? "border-navy-800" : "border-slate-200/80"
        }`}
      >
        <Link
          href={service.href}
          className={`inline-flex items-center gap-1.5 font-heading text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-electric-500 ${
            isDark
              ? "text-electric-400 hover:text-white"
              : "text-electric-600 hover:text-navy-900"
          }`}
        >
          <span>Discuss {service.title}</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </Link>
      </div>
    </article>
  );
}
