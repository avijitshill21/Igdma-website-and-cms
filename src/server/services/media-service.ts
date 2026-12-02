import type { Prisma } from "@prisma/client";
import { db } from "@/server/db";
import type { MediaMetadataUpdateInput } from "@/server/validators/media";
import type {
  MediaAssetDto,
  MediaResourceType,
  MediaUsageReference,
  MediaVariants,
} from "@/types/media";
import { deleteFromCloudinary } from "./media-storage";

export const BUILTIN_MEDIA_ASSETS: MediaAssetDto[] = [
  {
    id: "builtin-igdma-logo",
    filename: "igdma-logo.png",
    title: "IGDMA Brand Logo",
    mimeType: "image/png",
    resourceType: "image",
    sizeBytes: 0,
    url: "/images/igdma-logo.png",
    storageProvider: "builtin",
    providerPublicId: null,
    altText: "IGDMA official brand logo",
    caption: "Primary IGDMA agency mark",
    description: "Built-in static brand logo stored in /public/images/igdma-logo.png.",
    width: null,
    height: null,
    variants: {
      thumbnail: "/images/igdma-logo.png",
      original: "/images/igdma-logo.png",
    },
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
    usageCount: 1,
    references: [
      {
        kind: "site_setting",
        id: "brand-header",
        label: "Global Header & Footer Brand Mark",
      },
    ],
    isBuiltin: true,
  },
];

function normalizeVariants(
  variantsJson: unknown,
  fallbackUrl: string
): MediaVariants {
  if (variantsJson && typeof variantsJson === "object") {
    const record = variantsJson as Record<string, unknown>;
    return {
      thumbnail:
        typeof record.thumbnail === "string" ? record.thumbnail : undefined,
      small: typeof record.small === "string" ? record.small : undefined,
      medium: typeof record.medium === "string" ? record.medium : undefined,
      large: typeof record.large === "string" ? record.large : undefined,
      original:
        typeof record.original === "string" ? record.original : fallbackUrl,
      srcSet: typeof record.srcSet === "string" ? record.srcSet : undefined,
    };
  }
  return { original: fallbackUrl };
}

function collectCandidateStrings(
  url: string,
  variants: MediaVariants,
  providerPublicId?: string | null
): string[] {
  const candidates = new Set<string>([url]);
  if (variants.thumbnail) candidates.add(variants.thumbnail);
  if (variants.small) candidates.add(variants.small);
  if (variants.medium) candidates.add(variants.medium);
  if (variants.large) candidates.add(variants.large);
  if (providerPublicId) candidates.add(providerPublicId);
  return Array.from(candidates).filter(Boolean);
}

/**
 * Finds all CMS entities referencing a given MediaAsset ID or delivery URL.
 */
