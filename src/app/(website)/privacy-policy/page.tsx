import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { privacyPolicyData } from "@/lib/legal-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: privacyPolicyData.description,
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        eyebrow={privacyPolicyData.eyebrow}
        title={privacyPolicyData.title}
        description={privacyPolicyData.description}
        breadcrumbs={[{ label: "Privacy Policy" }]}
      />

      <section className="bg-white py-14 sm:py-20">
        <Container size="narrow">
          <div
            role="note"
            className="mb-8 rounded-2xl border border-dashed border-electric-500/40 bg-surface-subtle p-4 text-sm text-navy-900"
          >
            {privacyPolicyData.notice}
          </div>

          <div className="space-y-8">
            {privacyPolicyData.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2 className="font-heading text-xl font-bold text-navy-900">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
