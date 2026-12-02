import type { ContentStatus, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { blogData } from "@/lib/blog-data";
import { db } from "@/server/db";
import {
  calculateReadingTimeMinutes,
  createEmptyTiptapDoc,
  tiptapDocumentSchema,
  type BlogPostMutationInput,
} from "@/server/validators/blog";
import type {
  BlogCategoryDto,
  BlogPostDto,
  BlogTagDto,
  TiptapDocument,
  TiptapNode,
} from "@/types/blog";

interface StoredPostContentJson {
  tiptapDoc?: TiptapDocument;
  sections?: Array<{ heading: string; body: string }>;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
  readingTimeMinutes?: number;
  scheduledAt?: string | null;
}

function legacySectionsToTiptap(
  sections: Array<{ heading: string; body: string }>
): TiptapDocument {
  const nodes: TiptapNode[] = [];
  for (const sec of sections) {
    nodes.push({
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: sec.heading }],
    });
    nodes.push({
      type: "paragraph",
      content: [{ type: "text", text: sec.body }],
    });
  }
  return {
    type: "doc",
    content: nodes.length > 0 ? nodes : createEmptyTiptapDoc().content,
  };
}

function extractTiptapDoc(contentJson: unknown): TiptapDocument {
  if (contentJson && typeof contentJson === "object") {
    const record = contentJson as StoredPostContentJson;
    if (record.tiptapDoc) {
      const parsed = tiptapDocumentSchema.safeParse(record.tiptapDoc);
      if (parsed.success) return parsed.data;
    }
    if (Array.isArray(record.sections)) {
      return legacySectionsToTiptap(record.sections);
    }
  }
  return createEmptyTiptapDoc();
}

function mapPostRow(row: {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contentJson: Prisma.JsonValue;
  status: ContentStatus;
  isPlaceholder: boolean;
  authorId: string | null;
  author?: { id: string; name: string } | null;
  featuredImage?: { url: string; altText: string | null } | null;
  seo?: {
    metaTitle: string | null;
    metaDescription: string | null;
    ogImageUrl: string | null;
    canonicalUrl: string | null;
    noIndex: boolean;
  } | null;
  categories?: Array<{ category: { id: string; slug: string; name: string } }>;
  tags?: Array<{ tag: { id: string; slug: string; name: string } }>;
  publishedAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): BlogPostDto {
  const meta =
    row.contentJson && typeof row.contentJson === "object"
      ? (row.contentJson as StoredPostContentJson)
      : {};
  const doc = extractTiptapDoc(row.contentJson);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.summary,
    content: doc,
    status: row.status,
    featuredImageUrl:
      meta.featuredImageUrl ?? row.featuredImage?.url ?? "",
    featuredImageAlt:
      meta.featuredImageAlt ?? row.featuredImage?.altText ?? "",
    authorId: row.authorId,
    authorName: row.author?.name ?? "IGDMA Editorial Team",
    readingTimeMinutes:
      typeof meta.readingTimeMinutes === "number"
        ? meta.readingTimeMinutes
        : calculateReadingTimeMinutes(doc),
    categories: (row.categories ?? []).map((c) => ({
      id: c.category.id,
      slug: c.category.slug,
      name: c.category.name,
    })),
    tags: (row.tags ?? []).map((t) => ({
      id: t.tag.id,
      slug: t.tag.slug,
      name: t.tag.name,
    })),
    seo: {
      metaTitle: row.seo?.metaTitle ?? "",
      metaDescription: row.seo?.metaDescription ?? "",
      ogImageUrl: row.seo?.ogImageUrl ?? "",
      canonicalUrl: row.seo?.canonicalUrl ?? "",
      noIndex: row.seo?.noIndex ?? false,
    },
    scheduledAt: meta.scheduledAt ?? null,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    isPlaceholder: row.isPlaceholder,
  };
}

