import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { servicesData } from "@/lib/services-data";

function CategoryIcon({ slug }: { slug: string }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
    "aria-hidden": true,
  };

  switch (slug) {
    case "seo":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      );
    case "social-media-marketing":
      return (
        <svg {...props}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        </svg>
      );
    case "paid-advertising":
      return (
        <svg {...props}>
          <path d="M3 3v18h18" />
          <path d="m7 15 4-4 4 3 5-6" />
        </svg>
      );
    case "website-design-development":
      return (
        <svg {...props}>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case "content-marketing":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "branding":
      return (
        <svg {...props}>
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        </svg>
      );
    case "marketing-strategy":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
  }
}

/**
 * Eight-category overview on `/services`:
 * - Mobile (< md): Native horizontal swipe carousel with scroll-snap and
 *   partial next-card visibility.
 * - Tablet/Desktop (md+): Clean 2-column / 4-column corporate grid.
 */
export function ServiceCategories() {
  return (
    <section className="overflow-x-hidden border-b border-slate-200/80 bg-white py-14 sm:py-20">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
              Service Categories
            </p>
            <h2 className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Explore Our Digital Marketing Services
            </h2>
          </div>

          <p className="flex items-center gap-2 text-xs font-medium text-slate-500 md:hidden">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-electric-500"
            />
            <span>Swipe to browse categories &rarr;</span>
          </p>
        </div>

        {/* Mobile: Horizontal Swipe Carousel | Tablet & Desktop: Structured Grid */}
        <div
          role="region"
          aria-label="Digital marketing service categories"
          className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-pl-4 px-4 pb-2 no-scrollbar sm:-mx-6 sm:scroll-pl-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4"
        >
          {servicesData.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group flex w-[74vw] max-w-[275px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(10,25,47,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-electric-500/45 hover:shadow-[0_10px_24px_rgba(10,25,47,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500 md:w-auto md:max-w-none md:shrink"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F6F9] text-navy-900 transition-colors duration-200 group-hover:bg-electric-500 group-hover:text-white">
                    <CategoryIcon slug={service.slug} />
                  </span>

                  <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 font-heading text-[11px] font-bold text-slate-500 transition-colors group-hover:bg-electric-500/10 group-hover:text-electric-600">
                    {service.number}
                  </span>
                </div>

                <h3 className="mt-4 font-heading text-base font-bold leading-snug text-navy-900 transition-colors group-hover:text-electric-600">
                  {service.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {service.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-heading text-xs font-semibold text-navy-900 transition-colors group-hover:text-electric-600">
                  Explore
                </span>
                <span
                  aria-hidden="true"
                  className="text-sm text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-electric-500"
                >
                  &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
