/**
 * Structured TypeScript models for all IGDMA homepage sections.
 * Designed to map cleanly to future database / CMS records.
 */

export type PlatformMarkId =
  | "google"
  | "facebook"
  | "instagram"
  | "youtube"
  | "linkedin"
  | "tiktok"
  | "x"
  | "shopify";

export interface PlatformItem {
  id: PlatformMarkId;
  name: string;
  ariaLabel: string;
}

export interface PostPreviewItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  statusLabel: string;
  isPlaceholder: boolean;
}

export interface StrategicPillarItem {
  id: string;
  title: string;
  description: string;
}

export interface ProcessStepItem {
  stepNumber: string;
  title: "Discover" | "Attract" | "Engage" | "Convert" | "Grow";
  summary: string;
  focus: string;
}

export interface PortfolioPlaceholderItem {
  id: string;
  slotLabel: string;
  title: string;
  category: string;
  summary: string;
  isPlaceholder: true;
}

export interface IndustryItem {
  id: string;
  name: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  company: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ServiceShowcaseCardItem {
  id: string;
  number: string;
  title: string;
  description: string;
  href: string;
  theme: "navy" | "light" | "white";
  desktopSpan: string;
}

export interface HomepageContent {
  hero: {
    eyebrow: string;
    headlinePrefix: string;
    headlineHighlight: string;
    headlineSuffix: string;
    subheadline: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    frameworkHighlights: string[];
  };
  trustedPlatforms: {
    label: string;
    platforms: PlatformItem[];
  };
  agencyIntro: {
    eyebrow: string;
    title: string;
    lead: string;
    body: string;
    audiences: string[];
    traits: string[];
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    strategyCardTitle: string;
    strategyCardBody: string;
    growthCardTitle: string;
    growthCardBody: string;
    collaborationTitle: string;
    collaborationBody: string;
  };
  servicesSection: {
    eyebrow: string;
    title: string;
    description: string;
    ctaLabel: string;
    ctaHref: string;
    cards: ServiceShowcaseCardItem[];
  };
  postsSection: {
    eyebrow: string;
    title: string;
    description: string;
    items: PostPreviewItem[];
  };
  whyIgdma: {
    eyebrow: string;
    title: string;
    description: string;
    pillars: StrategicPillarItem[];
  };
  howWeWork: {
    eyebrow: string;
    title: string;
    description: string;
    steps: ProcessStepItem[];
  };
  portfolio: {
    eyebrow: string;
    title: string;
    description: string;
    disclaimer: string;
    items: PortfolioPlaceholderItem[];
  };
  industries: {
    eyebrow: string;
    title: string;
    description: string;
    items: IndustryItem[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    emptyTitle: string;
    emptyDescription: string;
    items: TestimonialItem[];
  };
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    items: FaqItem[];
  };
  contactCta: {
    eyebrow: string;
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    cmsNote: string;
  };
}

