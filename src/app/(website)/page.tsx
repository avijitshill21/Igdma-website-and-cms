import { AboutSection } from "@/components/sections/AboutSection";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HowWeWorkSection } from "@/components/sections/HowWeWorkSection";
import { IndustriesSection } from "@/components/sections/IndustriesSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { PopularServices } from "@/components/sections/PopularServices";
import { PostsSection } from "@/components/sections/PostsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { TrustedPlatformsSection } from "@/components/sections/TrustedPlatformsSection";
import { WhyIgdmaSection } from "@/components/sections/WhyIgdmaSection";
import { homepageContent } from "@/lib/homepage-data";

/**
 * Complete IGDMA public homepage composed of reusable CMS-ready sections.
 */
export default function Home() {
  return (
    <>
      <HeroSection data={homepageContent.hero} />
      <TrustedPlatformsSection data={homepageContent.trustedPlatforms} />
      <PopularServices />
      <AboutSection data={homepageContent.agencyIntro} />
      <ServicesSection />
      <PostsSection data={homepageContent.postsSection} />
      <WhyIgdmaSection data={homepageContent.whyIgdma} />
      <HowWeWorkSection data={homepageContent.howWeWork} />
      <PortfolioSection data={homepageContent.portfolio} />
      <IndustriesSection data={homepageContent.industries} />
      <TestimonialsSection data={homepageContent.testimonials} />
      <FaqSection data={homepageContent.faq} />
      <ContactCtaSection data={homepageContent.contactCta} />
    </>
  );
}