export async function findMediaReferences(
  assetId: string,
  assetUrl: string,
  variants: MediaVariants,
  providerPublicId?: string | null
): Promise<MediaUsageReference[]> {
  if (!process.env.DATABASE_URL) return [];

  const candidateStrings = collectCandidateStrings(
    assetUrl,
    variants,
    providerPublicId
  );

  const [posts, portfolioItems, seoRows, pages, pageBlocks, siteSettings] =
    await Promise.all([
      db.blogPost.findMany({
        where: { featuredImageId: assetId, deletedAt: null },
        select: { id: true, title: true, slug: true },
      }),
      db.portfolioItem.findMany({
        where: { coverImageId: assetId, deletedAt: null },
        select: { id: true, title: true, slug: true },
      }),
      db.seoMetadata.findMany({
        where: {
          OR: [{ ogImageId: assetId }, { ogImageUrl: { in: candidateStrings } }],
        },
        select: {
          id: true,
          page: { select: { id: true, title: true } },
          blogPost: { select: { id: true, title: true } },
          portfolioItem: { select: { id: true, title: true } },
          service: { select: { id: true, title: true } },
        },
      }),
      db.page.findMany({
        where: {
          featuredImageUrl: { in: candidateStrings },
          deletedAt: null,
        },
        select: { id: true, title: true },
      }),
      db.pageBlock.findMany({
        where: { page: { deletedAt: null } },
        select: {
          id: true,
          pageId: true,
          type: true,
          propsJson: true,
          page: { select: { title: true } },
        },
      }),
      db.siteSetting.findMany({
        select: { key: true, valueJson: true },
      }),
    ]);

  const refs: MediaUsageReference[] = [];

  for (const post of posts) {
    refs.push({
      kind: "blog_post",
      id: post.id,
      label: `Blog Post: ${post.title}`,
      href: `/admin/blog`,
    });
  }

  for (const item of portfolioItems) {
    refs.push({
      kind: "portfolio_item",
      id: item.id,
      label: `Portfolio: ${item.title}`,
      href: `/admin/portfolio`,
    });
  }

  for (const seo of seoRows) {
    const ownerLabel =
      seo.page?.title ||
      seo.blogPost?.title ||
      seo.portfolioItem?.title ||
      seo.service?.title ||
      seo.id;
    refs.push({
      kind: "seo",
      id: seo.id,
      label: `SEO Open Graph Image: ${ownerLabel}`,
      href: seo.page ? `/admin/pages/${seo.page.id}` : undefined,
    });
  }

  for (const page of pages) {
    refs.push({
      kind: "page",
      id: page.id,
      label: `Page Featured Image: ${page.title}`,
      href: `/admin/pages/${page.id}`,
    });
  }

  for (const block of pageBlocks) {
    const serialized = JSON.stringify(block.propsJson ?? {});
    if (candidateStrings.some((candidate) => serialized.includes(candidate))) {
      refs.push({
        kind: "page_block",
        id: block.id,
        label: `Page Block (${block.type}) on "${block.page.title}"`,
        href: `/admin/pages/${block.pageId}`,
      });
    }
  }

  for (const setting of siteSettings) {
    const serialized = JSON.stringify(setting.valueJson ?? {});
    if (candidateStrings.some((candidate) => serialized.includes(candidate))) {
      refs.push({
        kind: "site_setting",
        id: setting.key,
        label: `Site Setting: ${setting.key}`,
        href: `/admin/settings`,
      });
    }
  }

  return refs;
}

/**
 * Lists media assets with search, resourceType filter, and live usage reference counts.
 */
