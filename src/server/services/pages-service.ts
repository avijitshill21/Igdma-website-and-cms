import { ContentStatus, type Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { checkDatabaseConnection, db } from "@/server/db";
import {
  parseStoredBlockForRender,
  validateBlockPayload,
} from "@/server/validators/blocks";
import {
  createDefaultBlockProps,
  DEFAULT_BLOCK_SETTINGS,
  type BlockSettings,
  type BlockType,
  type CmsPageBlock,
} from "@/types/blocks";

export interface AdminPageSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: ContentStatus;
  template: string;
  authorId: string | null;
  authorName: string;
  blockCount: number;
  scheduledAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  deletedAt: string | null;
}

export interface AdminPageDetail extends AdminPageSummary {
  content: string;
  featuredImageUrl: string;
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  noIndex: boolean;
  blocks: CmsPageBlock[];
  revisions: {
    id: string;
    authorName: string;
    createdAt: string;
  }[];
}

export interface PublishedCmsPage {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  featuredImageUrl: string | null;
  status: ContentStatus;
  metaTitle: string | null;
  metaDescription: string | null;
  ogImageUrl: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  blocks: CmsPageBlock[];
}

export async function listAdminPages(): Promise<{
  dbConnected: boolean;
  pages: AdminPageSummary[];
  authors: { id: string; name: string }[];
}> {
  const health = await checkDatabaseConnection();
  if (!health.connected) {
    return { dbConnected: false, pages: [], authors: [] };
  }

  const rows = await db.page.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { blocks: true } },
    },
  });

  const authorMap = new Map<string, string>();
  for (const row of rows) {
    if (row.author) {
      authorMap.set(row.author.id, row.author.name);
    }
  }

  return {
    dbConnected: true,
    authors: Array.from(authorMap.entries()).map(([id, name]) => ({
      id,
      name,
    })),
    pages: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt ?? "",
      status: row.status,
      template: row.template,
      authorId: row.authorId ?? null,
      authorName: row.author?.name ?? "System",
      blockCount: row._count.blocks,
      scheduledAt: row.scheduledAt?.toISOString() ?? null,
      publishedAt: row.publishedAt?.toISOString() ?? null,
      updatedAt: row.updatedAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
      deletedAt: row.deletedAt?.toISOString() ?? null,
    })),
  };
}

export async function getAdminPageById(
  id: string,
  options?: { includeTrashed?: boolean }
): Promise<AdminPageDetail | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  const page = await db.page.findFirst({
    where: {
      id,
      ...(options?.includeTrashed ? {} : { deletedAt: null }),
    },
    include: {
      author: { select: { id: true, name: true } },
      blocks: { orderBy: { sortOrder: "asc" } },
      seo: true,
    },
  });

  if (!page) return null;

  const revisions = await db.revision.findMany({
    where: { entityType: "Page", entityId: page.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { author: { select: { name: true } } },
  });

  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    excerpt: page.excerpt ?? "",
    content: page.content ?? "",
    featuredImageUrl: page.featuredImageUrl ?? "",
    status: page.status,
    template: page.template,
    authorId: page.authorId ?? null,
    authorName: page.author?.name ?? "System",
    blockCount: page.blocks.length,
    scheduledAt: page.scheduledAt?.toISOString() ?? null,
    publishedAt: page.publishedAt?.toISOString() ?? null,
    updatedAt: page.updatedAt.toISOString(),
    createdAt: page.createdAt.toISOString(),
    deletedAt: page.deletedAt?.toISOString() ?? null,
    metaTitle: page.seo?.metaTitle ?? "",
    metaDescription: page.seo?.metaDescription ?? "",
    ogImageUrl: page.seo?.ogImageUrl ?? "",
    canonicalUrl: page.seo?.canonicalUrl ?? "",
    noIndex: page.seo?.noIndex ?? false,
    blocks: page.blocks
      .map((b) => parseStoredBlockForRender(b))
      .filter((b): b is CmsPageBlock => b !== null),
    revisions: revisions.map((rev) => ({
      id: rev.id,
      authorName: rev.author?.name ?? "System",
      createdAt: rev.createdAt.toISOString(),
    })),
  };
}

