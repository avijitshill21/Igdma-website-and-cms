import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { homepageContent } from "@/lib/homepage-data";
import { portfolioData } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Structured IGDMA project showcase and case study blueprints prepared for CMS-managed client work.",
};

export default function PortfolioPage() {
  return (
    <>
      <PageHeader
        eyebrow="Featured Portfolio"
        title="Case Study & Project Showcase"
        description="Structured showcase slots ready to publish verified IGDMA engagements without fabricated client claims or invented metrics."
        breadcrumbs={[{ label: "Portfolio" }]}
      />

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <div
            role="note"
            className="mb-8 flex items-start gap-3 rounded-2xl border border-electric-500/25 bg-surface-subtle px-4 py-3.5 text-sm text-navy-900"
          >
            <span
              aria-hidden="true"
              className="mt-1 h-2 w-2 shrink-0 rounded-full bg-electric-500"
            />
            <p>{homepageContent.portfolio.disclaimer}</p>
          </div>

          <PortfolioGrid items={portfolioData} />
        </Container>
      </section>

      <ContactCtaSection data={homepageContent.contactCta} />
    </>
  );
}