export async function listMediaAssets(params?: {
  search?: string;
  type?: "all" | "image" | "document";
}): Promise<{ assets: MediaAssetDto[]; dbConnected: boolean }> {
  const search = params?.search?.trim().toLowerCase() ?? "";
  const type = params?.type ?? "all";

  if (!process.env.DATABASE_URL) {
    const filteredBuiltins = BUILTIN_MEDIA_ASSETS.filter((item) => {
      if (type !== "all" && item.resourceType !== type) return false;
      if (!search) return true;
      return (
        item.filename.toLowerCase().includes(search) ||
        item.title.toLowerCase().includes(search) ||
        item.altText.toLowerCase().includes(search)
      );
    });
    return { assets: filteredBuiltins, dbConnected: false };
  }

  const where: Prisma.MediaAssetWhereInput = {
    deletedAt: null,
    ...(type !== "all" ? { resourceType: type } : {}),
    ...(search
      ? {
          OR: [
            { filename: { contains: search } },
            { title: { contains: search } },
            { altText: { contains: search } },
            { caption: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {}),
  };

  const rows = await db.mediaAsset.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const assets = await Promise.all(
    rows.map(async (row) => {
      const variants = normalizeVariants(row.variantsJson, row.url);
      const references = await findMediaReferences(
        row.id,
        row.url,
        variants,
        row.providerPublicId
      );
      return {
        id: row.id,
        filename: row.filename,
        title: row.title ?? row.filename,
        mimeType: row.mimeType,
        resourceType:
          row.resourceType === "document" ? "document" : "image",
        sizeBytes: row.sizeBytes,
        url: row.url,
        storageProvider: row.storageProvider,
        providerPublicId: row.providerPublicId,
        altText: row.altText ?? "",
        caption: row.caption ?? "",
        description: row.description ?? "",
        width: row.width,
        height: row.height,
        variants,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        usageCount: references.length,
        references,
      } satisfies MediaAssetDto;
    })
  );

  const matchingBuiltins = BUILTIN_MEDIA_ASSETS.filter((item) => {
    if (type !== "all" && item.resourceType !== type) return false;
    if (!search) return true;
    return (
      item.filename.toLowerCase().includes(search) ||
      item.title.toLowerCase().includes(search) ||
      item.altText.toLowerCase().includes(search)
    );
  });

  return {
    dbConnected: true,
    assets: [...assets, ...matchingBuiltins],
  };
}

/**
 * Persists uploaded media metadata in MySQL without storing file bytes.
 */
export async function createMediaAssetRecord(input: {
  filename: string;
  title: string;
  mimeType: string;
  resourceType: MediaResourceType;
  sizeBytes: number;
  url: string;
  storageProvider: string;
  providerPublicId: string;
  altText: string;
  caption: string;
  description: string;
  width: number | null;
  height: number | null;
  variants: MediaVariants;
  uploadedById: string;
}): Promise<MediaAssetDto> {
  const row = await db.mediaAsset.create({
    data: {
      filename: input.filename,
      title: input.title || input.filename,
      mimeType: input.mimeType,
      resourceType: input.resourceType,
      sizeBytes: input.sizeBytes,
      url: input.url,
      storageProvider: input.storageProvider,
      providerPublicId: input.providerPublicId,
      altText: input.altText || input.title || input.filename,
      caption: input.caption || null,
      description: input.description || null,
      width: input.width,
      height: input.height,
      variantsJson: input.variants as unknown as Prisma.InputJsonValue,
      uploadedById: input.uploadedById,
    },
  });

  await db.activityLog.create({
    data: {
      actorId: input.uploadedById,
      action: "media.upload",
      entityType: "MediaAsset",
      entityId: row.id,
      metadataJson: {
        filename: row.filename,
        resourceType: input.resourceType,
        storageProvider: input.storageProvider,
      },
    },
  });

  return {
    id: row.id,
    filename: row.filename,
    title: row.title ?? row.filename,
    mimeType: row.mimeType,
    resourceType:
      row.resourceType === "document" ? "document" : "image",
    sizeBytes: row.sizeBytes,
    url: row.url,
    storageProvider: row.storageProvider,
    providerPublicId: row.providerPublicId,
    altText: row.altText ?? "",
    caption: row.caption ?? "",
    description: row.description ?? "",
    width: row.width,
    height: row.height,
    variants: normalizeVariants(row.variantsJson, row.url),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    usageCount: 0,
    references: [],
  };
}

/**
 * Updates editable metadata fields (title, altText, caption, description).
 */
export async function updateMediaAssetMetadata(
  id: string,
  input: MediaMetadataUpdateInput,
  actorId: string
): Promise<MediaAssetDto | null> {
  const existing = await db.mediaAsset.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) return null;

  const updated = await db.mediaAsset.update({
    where: { id },
    data: {
      title: input.title || existing.filename,
      altText: input.altText || null,
      caption: input.caption || null,
      description: input.description || null,
    },
  });

  await db.activityLog.create({
    data: {
      actorId,
      action: "media.update",
      entityType: "MediaAsset",
      entityId: updated.id,
      metadataJson: {
        filename: updated.filename,
        title: updated.title,
      },
    },
  });

  const variants = normalizeVariants(updated.variantsJson, updated.url);
  const references = await findMediaReferences(
    updated.id,
    updated.url,
    variants,
    updated.providerPublicId
  );

  return {
    id: updated.id,
    filename: updated.filename,
    title: updated.title ?? updated.filename,
    mimeType: updated.mimeType,
    resourceType:
      updated.resourceType === "document" ? "document" : "image",
    sizeBytes: updated.sizeBytes,
    url: updated.url,
    storageProvider: updated.storageProvider,
    providerPublicId: updated.providerPublicId,
    altText: updated.altText ?? "",
    caption: updated.caption ?? "",
    description: updated.description ?? "",
    width: updated.width,
    height: updated.height,
    variants,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
    usageCount: references.length,
    references,
  };
}

function stripUrlsFromJsonValue(
  value: unknown,
  candidates: Set<string>
): { updated: unknown; changed: boolean } {
  if (typeof value === "string") {
    if (candidates.has(value)) {
      return { updated: "", changed: true };
    }
    return { updated: value, changed: false };
  }
  if (Array.isArray(value)) {
    let anyChanged = false;
    const mapped = value.map((item) => {
      const res = stripUrlsFromJsonValue(item, candidates);
      if (res.changed) anyChanged = true;
      return res.updated;
    });
    return { updated: mapped, changed: anyChanged };
  }
  if (value && typeof value === "object") {
    let anyChanged = false;
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      const res = stripUrlsFromJsonValue(entry, candidates);
      if (res.changed) anyChanged = true;
      out[key] = res.updated;
    }
    return { updated: out, changed: anyChanged };
  }
  return { updated: value, changed: false };
}

/**
 * Deletes a media asset only when unused or explicitly force-confirmed.
 * When force-confirmed, safely clears all database references before soft-deleting.
 */
export async function deleteMediaAssetSafely(
  id: string,
  force: boolean,
  actorId: string
): Promise<
  | { status: "not_found" }
  | { status: "in_use"; references: MediaUsageReference[] }
  | { status: "deleted"; remoteDeleted: boolean }
> {
  const existing = await db.mediaAsset.findFirst({
    where: { id, deletedAt: null },
  });
  if (!existing) {
    return { status: "not_found" };
  }

  const variants = normalizeVariants(existing.variantsJson, existing.url);
  const references = await findMediaReferences(
    existing.id,
    existing.url,
    variants,
    existing.providerPublicId
  );

  if (references.length > 0 && !force) {
    return { status: "in_use", references };
  }

  const candidateList = collectCandidateStrings(
    existing.url,
    variants,
    existing.providerPublicId
  );
  const candidateSet = new Set(candidateList);

  await db.$transaction(async (tx) => {
    await tx.blogPost.updateMany({
      where: { featuredImageId: existing.id },
      data: { featuredImageId: null },
    });

    await tx.portfolioItem.updateMany({
      where: { coverImageId: existing.id },
      data: { coverImageId: null },
    });

    await tx.seoMetadata.updateMany({
      where: { ogImageId: existing.id },
      data: { ogImageId: null },
    });

    await tx.seoMetadata.updateMany({
      where: { ogImageUrl: { in: candidateList } },
      data: { ogImageUrl: null },
    });

    await tx.page.updateMany({
      where: { featuredImageUrl: { in: candidateList } },
      data: { featuredImageUrl: null },
    });

    const blocks = await tx.pageBlock.findMany({
      select: { id: true, propsJson: true },
    });
    for (const block of blocks) {
      const res = stripUrlsFromJsonValue(block.propsJson, candidateSet);
      if (res.changed) {
        await tx.pageBlock.update({
          where: { id: block.id },
          data: { propsJson: res.updated as Prisma.InputJsonValue },
        });
      }
    }

    await tx.mediaAsset.update({
      where: { id: existing.id },
      data: { deletedAt: new Date() },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "media.delete",
        entityType: "MediaAsset",
        entityId: existing.id,
        metadataJson: {
          filename: existing.filename,
          clearedReferences: references.length,
        },
      },
    });
  });

  let remoteDeleted = false;
  if (
    existing.storageProvider === "cloudinary" &&
    existing.providerPublicId
  ) {
    const remoteResult = await deleteFromCloudinary(
      existing.providerPublicId,
      existing.resourceType === "document" ? "document" : "image"
    );
    remoteDeleted = remoteResult.deleted;
  }

  return { status: "deleted", remoteDeleted };
}
