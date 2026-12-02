import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { homepageContent } from "@/lib/homepage-data";
import { getCaseStudyBySlug, portfolioData } from "@/lib/portfolio-data";

type CaseStudyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return portfolioData.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getCaseStudyBySlug(slug);

  if (!item) {
    return { title: "Case Study Not Found" };
  }

  return {
    title: item.title,
    description: item.summary,
  };
}

export default async function CaseStudyDetailPage({
  params,
}: CaseStudyPageProps) {
  const { slug } = await params;
  const item = getCaseStudyBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow={`${item.slotLabel} • ${item.category}`}
        title={item.title}
        description={item.summary}
        breadcrumbs={[
          { label: "Portfolio", href: "/portfolio" },
          { label: item.slotLabel },
        ]}
      />

      <section className="bg-white py-14 sm:py-20">
        <Container size="narrow">
          <div
            role="note"
            className="mb-8 rounded-2xl border border-dashed border-electric-500/40 bg-surface-subtle p-4 text-sm text-navy-900"
          >
            <strong>Placeholder Blueprint:</strong> This page demonstrates the
            case study template structure. Verified client outcomes and project
            details will replace this sample once added in the CMS.
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="font-heading text-2xl font-bold text-navy-900">
                Challenge Overview
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {item.challenge}
              </p>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold text-navy-900">
                Strategic Approach
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {item.approach}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-surface-subtle p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-navy-900">
                Planned Deliverables Structure
              </h2>
              <ul className="mt-4 space-y-2.5">
                {item.deliverables.map((deliverable) => (
                  <li
                    key={deliverable}
                    className="flex items-start gap-2.5 text-sm text-navy-900 sm:text-base"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2 w-2 shrink-0 rounded-full bg-electric-500"
                    />
                    <span>{deliverable}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <Link
                href="/portfolio"
                className="font-heading text-sm font-semibold text-electric-600 hover:text-navy-900"
              >
                &larr; Back to Portfolio
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <ContactCtaSection data={homepageContent.contactCta} />
    </>
  );
}