export async function getPublishedPageBySlug(
  slug: string
): Promise<PublishedCmsPage | null> {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  try {
    const now = new Date();
    const page = await db.page.findFirst({
      where: {
        slug,
        deletedAt: null,
        OR: [
          { status: ContentStatus.PUBLISHED },
          {
            status: ContentStatus.SCHEDULED,
            scheduledAt: { lte: now },
          },
        ],
      },
      include: {
        blocks: {
          where: { isVisible: true },
          orderBy: { sortOrder: "asc" },
        },
        seo: true,
      },
    });

    if (!page) return null;

    return {
      id: page.id,
      slug: page.slug,
      title: page.title,
      excerpt: page.excerpt ?? null,
      content: page.content ?? null,
      featuredImageUrl: page.featuredImageUrl ?? null,
      status: page.status,
      metaTitle: page.seo?.metaTitle ?? null,
      metaDescription: page.seo?.metaDescription ?? null,
      ogImageUrl: page.seo?.ogImageUrl ?? null,
      canonicalUrl: page.seo?.canonicalUrl ?? null,
      noIndex: page.seo?.noIndex ?? false,
      blocks: page.blocks
        .map((b) => parseStoredBlockForRender(b))
        .filter((b): b is CmsPageBlock => b !== null),
    };
  } catch {
    return null;
  }
}

export async function createCmsPage(
  input: {
    title: string;
    slug: string;
    template: string;
    status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
    excerpt?: string;
    content?: string;
    featuredImageUrl?: string;
    scheduledAt?: string | null;
    metaTitle?: string;
    metaDescription?: string;
    ogImageUrl?: string;
    canonicalUrl?: string;
  },
  actorId: string
) {
  const existing = await db.page.findUnique({ where: { slug: input.slug } });
  if (existing && !existing.deletedAt) {
    throw new Error(`A page with slug "/${input.slug}" already exists.`);
  }

  const parsedScheduled =
    input.status === "SCHEDULED" && input.scheduledAt
      ? new Date(input.scheduledAt)
      : null;

  const created = await db.$transaction(async (tx) => {
    const seo = await tx.seoMetadata.create({
      data: {
        metaTitle: input.metaTitle || input.title,
        metaDescription: input.metaDescription || null,
        ogImageUrl: input.ogImageUrl || null,
        canonicalUrl: input.canonicalUrl || null,
      },
    });

    const page = await tx.page.create({
      data: {
        title: input.title,
        slug: input.slug,
        excerpt: input.excerpt || null,
        content: input.content || null,
        featuredImageUrl: input.featuredImageUrl || null,
        template: input.template,
        status: input.status,
        scheduledAt: parsedScheduled,
        publishedAt: input.status === "PUBLISHED" ? new Date() : null,
        seoId: seo.id,
        authorId: actorId,
        lastEditorId: actorId,
        blocks: {
          create: [
            {
              type: "hero",
              schemaVersion: 1,
              sortOrder: 0,
              isVisible: true,
              propsJson: {
                ...createDefaultBlockProps("hero"),
                title: input.title,
                _settings: DEFAULT_BLOCK_SETTINGS,
              } as unknown as Prisma.InputJsonValue,
            },
          ],
        },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "PAGE_CREATED",
        entityType: "Page",
        entityId: page.id,
        metadataJson: { slug: page.slug, status: page.status },
      },
    });

    return page;
  });

  revalidatePath("/admin/pages");
  revalidatePath(`/${created.slug}`);
  return created;
}

