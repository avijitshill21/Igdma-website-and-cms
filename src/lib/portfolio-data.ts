import type { CaseStudyItem } from "@/types/content";

/**
 * Sample placeholder portfolio records.
 * Clearly labeled as placeholders until verified IGDMA case studies are entered via CMS.
 */
export const portfolioData: CaseStudyItem[] = [
  {
    slug: "corporate-web-platform-search-foundation",
    slotLabel: "Sample Placeholder 01",
    title: "Corporate Web Platform & Search Foundation Blueprint",
    category: "Website Design & SEO",
    summary:
      "Reserved CMS showcase slot for an upcoming web architecture and organic growth engagement.",
    challenge:
      "Sample placeholder: Illustrates how future IGDMA case studies will outline a client's initial digital visibility and conversion challenges.",
    approach:
      "Sample placeholder: Shows how our Discover, Attract, Engage, Convert, and Grow framework connects technical SEO with responsive web architecture.",
    deliverables: [
      "Information Architecture & UX Wireframes",
      "Responsive Next.js Frontend Implementation",
      "Technical SEO & Metadata Structure",
      "CMS-Editable Content Schema",
    ],
    isPlaceholder: true,
  },
  {
    slug: "multi-channel-lead-generation-blueprint",
    slotLabel: "Sample Placeholder 02",
    title: "Multi-Channel Lead Generation System Blueprint",
    category: "Paid Advertising & Strategy",
    summary:
      "Reserved CMS showcase slot for a cross-platform acquisition and funnel optimization case study.",
    challenge:
      "Sample placeholder: Outlines how disconnected ad campaigns and landing pages are diagnosed before restructuring acquisition.",
    approach:
      "Sample placeholder: Demonstrates coordinated audience targeting, ad creative testing, and conversion-focused landing page design.",
    deliverables: [
      "Full-Funnel Marketing Strategy",
      "Paid Search & Social Campaign Structure",
      "Dedicated Landing Page Flow",
      "Email Nurture Sequence Setup",
    ],
    isPlaceholder: true,
  },
  {
    slug: "brand-identity-lifecycle-content-architecture",
    slotLabel: "Sample Placeholder 03",
    title: "Brand Identity Refresh & Lifecycle Content Architecture",
    category: "Branding & Content",
    summary:
      "Reserved CMS showcase slot for a visual identity, content marketing, and email retention case study.",
    challenge:
      "Sample placeholder: Describes unifying inconsistent visual touchpoints and establishing an ongoing editorial rhythm.",
    approach:
      "Sample placeholder: Pairs cohesive brand guidelines with structured content marketing and automated email retention.",
    deliverables: [
      "Visual Identity & Typography System",
      "Content Pillars & Editorial Calendar",
      "Social Channel Templates",
      "Automated Email Retention Flows",
    ],
    isPlaceholder: true,
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudyItem | undefined {
  return portfolioData.find((item) => item.slug === slug);
}
