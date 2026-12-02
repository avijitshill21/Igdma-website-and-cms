import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check, Minus } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ServiceVisual } from "@/components/sections/ServiceVisuals";
import { ServicesCTA } from "@/components/services/ServicesCTA";
import { servicesData } from "@/lib/services-data";
import { getPublishedServiceBySlug } from "@/server/services/services-service";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return servicesData.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublishedServiceBySlug(slug);

  if (!result) {
    return {
      title: "Service Not Found",
    };
  }

  const { service, seo } = result;
  return {
    title: seo.metaTitle || service.title,
    description: seo.metaDescription || service.summary,
    alternates: seo.canonicalUrl ? { canonical: seo.canonicalUrl } : undefined,
    openGraph: {
      title: seo.metaTitle || service.title,
      description: seo.metaDescription || service.summary,
      images: seo.ogImageUrl
        ? [{ url: seo.ogImageUrl }]
        : service.imageUrl
          ? [{ url: service.imageUrl }]
          : undefined,
    },
    robots: seo.noIndex ? { index: false, follow: false } : undefined,
  };
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublishedServiceBySlug(slug);

  if (!result) {
    notFound();
  }

  const { service, relatedServices } = result;
  const detailedParagraphs = (service.detailedContent ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow={`${service.number} • ${service.categoryMeta?.name || service.category}`}
        title={service.title}
        description={service.summary}
        breadcrumbs={[
          { label: "Services", href: "/services" },
          { label: service.shortTitle },
        ]}
      />

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Main Column: Overview, Detailed Content, What Is Included, Benefits, Process, Deliverables, FAQs */}
            <div className="space-y-10 lg:col-span-7">
              <div>
                <h2 className="font-heading text-2xl font-bold text-navy-900">
                  Service Overview
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  {service.overview}
                </p>
                {detailedParagraphs.length > 0 ? (
                  <div className="mt-4 space-y-3 text-base leading-relaxed text-slate-600">
                    {detailedParagraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-[#FAF8F5] p-6">
                  <h2 className="font-heading text-lg font-bold text-navy-900">
                    What Is Included
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {service.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-navy-900"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-electric-500"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-surface-subtle p-6">
                  <h2 className="font-heading text-lg font-bold text-navy-900">
                    Key Benefits
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {service.benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2.5 text-sm text-navy-900"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-navy-900"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Our Process */}
              {service.process.length > 0 ? (
                <div>
                  <h2 className="font-heading text-2xl font-bold text-navy-900">
                    Our Process
                  </h2>
                  <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {service.process.map((step) => (
                      <li
                        key={step.step}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                      >
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 font-heading text-xs font-bold text-white">
                          {step.step}
                        </span>
                        <h3 className="mt-3 font-heading text-base font-bold text-navy-900">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                          {step.detail}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {/* Expected Deliverables */}
              {service.deliverables.length > 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-surface-subtle p-6 sm:p-8">
                  <h2 className="font-heading text-xl font-bold text-navy-900">
                    Expected Deliverables
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm text-navy-900 sm:text-base"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-electric-500"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Relevant FAQs */}
              {service.faqs.length > 0 ? (
                <div>
                  <h2 className="font-heading text-xl font-bold text-navy-900">
                    Relevant FAQs
                  </h2>
                  <div className="mt-4 space-y-4">
                    {service.faqs.map((faq) => (
                      <div
                        key={faq.question}
                        className="rounded-2xl border border-slate-200 bg-white p-5"
                      >
                        <h3 className="font-heading text-base font-semibold text-navy-900">
                          {faq.question}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Right Sidebar: Workspace Visual / Custom Image & Ideal Fit */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
              <div className="rounded-3xl border border-navy-800 bg-navy-900 p-6 text-white shadow-lg">
                <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-400">
                  Service Workspace Preview
                </p>
                <div className="mt-4">
                  {service.imageUrl ? (
                    <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-navy-700 bg-navy-950">
                      <Image
                        src={service.imageUrl}
                        alt={service.imageAlt || service.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 420px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <ServiceVisual id={service.slug} isDark />
                  )}
                </div>

                {service.idealFor.length > 0 ? (
                  <>
                    <h3 className="mt-6 font-heading text-lg font-bold text-white">
                      Ideal For
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {service.idealFor.map((fit) => (
                        <li
                          key={fit}
                          className="flex items-start gap-2.5 text-sm text-slate-300"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-electric-400"
                          />
                          <span>{fit}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}

                <div className="mt-6 border-t border-navy-800 pt-5">
                  <Link
                    href="/contact"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-electric-500 px-5 py-3 font-heading text-sm font-semibold text-white transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-electric-400"
                  >
                    <span>Discuss {service.shortTitle}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {/* Fiverr / Marketplace Pricing Packages Comparison Table (when enabled in CMS) */}
      {service.pricingTable?.enabled &&
      service.pricingTable.packages.length > 0 ? (
        <section className="border-t border-slate-200/80 bg-[#FAF8F5] py-14 sm:py-20">
          <Container>
            <div className="max-w-2xl">
              <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
                Packages &amp; Scope
              </p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-navy-900 sm:text-3xl">
                {service.pricingTable.heading}
              </h2>
              {service.pricingTable.subheading ? (
                <p className="mt-2 text-sm text-slate-600 sm:text-base">
                  {service.pricingTable.subheading}
                </p>
              ) : null}
            </div>

            <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80">
                  <tr>
                    <th className="w-1/4 p-5 align-bottom font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Deliverable Comparison
                    </th>
                    {service.pricingTable.packages.map((pkg) => (
                      <th key={pkg.id} className="p-5 align-top">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-base font-bold text-navy-900">
                            {pkg.name}
                          </span>
                          {pkg.highlighted ? (
                            <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-[11px] font-semibold text-electric-700">
                              Recommended
                            </span>
                          ) : null}
                        </div>
                        {pkg.priceLabel ? (
                          <p className="mt-1 font-heading text-xl font-bold text-electric-600">
                            {pkg.priceLabel}
                          </p>
                        ) : null}
                        {pkg.description ? (
                          <p className="mt-1.5 text-xs font-normal text-slate-600">
                            {pkg.description}
                          </p>
                        ) : null}
                        <p className="mt-2 text-[11px] font-medium text-slate-500">
                          {[pkg.deliveryTime, pkg.revisions]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {service.pricingTable.features.map((feat) => (
                    <tr key={feat.id}>
                      <td className="p-4 font-medium text-navy-900">
                        {feat.label}
                      </td>
                      {service.pricingTable!.packages.map((pkg) => {
                        const included = feat.includedInPackageIds.includes(
                          pkg.id
                        );
                        return (
                          <td key={pkg.id} className="p-4 text-center">
                            {included ? (
                              <Check
                                className="mx-auto h-5 w-5 text-electric-600"
                                aria-label="Included"
                              />
                            ) : (
                              <Minus
                                className="mx-auto h-4 w-4 text-slate-300"
                                aria-label="Not included"
                              />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50/50">
                  <tr>
                    <td className="p-4" />
                    {service.pricingTable.packages.map((pkg) => (
                      <td key={pkg.id} className="p-4">
                        <Link
                          href="/contact"
                          className={`block w-full rounded-xl px-4 py-2.5 text-center font-heading text-xs font-semibold transition ${
                            pkg.highlighted
                              ? "bg-electric-600 text-white hover:bg-electric-700"
                              : "bg-navy-900 text-white hover:bg-navy-800"
                          }`}
                        >
                          {pkg.ctaLabel || `Discuss ${pkg.name}`}
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
          </Container>
        </section>
      ) : null}

      {/* Related Services */}
      <section className="border-t border-slate-200/80 bg-surface-subtle py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-heading text-2xl font-bold text-navy-900">
              Explore Related Services
            </h2>
            <Link
              href="/services"
              className="font-heading text-sm font-semibold text-electric-600 hover:text-navy-900"
            >
              View all services &rarr;
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedServices.map((rel) => (
              <Link
                key={rel.slug}
                href={`/services/${rel.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/50 hover:shadow-md"
              >
                <span className="font-heading text-xs font-bold text-electric-600">
                  {rel.number} &bull; {rel.category}
                </span>
                <h3 className="mt-2 font-heading text-lg font-bold text-navy-900 group-hover:text-electric-600">
                  {rel.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{rel.summary}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <ServicesCTA />
    </>
  );
}

export default function ServiceDetailPage({ params }: ServicePageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-slate-500">
          Loading service details...
        </div>
      }
    >
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