function mapStaticFallbackPosts(): BlogPostDto[] {
  return blogData.map((item) => {
    const doc = legacySectionsToTiptap(item.sections);
    return {
      id: `static-${item.slug}`,
      slug: item.slug,
      title: item.title,
      excerpt: item.summary,
      content: doc,
      status: "PUBLISHED",
      featuredImageUrl: "",
      featuredImageAlt: "",
      authorId: null,
      authorName: "IGDMA Editorial Team",
      readingTimeMinutes: calculateReadingTimeMinutes(doc),
      categories: [
        {
          id: `cat-${item.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          slug: item.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name: item.category,
        },
      ],
      tags: [],
      seo: {
        metaTitle: item.title,
        metaDescription: item.summary,
        ogImageUrl: "",
        canonicalUrl: "",
        noIndex: false,
      },
      scheduledAt: null,
      publishedAt: null,
      deletedAt: null,
      createdAt: new Date(0).toISOString(),
      updatedAt: new Date(0).toISOString(),
      isPlaceholder: item.isPlaceholder,
    };
  });
}

function revalidateBlogPaths(slug?: string) {
  try {
    revalidatePath("/blog");
    revalidatePath("/admin/posts");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/tags");
    if (slug) revalidatePath(`/blog/${slug}`);
  } catch {
    // No-op outside Next.js request context
  }
}

export async function listAdminPosts(filters?: {
  search?: string;
  status?: string;
  trash?: boolean;
}): Promise<{ posts: BlogPostDto[]; dbConnected: boolean }> {
  const search = filters?.search?.trim().toLowerCase() ?? "";
  const statusFilter = filters?.status?.trim().toUpperCase() ?? "ALL";

  if (!process.env.DATABASE_URL) {
    const fallback = filters?.trash
      ? []
      : mapStaticFallbackPosts().filter((p) => {
          if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
          if (!search) return true;
          return (
            p.title.toLowerCase().includes(search) ||
            p.slug.toLowerCase().includes(search) ||
            p.excerpt.toLowerCase().includes(search)
          );
        });
    return { posts: fallback, dbConnected: false };
  }

  const where: Prisma.BlogPostWhereInput = {
    deletedAt: filters?.trash ? { not: null } : null,
    ...(statusFilter !== "ALL" &&
    ["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"].includes(statusFilter)
      ? { status: statusFilter as ContentStatus }
      : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { slug: { contains: search } },
            { summary: { contains: search } },
          ],
        }
      : {}),
  };

  const rows = await db.blogPost.findMany({
    where,
    include: {
      author: { select: { id: true, name: true } },
      featuredImage: { select: { url: true, altText: true } },
      seo: true,
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
    orderBy: [{ updatedAt: "desc" }],
  });

  return { dbConnected: true, posts: rows.map(mapPostRow) };
}

export async function getAdminPostById(id: string): Promise<BlogPostDto | null> {
  if (!process.env.DATABASE_URL) {
    return (
      mapStaticFallbackPosts().find(
        (p) => p.id === id || p.slug === id.replace(/^static-/, "")
      ) ?? null
    );
  }

  const row = await db.blogPost.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      featuredImage: { select: { url: true, altText: true } },
      seo: true,
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  });

  return row ? mapPostRow(row) : null;
}

export async function listBlogAuthors(): Promise<
  Array<{ id: string; name: string }>
> {
  if (!process.env.DATABASE_URL) {
    return [{ id: "preview-super-admin", name: "Super Admin (Preview)" }];
  }
  return db.user.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

export async function createBlogPost(
  input: BlogPostMutationInput,
  actorId: string
): Promise<BlogPostDto> {
  const conflict = await db.blogPost.findUnique({
    where: { slug: input.slug },
    select: { id: true },
  });
  if (conflict) {
    throw new Error(`An article with slug "${input.slug}" already exists.`);
  }

  const readingTime =
    input.readingTimeMinutes ?? calculateReadingTimeMinutes(input.content);
  const contentJson: StoredPostContentJson = {
    tiptapDoc: input.content,
    featuredImageUrl: input.featuredImageUrl,
    featuredImageAlt: input.featuredImageAlt,
    readingTimeMinutes: readingTime,
    scheduledAt: input.status === "SCHEDULED" ? (input.scheduledAt ?? null) : null,
  };

  const created = await db.$transaction(async (tx) => {
    let seoId: string | undefined;
    if (
      input.seo &&
      (input.seo.metaTitle ||
        input.seo.metaDescription ||
        input.seo.ogImageUrl ||
        input.seo.canonicalUrl ||
        input.seo.noIndex)
    ) {
      const seo = await tx.seoMetadata.create({
        data: {
          metaTitle: input.seo.metaTitle || null,
          metaDescription: input.seo.metaDescription || null,
          ogImageUrl: input.seo.ogImageUrl || null,
          canonicalUrl: input.seo.canonicalUrl || null,
          noIndex: input.seo.noIndex,
        },
      });
      seoId = seo.id;
    }

    const row = await tx.blogPost.create({
      data: {
        slug: input.slug,
        title: input.title,
        summary: input.excerpt,
        contentJson: contentJson as unknown as Prisma.InputJsonValue,
        status: input.status,
        isPlaceholder: false,
        authorId: input.authorId || actorId,
        seoId,
        publishedAt: input.status === "PUBLISHED" ? new Date() : null,
        categories: {
          create: input.categoryIds.map((categoryId) => ({ categoryId })),
        },
        tags: {
          create: input.tagIds.map((tagId) => ({ tagId })),
        },
      },
      include: {
        author: { select: { id: true, name: true } },
        featuredImage: { select: { url: true, altText: true } },
        seo: true,
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "post.create",
        entityType: "BlogPost",
        entityId: row.id,
        metadataJson: { slug: row.slug, title: row.title, status: row.status },
      },
    });

    return row;
  });

  revalidateBlogPaths(created.slug);
  return mapPostRow(created);
}

export async function updateBlogPost(
  id: string,
  input: BlogPostMutationInput,
  actorId: string
): Promise<BlogPostDto | null> {
  const existing = await db.blogPost.findUnique({
    where: { id },
    include: { seo: true },
  });
  if (!existing) return null;

  if (input.slug !== existing.slug) {
    const conflict = await db.blogPost.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (conflict) {
      throw new Error(`Another article already uses slug "${input.slug}".`);
    }
  }

  const readingTime =
    input.readingTimeMinutes ?? calculateReadingTimeMinutes(input.content);
  const contentJson: StoredPostContentJson = {
    tiptapDoc: input.content,
    featuredImageUrl: input.featuredImageUrl,
    featuredImageAlt: input.featuredImageAlt,
    readingTimeMinutes: readingTime,
    scheduledAt: input.status === "SCHEDULED" ? (input.scheduledAt ?? null) : null,
  };

  const updated = await db.$transaction(async (tx) => {
    let seoId = existing.seoId;
    if (input.seo) {
      if (seoId) {
        await tx.seoMetadata.update({
          where: { id: seoId },
          data: {
            metaTitle: input.seo.metaTitle || null,
            metaDescription: input.seo.metaDescription || null,
            ogImageUrl: input.seo.ogImageUrl || null,
            canonicalUrl: input.seo.canonicalUrl || null,
            noIndex: input.seo.noIndex,
          },
        });
      } else if (
        input.seo.metaTitle ||
        input.seo.metaDescription ||
        input.seo.ogImageUrl ||
        input.seo.canonicalUrl ||
        input.seo.noIndex
      ) {
        const seo = await tx.seoMetadata.create({
          data: {
            metaTitle: input.seo.metaTitle || null,
            metaDescription: input.seo.metaDescription || null,
            ogImageUrl: input.seo.ogImageUrl || null,
            canonicalUrl: input.seo.canonicalUrl || null,
            noIndex: input.seo.noIndex,
          },
        });
        seoId = seo.id;
      }
    }

    await tx.postCategory.deleteMany({ where: { postId: id } });
    await tx.postTag.deleteMany({ where: { postId: id } });

    const row = await tx.blogPost.update({
      where: { id },
      data: {
        slug: input.slug,
        title: input.title,
        summary: input.excerpt,
        contentJson: contentJson as unknown as Prisma.InputJsonValue,
        status: input.status,
        isPlaceholder: false,
        authorId: input.authorId || existing.authorId || actorId,
        seoId,
        publishedAt:
          input.status === "PUBLISHED"
            ? (existing.publishedAt ?? new Date())
            : existing.publishedAt,
        categories: {
          create: input.categoryIds.map((categoryId) => ({ categoryId })),
        },
        tags: {
          create: input.tagIds.map((tagId) => ({ tagId })),
        },
      },
      include: {
        author: { select: { id: true, name: true } },
        featuredImage: { select: { url: true, altText: true } },
        seo: true,
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "post.update",
        entityType: "BlogPost",
        entityId: row.id,
        metadataJson: { slug: row.slug, title: row.title, status: row.status },
      },
    });

    return row;
  });

  revalidateBlogPaths(existing.slug);
  if (updated.slug !== existing.slug) {
    revalidateBlogPaths(updated.slug);
  }
  return mapPostRow(updated);
}

export async function duplicateBlogPost(
  id: string,
  actorId: string
): Promise<BlogPostDto | null> {
  const source = await db.blogPost.findUnique({
    where: { id },
    include: { categories: true, tags: true },
  });
  if (!source) return null;

  let candidateSlug = `${source.slug}-copy`;
  let suffix = 2;
  while (
    await db.blogPost.findUnique({
      where: { slug: candidateSlug },
      select: { id: true },
    })
  ) {
    candidateSlug = `${source.slug}-copy-${suffix}`;
    suffix++;
  }

  const copy = await db.$transaction(async (tx) => {
    const row = await tx.blogPost.create({
      data: {
        slug: candidateSlug,
        title: `${source.title} (Copy)`,
        summary: source.summary,
        contentJson: source.contentJson as Prisma.InputJsonValue,
        status: "DRAFT",
        isPlaceholder: false,
        authorId: actorId,
        featuredImageId: source.featuredImageId,
        categories: {
          create: source.categories.map((c) => ({ categoryId: c.categoryId })),
        },
        tags: {
          create: source.tags.map((t) => ({ tagId: t.tagId })),
        },
      },
      include: {
        author: { select: { id: true, name: true } },
        featuredImage: { select: { url: true, altText: true } },
        seo: true,
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "post.duplicate",
        entityType: "BlogPost",
        entityId: row.id,
        metadataJson: { sourceId: id, slug: row.slug },
      },
    });

    return row;
  });

  revalidateBlogPaths();
  return mapPostRow(copy);
}

export async function manageBlogPostTrash(
  id: string,
  action: "trash" | "restore" | "delete",
  actorId: string
): Promise<boolean> {
  const existing = await db.blogPost.findUnique({ where: { id } });
  if (!existing) return false;

  await db.$transaction(async (tx) => {
    if (action === "delete") {
      await tx.blogPost.delete({ where: { id } });
    } else if (action === "trash") {
      await tx.blogPost.update({
        where: { id },
        data: { deletedAt: new Date(), status: "ARCHIVED" },
      });
    } else {
      await tx.blogPost.update({
        where: { id },
        data: { deletedAt: null, status: "DRAFT" },
      });
    }

    await tx.activityLog.create({
      data: {
        actorId,
        action: `post.${action}`,
        entityType: "BlogPost",
        entityId: existing.id,
        metadataJson: { slug: existing.slug },
      },
    });
  });

  revalidateBlogPaths(existing.slug);
  return true;
}

export async function listBlogCategories(): Promise<{
  categories: BlogCategoryDto[];
  dbConnected: boolean;
}> {
  if (!process.env.DATABASE_URL) {
    return {
      dbConnected: false,
      categories: Array.from(new Set(blogData.map((b) => b.category))).map(
        (name) => ({
          id: `static-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name,
          postCount: blogData.filter((b) => b.category === name).length,
        })
      ),
    };
  }

  const rows = await db.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return {
    dbConnected: true,
    categories: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      postCount: r._count.posts,
    })),
  };
}

