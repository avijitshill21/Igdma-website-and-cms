import Link from "next/link";
import { Container } from "./Container";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
}

/**
 * Reusable inner-page hero banner with breadcrumb navigation,
 * consistent deep-navy/electric-blue accents, and Poppins typography.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-surface-subtle via-white to-white py-12 sm:py-16 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-electric-500/10 blur-3xl"
      />
      <Container className="relative">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
                >
                  Home
                </Link>
              </li>
              {breadcrumbs.map((crumb) => (
                <li key={crumb.label} className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-slate-300">
                    /
                  </span>
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="transition-colors hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-navy-900" aria-current="page">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-electric-500/20 bg-electric-500/5 px-3 py-1 font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
            {eyebrow}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl lg:leading-[1.15]">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {description}
          </p>
        </div>
      </Container>
    </section>
  );
}
