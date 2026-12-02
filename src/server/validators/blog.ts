import { z } from "zod";
import type { TiptapDocument, TiptapNode } from "@/types/blog";

const ALLOWED_NODE_TYPES = new Set([
  "doc",
  "paragraph",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "hardBreak",
  "image",
  "table",
  "tableRow",
  "tableHeader",
  "tableCell",
  "text",
]);

const ALLOWED_MARK_TYPES = new Set([
  "bold",
  "italic",
  "code",
  "strike",
  "link",
]);

export function isSafeHttpOrRelativeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === "" || isSafeHttpOrRelativeUrl(val),
    "URL must be a safe relative path or HTTP(S) URL."
  );

const tiptapMarkSchema = z
  .object({
    type: z.string(),
    attrs: z.record(z.string(), z.unknown()).optional(),
  })
  .superRefine((mark, ctx) => {
    if (!ALLOWED_MARK_TYPES.has(mark.type)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Unsupported text mark: ${mark.type}`,
      });
    }
    if (mark.type === "link") {
      const href =
        typeof mark.attrs?.href === "string" ? mark.attrs.href : "";
      if (!isSafeHttpOrRelativeUrl(href)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Link URL must be a safe relative path or HTTP(S) URL.",
        });
      }
    }
  });

const tiptapNodeSchema: z.ZodType<TiptapNode> = z.lazy(() =>
  z
    .object({
      type: z.string(),
      attrs: z.record(z.string(), z.unknown()).optional(),
      content: z.array(tiptapNodeSchema).optional(),
      marks: z.array(tiptapMarkSchema).optional(),
      text: z.string().optional(),
    })
    .superRefine((node, ctx) => {
      if (!ALLOWED_NODE_TYPES.has(node.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Unsupported rich-text node type: ${node.type}`,
        });
      }
      if (node.type === "image") {
        const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
        if (!isSafeHttpOrRelativeUrl(src)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Image src must be a safe relative path or HTTP(S) URL.",
          });
        }
      }
    })
) as z.ZodType<TiptapNode>;

export const tiptapDocumentSchema = z.object({
  type: z.literal("doc"),
  content: z.array(tiptapNodeSchema).max(500),
});

export function createEmptyTiptapDoc(): TiptapDocument {
  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [{ type: "text", text: "" }],
      },
    ],
  };
}

/**
 * Extracts plain text from a Tiptap document to compute reading time safely.
 */
export function extractPlainTextFromTiptap(doc: TiptapDocument): string {
  const parts: string[] = [];
  function walk(node: TiptapNode) {
    if (typeof node.text === "string") {
      parts.push(node.text);
    }
    if (Array.isArray(node.content)) {
      for (const child of node.content) {
        walk(child);
      }
    }
  }
  for (const child of doc.content) {
    walk(child);
  }
  return parts.join(" ");
}

export function calculateReadingTimeMinutes(doc: TiptapDocument): number {
  const text = extractPlainTextFromTiptap(doc).trim();
  if (!text) return 1;
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

export const blogPostMutationSchema = z.object({
  title: z.string().trim().min(2, "Article title is required.").max(191),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(191)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
  excerpt: z
    .string()
    .trim()
    .min(5, "Excerpt is required.")
    .max(1000),
  content: tiptapDocumentSchema,
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).default("DRAFT"),
  featuredImageUrl: optionalUrlSchema.default(""),
  featuredImageAlt: z.string().trim().max(255).default(""),
  authorId: z.string().trim().max(64).nullable().optional(),
  readingTimeMinutes: z.number().int().min(1).max(120).optional(),
  categoryIds: z.array(z.string().trim().min(1)).max(15).default([]),
  tagIds: z.array(z.string().trim().min(1)).max(25).default([]),
  scheduledAt: z.string().trim().nullable().optional(),
  seo: z
    .object({
      metaTitle: z.string().trim().max(160).default(""),
      metaDescription: z.string().trim().max(320).default(""),
      ogImageUrl: optionalUrlSchema.default(""),
      canonicalUrl: optionalUrlSchema.default(""),
      noIndex: z.boolean().default(false),
    })
    .optional(),
});

export type BlogPostMutationInput = z.infer<typeof blogPostMutationSchema>;

export const taxonomyMutationSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(1, "Slug is required.")
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
});
