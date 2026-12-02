import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { AboutSection } from "@/components/sections/AboutSection";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { HowWeWorkSection } from "@/components/sections/HowWeWorkSection";
import { WhyIgdmaSection } from "@/components/sections/WhyIgdmaSection";
import { homepageContent } from "@/lib/homepage-data";

export const metadata: Metadata = {
  title: "About IGDMA",
  description:
    "Learn about IGDMA – International Growth and Digital Marketing Agency, our strategic approach, and who we partner with.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About IGDMA"
        title="International Growth and Digital Marketing Agency"
        description="IGDMA partners with local and international businesses, startups, entrepreneurs, and established brands to build sustainable online growth."
        breadcrumbs={[{ label: "About IGDMA" }]}
      />

      <AboutSection data={homepageContent.agencyIntro} />

      <WhyIgdmaSection data={homepageContent.whyIgdma} />

      <HowWeWorkSection data={homepageContent.howWeWork} />

      {/* Honest CMS Empty State for Team Profiles */}
      <section className="border-t border-slate-200/80 bg-surface-subtle py-14 sm:py-16">
        <Container size="narrow">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <span className="inline-flex items-center rounded-full bg-navy-900/5 px-3 py-1 font-heading text-xs font-semibold text-navy-900">
              CMS Team Section Ready
            </span>
            <h2 className="mt-3 font-heading text-xl font-bold text-navy-900">
              Leadership &amp; Specialist Profiles
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Verified team profiles and agency credentials will appear here once
              added through the IGDMA CMS. No team counts, history, or awards are
              fabricated.
            </p>
          </div>
        </Container>
      </section>

      <ContactCtaSection data={homepageContent.contactCta} />
    </>
  );
}
