import { z } from "zod";
import {
  DEFAULT_BLOCK_SETTINGS,
  type BlockProps,
  type BlockSettings,
  type BlockType,
  type CmsPageBlock,
} from "@/types/blocks";

const safeLinkSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("/") ||
      v.startsWith("https://") ||
      v.startsWith("http://"),
    { message: "URL must start with /, http://, or https://" }
  );

const safeVideoEmbedSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === "" ||
      v.startsWith("https://www.youtube.com/embed/") ||
      v.startsWith("https://www.youtube-nocookie.com/embed/") ||
      v.startsWith("https://player.vimeo.com/video/"),
    {
      message:
        "Video URL must be a valid YouTube or Vimeo HTTPS embed URL.",
    }
  );

export const blockSettingsSchema = z.object({
  background: z.enum(["white", "subtle", "cream", "navy"]).default("white"),
  paddingY: z.enum(["sm", "md", "lg"]).default("md"),
});

/**
 * Strips script/iframe/object tags, inline event handlers, and javascript: URIs
 * from restricted Custom HTML blocks before storing or rendering.
 */
export function sanitizeRestrictedHtml(rawHtml: string): string {
  return rawHtml
    .replace(/<\s*(script|iframe|object|embed|style|link|meta|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|iframe|object|embed|style|link|meta|form)[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "");
}

const BLOCK_PROP_SCHEMAS: Record<BlockType, z.ZodType<BlockProps>> = {
  hero: z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1, "Hero title is required.").max(200),
    subtitle: z.string().trim().max(600),
    primaryCtaLabel: z.string().trim().max(80),
    primaryCtaHref: safeLinkSchema,
    secondaryCtaLabel: z.string().trim().max(80).optional(),
    secondaryCtaHref: safeLinkSchema.optional(),
  }),
  "rich-text": z.object({
    heading: z.string().trim().max(200),
    body: z.string().max(50000),
  }),
  "image-text": z.object({
    eyebrow: z.string().trim().max(120),
    heading: z.string().trim().min(1, "Heading is required.").max(200),
    body: z.string().max(10000),
    imageUrl: safeLinkSchema,
    imageAlt: z.string().trim().max(200),
    imagePosition: z.enum(["left", "right"]).default("right"),
    ctaLabel: z.string().trim().max(80).optional(),
    ctaHref: safeLinkSchema.optional(),
  }),
  "image-gallery": z.object({
    heading: z.string().trim().max(200),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
    images: z.array(
      z.object({
        url: safeLinkSchema,
        alt: z.string().trim().max(200),
        caption: z.string().trim().max(200).optional(),
      })
    ),
  }),
  "services-grid": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(500),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(4),
    serviceSlugs: z.array(z.string().trim().max(120)).default([]),
  }),
  "service-cards": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    cards: z.array(
      z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().max(300),
        href: safeLinkSchema,
      })
    ),
  }),
  statistics: z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    disclaimer: z.string().trim().max(300),
    items: z.array(
      z.object({
        value: z.string().trim().min(1).max(40),
        label: z.string().trim().min(1).max(120),
        sourceNote: z.string().trim().max(160).optional(),
      })
    ),
  }),
  "process-steps": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    steps: z.array(
      z.object({
        step: z.string().trim().min(1).max(10),
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().max(400),
      })
    ),
  }),
  "portfolio-grid": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(500),
  }),
  testimonials: z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    items: z.array(
      z.object({
        quote: z.string().trim().min(1).max(1000),
        authorName: z.string().trim().min(1).max(120),
        authorRole: z.string().trim().max(120),
      })
    ),
  }),
  "team-members": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    members: z.array(
      z.object({
        name: z.string().trim().min(1).max(120),
        role: z.string().trim().min(1).max(120),
        bio: z.string().trim().max(500).optional(),
        avatarUrl: safeLinkSchema.optional(),
      })
    ),
  }),
  "faq-accordion": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    items: z.array(
      z.object({
        question: z.string().trim().min(1).max(300),
        answer: z.string().trim().min(1).max(2000),
      })
    ),
  }),
  cta: z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(500),
    buttonLabel: z.string().trim().min(1).max(80),
    buttonHref: safeLinkSchema,
  }),
  "logo-strip": z.object({
    label: z.string().trim().max(200),
    logos: z.array(
      z.object({
        name: z.string().trim().min(1).max(80),
        imageUrl: safeLinkSchema.optional(),
      })
    ),
  }),
  "video-embed": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    embedUrl: safeVideoEmbedSchema,
    caption: z.string().trim().max(300).optional(),
  }),
  "contact-form": z.object({
    eyebrow: z.string().trim().max(120),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(500),
  }),
  "custom-html": z.object({
    label: z.string().trim().max(120),
    html: z.string().max(20000).transform(sanitizeRestrictedHtml),
  }),
};

// Backwards-compatible legacy alias for blocks saved as "features" in earlier drafts
const LEGACY_FEATURES_SCHEMA = z.object({
  eyebrow: z.string().trim().max(120),
  title: z.string().trim().max(200),
  items: z.array(
    z.object({
      title: z.string().trim().max(120),
      description: z.string().trim().max(400),
    })
  ),
});

export function validateBlockPayload(
  rawType: string,
  rawProps: unknown,
  rawSettings?: unknown
): {
  type: BlockType;
  props: BlockProps;
  settings: BlockSettings;
} {
  const settingsParsed = blockSettingsSchema.safeParse(
    rawSettings ?? DEFAULT_BLOCK_SETTINGS
  );
  const settings = settingsParsed.success
    ? settingsParsed.data
    : DEFAULT_BLOCK_SETTINGS;

  // Support legacy "features" block type by upgrading it seamlessly to "service-cards"
  if (rawType === "features") {
    const legacy = LEGACY_FEATURES_SCHEMA.parse(rawProps);
    return {
      type: "service-cards",
      settings,
      props: {
        eyebrow: legacy.eyebrow,
        title: legacy.title,
        cards: legacy.items.map((item) => ({
          title: item.title,
          description: item.description,
          href: "/services",
        })),
      },
    };
  }

  if (!(rawType in BLOCK_PROP_SCHEMAS)) {
    throw new Error(`Unsupported block type "${rawType}".`);
  }

  const blockType = rawType as BlockType;
  const parsedProps = BLOCK_PROP_SCHEMAS[blockType].parse(rawProps);

  return {
    type: blockType,
    settings,
    props: parsedProps,
  };
}

/**
 * Safely validates persisted JSON before rendering on the public website.
 * Returns null if a stored block fails validation rather than crashing SSR.
 */
export function parseStoredBlockForRender(row: {
  id: string;
  type: string;
  schemaVersion?: number;
  sortOrder: number;
  isVisible: boolean;
  propsJson: unknown;
}): CmsPageBlock | null {
  try {
    const rawObj =
      row.propsJson && typeof row.propsJson === "object"
        ? (row.propsJson as Record<string, unknown>)
        : {};
    const { _settings, ...propsWithoutSettings } = rawObj;
    const validated = validateBlockPayload(
      row.type,
      propsWithoutSettings,
      _settings
    );

    return {
      id: row.id,
      type: validated.type,
      schemaVersion: row.schemaVersion ?? 1,
      sortOrder: row.sortOrder,
      isVisible: row.isVisible,
      settings: validated.settings,
      props: validated.props,
    };
  } catch {
    return null;
  }
}
