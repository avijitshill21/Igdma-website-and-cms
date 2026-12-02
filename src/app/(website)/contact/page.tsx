import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with IGDMA – International Growth and Digital Marketing Agency to discuss SEO, paid advertising, branding, web development, and marketing strategy.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact IGDMA"
        title="Start a Growth Conversation"
        description="Share your business goals and service priorities. Direct contact details below are structured for CMS management."
        breadcrumbs={[{ label: "Contact" }]}
      />

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl bg-navy-900 p-7 text-white shadow-lg sm:p-8">
                <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-400">
                  Agency Details
                </p>
                <h2 className="mt-2 font-heading text-2xl font-bold text-white">
                  {siteConfig.brand.fullName}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {siteConfig.brand.description}
                </p>

                <dl className="mt-6 space-y-4 border-t border-navy-800 pt-6 text-sm">
                  {siteConfig.footer.contactItems.map((item) => (
                    <div key={item.label}>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </dt>
                      <dd
                        className={
                          item.isPlaceholder
                            ? "mt-0.5 italic text-slate-300"
                            : "mt-0.5 font-medium text-white"
                        }
                      >
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
