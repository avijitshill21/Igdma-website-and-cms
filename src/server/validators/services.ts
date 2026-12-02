import { z } from "zod";
import type { ServicePricingTable } from "@/types/content";

export const serviceCardThemeSchema = z.enum([
  "navy",
  "lavender",
  "sky",
  "neutral",
  "amber",
  "violet",
  "sage",
  "ice",
]);

export const serviceStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Image URL must be a relative path or HTTP(S) URL."
  );

export const servicePricingPackageSchema = z.object({
  id: z.string().trim().min(1).max(60),
  name: z.string().trim().min(1).max(80),
  priceLabel: z.string().trim().max(60).default(""),
  billingNote: z.string().trim().max(80).default(""),
  description: z.string().trim().max(300).default(""),
  deliveryTime: z.string().trim().max(60).default(""),
  revisions: z.string().trim().max(60).default(""),
  ctaLabel: z.string().trim().max(60).default("Request Package"),
  highlighted: z.boolean().optional().default(false),
});

export const servicePricingFeatureRowSchema = z.object({
  id: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(160),
  includedInPackageIds: z.array(z.string().trim().min(1)).default([]),
});

export const servicePricingTableSchema = z.object({
  enabled: z.boolean().default(false),
  heading: z.string().trim().max(160).default("Service Packages"),
  subheading: z
    .string()
    .trim()
    .max(300)
    .default("Compare structured package tiers and included deliverables."),
  packages: z.array(servicePricingPackageSchema).max(4).default([]),
  features: z.array(servicePricingFeatureRowSchema).max(30).default([]),
});

export const serviceCategoryMetaSchema = z.object({
  name: z.string().trim().max(100).default(""),
  description: z.string().trim().max(500).default(""),
  icon: z.string().trim().max(60).default("Briefcase"),
  imageUrl: safeImageUrlSchema.default(""),
});

export const serviceProcessStepSchema = z.object({
  step: z.string().trim().min(1).max(12),
  title: z.string().trim().min(1).max(160),
  detail: z.string().trim().min(1).max(500),
});

export const serviceFaqSchema = z.object({
  question: z.string().trim().min(1).max(240),
  answer: z.string().trim().min(1).max(1500),
});

export const serviceSeoSchema = z.object({
  metaTitle: z.string().trim().max(160).default(""),
  metaDescription: z.string().trim().max(320).default(""),
  ogImageUrl: safeImageUrlSchema.default(""),
  canonicalUrl: safeImageUrlSchema.default(""),
  noIndex: z.boolean().default(false),
});

export const serviceMutationSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(191)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
  number: z.string().trim().min(1).max(10).default("01"),
  title: z.string().trim().min(2, "Service title is required.").max(191),
  shortTitle: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1, "Category name is required.").max(100),
  filterCategory: z.string().trim().min(1).max(100).optional(),
  cardTheme: serviceCardThemeSchema.default("navy"),
  summary: z
    .string()
    .trim()
    .min(5, "Short description is required.")
    .max(1000),
  overview: z
    .string()
    .trim()
    .min(5, "Service overview is required.")
    .max(5000),
  detailedContent: z.string().trim().max(12000).default(""),
  imageUrl: safeImageUrlSchema.default(""),
  imageAlt: z.string().trim().max(255).default(""),
  categoryMeta: serviceCategoryMetaSchema.optional(),
  isFeatured: z.boolean().default(false),
  relatedSlugs: z.array(z.string().trim().min(1).max(191)).max(6).default([]),
  pricingTable: servicePricingTableSchema.optional(),
  keywords: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  included: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  benefits: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  process: z.array(serviceProcessStepSchema).max(12).default([]),
  deliverables: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  idealFor: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
  faqs: z.array(serviceFaqSchema).max(20).default([]),
  status: serviceStatusSchema.default("DRAFT"),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  seo: serviceSeoSchema.optional(),
});

export type ServiceMutationInput = z.infer<typeof serviceMutationSchema>;

export const serviceReorderSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1).max(200),
});

export function createDefaultPricingTable(): ServicePricingTable {
  return {
    enabled: false,
    heading: "Service Packages",
    subheading: "Compare structured package tiers and included deliverables.",
    packages: [
      {
        id: "basic",
        name: "Basic",
        priceLabel: "Custom Quote",
        billingNote: "Starter scope",
        description: "Foundational setup and core deliverables.",
        deliveryTime: "7 days",
        revisions: "1 revision",
        ctaLabel: "Discuss Basic",
        highlighted: false,
      },
      {
        id: "standard",
        name: "Standard",
        priceLabel: "Custom Quote",
        billingNote: "Growth scope",
        description: "Full execution for growing teams.",
        deliveryTime: "14 days",
        revisions: "2 revisions",
        ctaLabel: "Discuss Standard",
        highlighted: true,
      },
      {
        id: "premium",
        name: "Premium",
        priceLabel: "Custom Quote",
        billingNote: "Comprehensive scope",
        description: "End-to-end strategic and technical partnership.",
        deliveryTime: "30 days",
        revisions: "3 revisions",
        ctaLabel: "Discuss Premium",
        highlighted: false,
      },
    ],
    features: [
      {
        id: "feat-audit",
        label: "Initial Audit & Strategy Alignment",
        includedInPackageIds: ["basic", "standard", "premium"],
      },
      {
        id: "feat-execution",
        label: "Full Implementation & Optimization",
        includedInPackageIds: ["standard", "premium"],
      },
      {
        id: "feat-reporting",
        label: "Dedicated Reporting & Review Call",
        includedInPackageIds: ["premium"],
      },
    ],
  };
}
