/**
 * Extended TypeScript interfaces for inner pages:
 * Services, Portfolio Case Studies, Blog Articles, and Legal Pages.
 */

export type ServiceCardTheme =
  | "navy"
  | "lavender"
  | "sky"
  | "neutral"
  | "amber"
  | "violet"
  | "sage"
  | "ice";

export interface ServicePricingPackage {
  id: string;
  name: string;
  priceLabel: string;
  billingNote: string;
  description: string;
  deliveryTime: string;
  revisions: string;
  ctaLabel: string;
  highlighted?: boolean;
}

export interface ServicePricingFeatureRow {
  id: string;
  label: string;
  includedInPackageIds: string[];
}

export interface ServicePricingTable {
  enabled: boolean;
  heading: string;
  subheading: string;
  packages: ServicePricingPackage[];
  features: ServicePricingFeatureRow[];
}

export interface ServiceCategoryMeta {
  name: string;
  description: string;
  icon: string;
  imageUrl: string;
}

export interface ServiceDetail {
  id?: string;
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  filterCategory: string;
  cardTheme: ServiceCardTheme;
  keywords: string[];
  summary: string;
  overview: string;
  detailedContent?: string;
  imageUrl?: string;
  imageAlt?: string;
  categoryMeta?: ServiceCategoryMeta;
  isFeatured?: boolean;
  relatedSlugs?: string[];
  pricingTable?: ServicePricingTable;
  included: string[];
  benefits: string[];
  process: {
    step: string;
    title: string;
    detail: string;
  }[];
  deliverables: string[];
  idealFor: string[];
  faqs: {
    question: string;
    answer: string;
  }[];
}

export interface ServiceSeoPayload {
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  noIndex: boolean;
}

export interface AdminServiceRecord extends ServiceDetail {
  id: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  sortOrder: number;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  seo: ServiceSeoPayload;
}

export interface CaseStudyItem {
  slug: string;
  slotLabel: string;
  title: string;
  category: string;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
  isPlaceholder: true;
}

export interface BlogArticle {
  slug: string;
  title: string;
  category: string;
  summary: string;
  statusLabel: string;
  sections: {
    heading: string;
    body: string;
  }[];
  relatedServiceSlug: string;
  isPlaceholder: true;
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  eyebrow: string;
  description: string;
  notice: string;
  sections: LegalSection[];
}