export async function listBlogTags(): Promise<{
  tags: BlogTagDto[];
  dbConnected: boolean;
}> {
  if (!process.env.DATABASE_URL) {
    return { dbConnected: false, tags: [] };
  }

  const rows = await db.tag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return {
    dbConnected: true,
    tags: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      postCount: r._count.posts,
    })),
  };
}

/**
 * Public query for `/blog` listing.
 */
export async function getPublishedBlogPosts(): Promise<BlogPostDto[]> {
  if (!process.env.DATABASE_URL) {
    return mapStaticFallbackPosts();
  }

  try {
    const now = new Date();
    const rows = await db.blogPost.findMany({
      where: {
        deletedAt: null,
        OR: [
          { status: "PUBLISHED" },
          { status: "SCHEDULED", publishedAt: { lte: now } },
        ],
      },
      include: {
        author: { select: { id: true, name: true } },
        featuredImage: { select: { url: true, altText: true } },
        seo: true,
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    });

    if (rows.length === 0) {
      return mapStaticFallbackPosts();
    }

    return rows.map(mapPostRow);
  } catch {
    return mapStaticFallbackPosts();
  }
}

/**
 * Public query for `/blog/[slug]`.
 */
export async function getPublishedBlogPostBySlug(
  slug: string
): Promise<BlogPostDto | null> {
  const all = await getPublishedBlogPosts();
  return all.find((post) => post.slug === slug) ?? null;
}
