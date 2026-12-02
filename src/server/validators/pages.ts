import { z } from "zod";
import { blockSettingsSchema } from "./blocks";

export const RESERVED_PAGE_SLUGS = new Set([
  "admin",
  "api",
  "about",
  "services",
  "portfolio",
  "blog",
  "contact",
  "privacy-policy",
  "terms",
  "icon.png",
]);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters.")
  .max(120, "Slug must be at most 120 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can only contain lowercase letters, numbers, and hyphens."
  )
  .refine((slug) => !RESERVED_PAGE_SLUGS.has(slug), {
    message: "This slug is reserved by a built-in application route.",
  });

export const contentStatusSchema = z.enum([
  "DRAFT",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
]);

const optionalUrlOrPathSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    { message: "URL must start with /, http://, or https://" }
  )
  .optional();

export const blockTypeEnumSchema = z.enum([
  "hero",
  "rich-text",
  "image-text",
  "image-gallery",
  "services-grid",
  "service-cards",
  "statistics",
  "process-steps",
  "portfolio-grid",
  "testimonials",
  "team-members",
  "faq-accordion",
  "cta",
  "logo-strip",
  "video-embed",
  "contact-form",
  "custom-html",
]);

export const blockSchema = z.object({
  id: z.string().min(1),
  type: blockTypeEnumSchema,
  schemaVersion: z.number().int().min(1).default(1),
  sortOrder: z.number().int().min(0),
  isVisible: z.boolean(),
  settings: blockSettingsSchema.optional(),
  props: z.record(z.string(), z.unknown()),
});

export const createPageSchema = z
  .object({
    title: z.string().trim().min(2, "Page title is required.").max(160),
    slug: slugSchema,
    template: z.string().trim().min(1).max(60).default("default"),
    status: contentStatusSchema.default("DRAFT"),
    excerpt: z.string().trim().max(1000).optional(),
    content: z.string().max(100000).optional(),
    featuredImageUrl: optionalUrlOrPathSchema,
    scheduledAt: z.string().optional().nullable(),
    metaTitle: z.string().trim().max(160).optional(),
    metaDescription: z.string().trim().max(320).optional(),
    ogImageUrl: optionalUrlOrPathSchema,
    canonicalUrl: optionalUrlOrPathSchema,
  })
  .refine(
    (data) =>
      data.status !== "SCHEDULED" ||
      (Boolean(data.scheduledAt) && !Number.isNaN(Date.parse(data.scheduledAt!))),
    {
      message: "A valid scheduled date/time is required when scheduling.",
      path: ["scheduledAt"],
    }
  );

export const updatePageSchema = z
  .object({
    title: z.string().trim().min(2, "Page title is required.").max(160),
    slug: slugSchema,
    status: contentStatusSchema,
    excerpt: z.string().trim().max(1000).optional(),
    content: z.string().max(100000).optional(),
    featuredImageUrl: optionalUrlOrPathSchema,
    scheduledAt: z.string().optional().nullable(),
    metaTitle: z.string().trim().max(160).optional(),
    metaDescription: z.string().trim().max(320).optional(),
    ogImageUrl: optionalUrlOrPathSchema,
    canonicalUrl: optionalUrlOrPathSchema,
    noIndex: z.boolean().optional().default(false),
    blocks: z.array(blockSchema),
  })
  .refine(
    (data) =>
      data.status !== "SCHEDULED" ||
      (Boolean(data.scheduledAt) && !Number.isNaN(Date.parse(data.scheduledAt!))),
    {
      message: "A valid scheduled date/time is required when scheduling.",
      path: ["scheduledAt"],
    }
  );

export const updatePageActionSchema = z.object({
  status: contentStatusSchema.optional(),
  scheduledAt: z.string().optional().nullable(),
  restore: z.boolean().optional(),
});
