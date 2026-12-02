import type { Metadata } from "next";
import { Suspense } from "react";
import { HowWeWork } from "@/components/services/HowWeWork";
import { ServicesCTA } from "@/components/services/ServicesCTA";
import { ServicesMarketplaceClient } from "@/components/services/ServicesMarketplaceClient";
import { getPublishedServices } from "@/server/services/services-service";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore IGDMA's digital marketing marketplace: SEO, Social Media Marketing, Paid Advertising, Website Design & Development, Content Marketing, Branding, Marketing Strategy, and Email Marketing.",
};

async function ServicesMarketplaceLoader() {
  const services = await getPublishedServices();
  return <ServicesMarketplaceClient services={services} />;
}

export default function ServicesOverviewPage() {
  return (
    <>
      <Suspense fallback={<ServicesMarketplaceClient />}>
        <ServicesMarketplaceLoader />
      </Suspense>
      <HowWeWork />
      <ServicesCTA />
    </>
  );
}
