import { z } from "zod";
import type { NavMenuItem } from "@/types/navigation";

export function isValidMenuHref(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  if (trimmed.startsWith("#")) {
    return trimmed.length > 1;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const menuHrefSchema = z
  .string()
  .trim()
  .min(1, "Link URL is required.")
  .max(500)
  .refine(
    isValidMenuHref,
    "URL must be a relative path (/about), anchor (#top), or http(s):// external URL."
  );

const optionalHrefSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === "" || isValidMenuHref(val),
    "URL must be empty, a relative path, or an http(s):// URL."
  );

export const navMenuItemSchema: z.ZodType<NavMenuItem> = z.lazy(() =>
  z.object({
    id: z.string().trim().min(1).max(80),
    label: z.string().trim().min(1, "Label is required.").max(120),
    href: menuHrefSchema,
    linkType: z.enum(["internal", "external"]).default("internal"),
    openInNewTab: z.boolean().default(false),
    isVisible: z.boolean().default(true),
    description: z.string().trim().max(240).optional(),
    children: z.array(navMenuItemSchema).max(20).default([]),
  })
) as z.ZodType<NavMenuItem>;

export const managedMenuSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1, "Menu name is required.").max(120),
  location: z.enum(["header", "footer"]),
  isActive: z.boolean().default(false),
  items: z.array(navMenuItemSchema).max(40).default([]),
  updatedAt: z.string().optional().default(() => new Date().toISOString()),
});

export const navigationSettingsSchema = z.object({
  menus: z.array(managedMenuSchema).min(1).max(20),
  activeHeaderMenuId: z.string().trim().min(1),
  activeFooterMenuId: z.string().trim().min(1),
  headerCta: z.object({
    label: z.string().trim().min(1).max(60),
    href: menuHrefSchema,
    openInNewTab: z.boolean().default(false),
  }),
});

export const footerColumnLinkSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  href: menuHrefSchema,
  openInNewTab: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});

export const footerColumnSchema = z.object({
  id: z.string().trim().min(1).max(80),
  heading: z.string().trim().min(1).max(100),
  description: z.string().trim().max(300).default(""),
  links: z.array(footerColumnLinkSchema).max(20).default([]),
});

export const footerSocialLinkSchema = z.object({
  id: z.string().trim().min(1).max(80),
  platform: z.enum(["LinkedIn", "X", "Instagram", "YouTube", "Facebook"]),
  href: optionalHrefSchema.default(""),
  ariaLabel: z.string().trim().min(1).max(160),
  isVisible: z.boolean().default(true),
});

export const footerContactItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(255),
  isPlaceholder: z.boolean().default(false),
});

export const footerSettingsSchema = z.object({
  brandDescription: z.string().trim().min(1).max(600),
  columns: z.array(footerColumnSchema).max(6),
  socialLinks: z.array(footerSocialLinkSchema).max(10),
  contactItems: z.array(footerContactItemSchema).max(10),
  cta: z.object({
    enabled: z.boolean().default(true),
    heading: z.string().trim().max(120).default(""),
    description: z.string().trim().max(300).default(""),
    label: z.string().trim().min(1).max(80),
    href: menuHrefSchema,
    openInNewTab: z.boolean().default(false),
  }),
  copyrightText: z.string().trim().min(1).max(240),
  legalLinks: z.array(footerColumnLinkSchema).max(10),
});