export async function updateCmsPage(
  id: string,
  input: {
    title: string;
    slug: string;
    status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
    excerpt?: string;
    content?: string;
    featuredImageUrl?: string;
    scheduledAt?: string | null;
    metaTitle?: string;
    metaDescription?: string;
    ogImageUrl?: string;
    canonicalUrl?: string;
    noIndex: boolean;
    blocks: {
      id: string;
      type: BlockType;
      schemaVersion?: number;
      sortOrder: number;
      isVisible: boolean;
      settings?: BlockSettings;
      props: Record<string, unknown>;
    }[];
  },
  actorId: string
) {
  const current = await db.page.findFirst({
    where: { id, deletedAt: null },
    include: { blocks: { orderBy: { sortOrder: "asc" } }, seo: true },
  });

  if (!current) {
    throw new Error("Page not found.");
  }

  if (input.slug !== current.slug) {
    const collision = await db.page.findUnique({
      where: { slug: input.slug },
    });
    if (collision && collision.id !== id && !collision.deletedAt) {
      throw new Error(`Another page already uses "/${input.slug}".`);
    }
  }

  const validatedBlocks = input.blocks.map((block, index) => {
    const validated = validateBlockPayload(
      block.type,
      block.props,
      block.settings
    );
    return {
      type: validated.type,
      schemaVersion: block.schemaVersion ?? 1,
      sortOrder: index,
      isVisible: block.isVisible,
      propsJson: {
        ...(validated.props as unknown as Record<string, unknown>),
        _settings: validated.settings,
      } as unknown as Prisma.InputJsonValue,
    };
  });

  const parsedScheduled =
    input.status === "SCHEDULED" && input.scheduledAt
      ? new Date(input.scheduledAt)
      : null;

  const updated = await db.$transaction(async (tx) => {
    await tx.revision.create({
      data: {
        entityType: "Page",
        entityId: current.id,
        authorId: actorId,
        snapshotJson: {
          title: current.title,
          slug: current.slug,
          excerpt: current.excerpt,
          content: current.content,
          featuredImageUrl: current.featuredImageUrl,
          status: current.status,
          blocks: current.blocks,
        } as unknown as Prisma.InputJsonValue,
      },
    });

    if (current.seoId) {
      await tx.seoMetadata.update({
        where: { id: current.seoId },
        data: {
          metaTitle: input.metaTitle || null,
          metaDescription: input.metaDescription || null,
          ogImageUrl: input.ogImageUrl || null,
          canonicalUrl: input.canonicalUrl || null,
          noIndex: input.noIndex,
        },
      });
    }

    await tx.pageBlock.deleteMany({ where: { pageId: current.id } });

    const page = await tx.page.update({
      where: { id: current.id },
      data: {
        title: input.title,
        slug: input.slug,
        excerpt: input.excerpt || null,
        content: input.content || null,
        featuredImageUrl: input.featuredImageUrl || null,
        status: input.status,
        scheduledAt: parsedScheduled,
        lastEditorId: actorId,
        publishedAt:
          input.status === "PUBLISHED"
            ? current.publishedAt ?? new Date()
            : current.publishedAt,
        blocks: {
          create: validatedBlocks,
        },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action:
          input.status === "PUBLISHED"
            ? "PAGE_PUBLISHED"
            : input.status === "SCHEDULED"
              ? "PAGE_SCHEDULED"
              : "PAGE_UPDATED",
        entityType: "Page",
        entityId: page.id,
        metadataJson: { slug: page.slug, status: page.status },
      },
    });

    return page;
  });

  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${id}`);
  revalidatePath(`/${current.slug}`);
  revalidatePath(`/${updated.slug}`);
  return updated;
}

export async function updateCmsPageStatus(
  id: string,
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED",
  actorId: string,
  scheduledAt?: string | null
) {
  const current = await db.page.findFirst({ where: { id, deletedAt: null } });
  if (!current) {
    throw new Error("Page not found.");
  }

  const parsedScheduled =
    status === "SCHEDULED" && scheduledAt ? new Date(scheduledAt) : null;

  const updated = await db.page.update({
    where: { id },
    data: {
      status,
      scheduledAt: parsedScheduled,
      lastEditorId: actorId,
      publishedAt:
        status === "PUBLISHED"
          ? current.publishedAt ?? new Date()
          : current.publishedAt,
    },
  });

  await db.activityLog.create({
    data: {
      actorId,
      action: status === "PUBLISHED" ? "PAGE_PUBLISHED" : "PAGE_STATUS_UPDATED",
      entityType: "Page",
      entityId: id,
      metadataJson: { slug: updated.slug, status },
    },
  });

  revalidatePath("/admin/pages");
  revalidatePath(`/${updated.slug}`);
  return updated;
}

export async function softDeleteCmsPage(id: string, actorId: string) {
  const current = await db.page.findFirst({ where: { id, deletedAt: null } });
  if (!current) {
    throw new Error("Page not found.");
  }

  await db.page.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      status: ContentStatus.ARCHIVED,
      lastEditorId: actorId,
    },
  });

  await db.activityLog.create({
    data: {
      actorId,
      action: "PAGE_TRASHED",
      entityType: "Page",
      entityId: id,
      metadataJson: { slug: current.slug },
    },
  });

  revalidatePath("/admin/pages");
  revalidatePath(`/${current.slug}`);
}

export async function restoreCmsPage(id: string, actorId: string) {
  const current = await db.page.findUnique({ where: { id } });
  if (!current || !current.deletedAt) {
    throw new Error("Trashed page not found.");
  }

  const restored = await db.page.update({
    where: { id },
    data: {
      deletedAt: null,
      status: ContentStatus.DRAFT,
      lastEditorId: actorId,
    },
  });

  await db.activityLog.create({
    data: {
      actorId,
      action: "PAGE_RESTORED",
      entityType: "Page",
      entityId: id,
      metadataJson: { slug: restored.slug },
    },
  });

  revalidatePath("/admin/pages");
  return restored;
}

export async function permanentlyDeleteCmsPage(id: string, actorId: string) {
  const current = await db.page.findUnique({ where: { id } });
  if (!current) {
    throw new Error("Page not found.");
  }

  await db.$transaction(async (tx) => {
    await tx.revision.deleteMany({
      where: { entityType: "Page", entityId: id },
    });
    await tx.page.delete({ where: { id } });
    if (current.seoId) {
      await tx.seoMetadata
        .delete({ where: { id: current.seoId } })
        .catch(() => {});
    }
    await tx.activityLog.create({
      data: {
        actorId,
        action: "PAGE_PERMANENTLY_DELETED",
        entityType: "Page",
        entityId: id,
        metadataJson: { slug: current.slug, title: current.title },
      },
    });
  });

  revalidatePath("/admin/pages");
  revalidatePath(`/${current.slug}`);
}

export async function duplicateCmsPage(id: string, actorId: string) {
  const source = await db.page.findFirst({
    where: { id, deletedAt: null },
    include: {
      blocks: { orderBy: { sortOrder: "asc" } },
      seo: true,
    },
  });

  if (!source) {
    throw new Error("Source page not found.");
  }

  let candidateSlug = `${source.slug}-copy`;
  let suffix = 2;
  while (await db.page.findUnique({ where: { slug: candidateSlug } })) {
    candidateSlug = `${source.slug}-copy-${suffix}`;
    suffix += 1;
  }

  const duplicated = await db.$transaction(async (tx) => {
    const seo = await tx.seoMetadata.create({
      data: {
        metaTitle: source.seo?.metaTitle
          ? `Copy of ${source.seo.metaTitle}`
          : `Copy of ${source.title}`,
        metaDescription: source.seo?.metaDescription ?? null,
        ogImageUrl: source.seo?.ogImageUrl ?? null,
        canonicalUrl: null,
        noIndex: source.seo?.noIndex ?? false,
      },
    });

    const page = await tx.page.create({
      data: {
        title: `Copy of ${source.title}`,
        slug: candidateSlug,
        excerpt: source.excerpt,
        content: source.content,
        featuredImageUrl: source.featuredImageUrl,
        template: source.template,
        status: ContentStatus.DRAFT,
        seoId: seo.id,
        authorId: actorId,
        lastEditorId: actorId,
        blocks: {
          create: source.blocks.map((block, index) => ({
            type: block.type,
            schemaVersion: block.schemaVersion,
            sortOrder: index,
            isVisible: block.isVisible,
            propsJson: block.propsJson as Prisma.InputJsonValue,
          })),
        },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "PAGE_DUPLICATED",
        entityType: "Page",
        entityId: page.id,
        metadataJson: { sourceId: source.id, slug: page.slug },
      },
    });

    return page;
  });

  revalidatePath("/admin/pages");
  return duplicated;
}
