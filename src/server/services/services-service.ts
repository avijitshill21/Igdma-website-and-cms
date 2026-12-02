import type { ContentStatus, Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { servicesData } from "@/lib/services-data";
import { db } from "@/server/db";
import {
  createDefaultPricingTable,
  type ServiceMutationInput,
} from "@/server/validators/services";
import type {
  AdminServiceRecord,
  ServiceCardTheme,
  ServiceCategoryMeta,
  ServiceDetail,
  ServicePricingTable,
  ServiceSeoPayload,
} from "@/types/content";

interface StoredServiceDetails {
  keywords?: string[];
  included?: string[];
  benefits?: string[];
  process?: Array<{ step: string; title: string; detail: string }>;
  deliverables?: string[];
  idealFor?: string[];
  faqs?: Array<{ question: string; answer: string }>;
  detailedContent?: string;
  imageUrl?: string;
  imageAlt?: string;
  categoryMeta?: ServiceCategoryMeta;
  isFeatured?: boolean;
  relatedSlugs?: string[];
  pricingTable?: ServicePricingTable;
}

const VALID_THEMES = new Set<ServiceCardTheme>([
  "navy",
  "lavender",
  "sky",
  "neutral",
  "amber",
  "violet",
  "sage",
  "ice",
]);

function normalizeCardTheme(raw: string): ServiceCardTheme {
  return VALID_THEMES.has(raw as ServiceCardTheme)
    ? (raw as ServiceCardTheme)
    : "navy";
}

function buildDetailsJson(input: ServiceMutationInput): StoredServiceDetails {
  return {
    keywords: input.keywords,
    included: input.included,
    benefits: input.benefits,
    process: input.process,
    deliverables: input.deliverables,
    idealFor: input.idealFor,
    faqs: input.faqs,
    detailedContent: input.detailedContent,
    imageUrl: input.imageUrl,
    imageAlt: input.imageAlt,
    categoryMeta: input.categoryMeta ?? {
      name: input.category,
      description: "",
      icon: "Briefcase",
      imageUrl: "",
    },
    isFeatured: input.isFeatured,
    relatedSlugs: input.relatedSlugs,
    pricingTable: input.pricingTable ?? createDefaultPricingTable(),
  };
}

function mapRowToAdminService(row: {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  category: string;
  filterCategory: string;
  cardTheme: string;
  summary: string;
  overview: string;
  detailsJson: Prisma.JsonValue;
  status: ContentStatus;
  sortOrder: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  seo?: {
    metaTitle: string | null;
    metaDescription: string | null;
    ogImageUrl: string | null;
    canonicalUrl: string | null;
    noIndex: boolean;
  } | null;
}): AdminServiceRecord {
  const details =
    row.detailsJson && typeof row.detailsJson === "object"
      ? (row.detailsJson as StoredServiceDetails)
      : {};

  return {
    id: row.id,
    slug: row.slug,
    number: row.number,
    title: row.title,
    shortTitle: row.shortTitle,
    category: row.category,
    filterCategory: row.filterCategory,
    cardTheme: normalizeCardTheme(row.cardTheme),
    summary: row.summary,
    overview: row.overview,
    detailedContent: details.detailedContent ?? "",
    imageUrl: details.imageUrl ?? "",
    imageAlt: details.imageAlt ?? "",
    categoryMeta: details.categoryMeta ?? {
      name: row.category,
      description: "",
      icon: "Briefcase",
      imageUrl: "",
    },
    isFeatured: Boolean(details.isFeatured),
    relatedSlugs: Array.isArray(details.relatedSlugs) ? details.relatedSlugs : [],
    pricingTable: details.pricingTable ?? createDefaultPricingTable(),
    keywords: Array.isArray(details.keywords) ? details.keywords : [],
    included: Array.isArray(details.included) ? details.included : [],
    benefits: Array.isArray(details.benefits) ? details.benefits : [],
    process: Array.isArray(details.process) ? details.process : [],
    deliverables: Array.isArray(details.deliverables)
      ? details.deliverables
      : [],
    idealFor: Array.isArray(details.idealFor) ? details.idealFor : [],
    faqs: Array.isArray(details.faqs) ? details.faqs : [],
    status:
      row.status === "PUBLISHED" || row.status === "ARCHIVED"
        ? row.status
        : "DRAFT",
    sortOrder: row.sortOrder,
    deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    seo: {
      metaTitle: row.seo?.metaTitle ?? "",
      metaDescription: row.seo?.metaDescription ?? "",
      ogImageUrl: row.seo?.ogImageUrl ?? "",
      canonicalUrl: row.seo?.canonicalUrl ?? "",
      noIndex: row.seo?.noIndex ?? false,
    },
  };
}

function mapStaticFallbackServices(): AdminServiceRecord[] {
  return servicesData.map((item, idx) => ({
    ...item,
    id: `static-${item.slug}`,
    detailedContent: item.detailedContent ?? "",
    imageUrl: item.imageUrl ?? "",
    imageAlt: item.imageAlt ?? "",
    categoryMeta: item.categoryMeta ?? {
      name: item.category,
      description: "",
      icon: "Briefcase",
      imageUrl: "",
    },
    isFeatured: idx < 4,
    relatedSlugs: [],
    pricingTable: createDefaultPricingTable(),
    status: "PUBLISHED",
    sortOrder: idx,
    deletedAt: null,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
    seo: {
      metaTitle: item.title,
      metaDescription: item.summary,
      ogImageUrl: "",
      canonicalUrl: "",
      noIndex: false,
    },
  }));
}

function revalidateServicePaths(slug?: string) {
  try {
    revalidatePath("/services");
    revalidatePath("/admin/services");
    if (slug) {
      revalidatePath(`/services/${slug}`);
    }
  } catch {
    // No-op outside Next.js request lifecycle (e.g. unit scripts)
  }
}

export async function listAdminServices(filters?: {
  search?: string;
  status?: string;
  includeDeleted?: boolean;
}): Promise<{ services: AdminServiceRecord[]; dbConnected: boolean }> {
  const search = filters?.search?.trim().toLowerCase() ?? "";
  const statusFilter = filters?.status?.trim().toUpperCase() ?? "ALL";

  if (!process.env.DATABASE_URL) {
    const fallback = mapStaticFallbackServices().filter((s) => {
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (!search) return true;
      return (
        s.title.toLowerCase().includes(search) ||
        s.slug.toLowerCase().includes(search) ||
        s.category.toLowerCase().includes(search) ||
        s.summary.toLowerCase().includes(search)
      );
    });
    return { services: fallback, dbConnected: false };
  }

  const where: Prisma.ServiceWhereInput = {
    ...(filters?.includeDeleted ? {} : { deletedAt: null }),
    ...(statusFilter !== "ALL" &&
    (statusFilter === "DRAFT" ||
      statusFilter === "PUBLISHED" ||
      statusFilter === "ARCHIVED")
      ? { status: statusFilter }
      : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { slug: { contains: search } },
            { category: { contains: search } },
            { summary: { contains: search } },
          ],
        }
      : {}),
  };

  const rows = await db.service.findMany({
    where,
    include: { seo: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return {
    dbConnected: true,
    services: rows.map(mapRowToAdminService),
  };
}

export async function getAdminServiceById(
  id: string
): Promise<AdminServiceRecord | null> {
  if (!process.env.DATABASE_URL) {
    return (
      mapStaticFallbackServices().find(
        (s) => s.id === id || s.slug === id.replace(/^static-/, "")
      ) ?? null
    );
  }

  const row = await db.service.findUnique({
    where: { id },
    include: { seo: true },
  });

  return row ? mapRowToAdminService(row) : null;
}

export async function createCmsService(
  input: ServiceMutationInput,
  actorId: string
): Promise<AdminServiceRecord> {
  const existingSlug = await db.service.findUnique({
    where: { slug: input.slug },
    select: { id: true },
  });
  if (existingSlug) {
    throw new Error(`A service with slug "${input.slug}" already exists.`);
  }

  const maxOrder = await db.service.aggregate({
    _max: { sortOrder: true },
  });
  const nextSortOrder =
    typeof input.sortOrder === "number"
      ? input.sortOrder
      : (maxOrder._max.sortOrder ?? -1) + 1;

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

    const row = await tx.service.create({
      data: {
        slug: input.slug,
        number: input.number || String(nextSortOrder + 1).padStart(2, "0"),
        title: input.title,
        shortTitle: input.shortTitle,
        category: input.categoryMeta?.name || input.category,
        filterCategory: input.filterCategory || input.category,
        cardTheme: input.cardTheme,
        summary: input.summary,
        overview: input.overview,
        detailsJson: buildDetailsJson(input) as unknown as Prisma.InputJsonValue,
        status: input.status,
        sortOrder: nextSortOrder,
        seoId,
      },
      include: { seo: true },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "service.create",
        entityType: "Service",
        entityId: row.id,
        metadataJson: { slug: row.slug, title: row.title },
      },
    });

    return row;
  });

  revalidateServicePaths(created.slug);
  return mapRowToAdminService(created);
}

export async function updateCmsService(
  id: string,
  input: ServiceMutationInput,
  actorId: string
): Promise<AdminServiceRecord | null> {
  const existing = await db.service.findUnique({
    where: { id },
    include: { seo: true },
  });
  if (!existing) return null;

  if (input.slug !== existing.slug) {
    const conflict = await db.service.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (conflict) {
      throw new Error(`Another service already uses slug "${input.slug}".`);
    }
  }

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

    const row = await tx.service.update({
      where: { id },
      data: {
        slug: input.slug,
        number: input.number,
        title: input.title,
        shortTitle: input.shortTitle,
        category: input.categoryMeta?.name || input.category,
        filterCategory: input.filterCategory || input.category,
        cardTheme: input.cardTheme,
        summary: input.summary,
        overview: input.overview,
        detailsJson: buildDetailsJson(input) as unknown as Prisma.InputJsonValue,
        status: input.status,
        sortOrder:
          typeof input.sortOrder === "number"
            ? input.sortOrder
            : existing.sortOrder,
        seoId,
      },
      include: { seo: true },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: "service.update",
        entityType: "Service",
        entityId: row.id,
        metadataJson: { slug: row.slug, title: row.title, status: row.status },
      },
    });

    return row;
  });

  revalidateServicePaths(existing.slug);
  if (updated.slug !== existing.slug) {
    revalidateServicePaths(updated.slug);
  }

  return mapRowToAdminService(updated);
}

export async function updateCmsServiceStatus(
  id: string,
  status: ContentStatus,
  actorId: string
): Promise<AdminServiceRecord | null> {
  const existing = await db.service.findUnique({ where: { id } });
  if (!existing) return null;

  const updated = await db.$transaction(async (tx) => {
    const row = await tx.service.update({
      where: { id },
      data: { status, deletedAt: null },
      include: { seo: true },
    });

    await tx.activityLog.create({
      data: {
        actorId,
        action: `service.status.${status.toLowerCase()}`,
        entityType: "Service",
        entityId: row.id,
        metadataJson: { slug: row.slug, status },
      },
    });

    return row;
  });

  revalidateServicePaths(updated.slug);
  return mapRowToAdminService(updated);
}

export async function deleteCmsService(
  id: string,
  permanent: boolean,
  actorId: string
): Promise<boolean> {
  const existing = await db.service.findUnique({ where: { id } });
  if (!existing) return false;

  await db.$transaction(async (tx) => {
    if (permanent) {
      await tx.service.delete({ where: { id } });
    } else {
      await tx.service.update({
        where: { id },
        data: { deletedAt: new Date(), status: "ARCHIVED" },
      });
    }

    await tx.activityLog.create({
      data: {
        actorId,
        action: permanent ? "service.delete.permanent" : "service.archive",
        entityType: "Service",
        entityId: existing.id,
        metadataJson: { slug: existing.slug, title: existing.title },
      },
    });
  });

  revalidateServicePaths(existing.slug);
  return true;
}

export async function reorderCmsServices(
  orderedIds: string[],
  actorId: string
): Promise<void> {
  await db.$transaction(async (tx) => {
    for (let i = 0; i < orderedIds.length; i++) {
      await tx.service.update({
        where: { id: orderedIds[i] },
        data: {
          sortOrder: i,
          number: String(i + 1).padStart(2, "0"),
        },
      });
    }

    await tx.activityLog.create({
      data: {
        actorId,
        action: "service.reorder",
        entityType: "Service",
        metadataJson: { count: orderedIds.length },
      },
    });
  });

  revalidateServicePaths();
}

/**
 * Public query for `/services` overview: reads published services from MySQL when configured,
 * falling back cleanly to `servicesData` if DB is not connected or empty.
 */
export async function getPublishedServices(): Promise<ServiceDetail[]> {
  if (!process.env.DATABASE_URL) {
    return servicesData;
  }

  try {
    const rows = await db.service.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      include: { seo: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    if (rows.length === 0) {
      return servicesData;
    }

    return rows.map(mapRowToAdminService);
  } catch {
    return servicesData;
  }
}

export interface PublishedServiceDetailResult {
  service: ServiceDetail;
  seo: ServiceSeoPayload;
  relatedServices: ServiceDetail[];
}

/**
 * Public query for `/services/[slug]`.
 */
export async function getPublishedServiceBySlug(
  slug: string
): Promise<PublishedServiceDetailResult | null> {
  const allServices = await getPublishedServices();
  const matched = allServices.find((item) => item.slug === slug);
  if (!matched) return null;

  const adminMatched = matched as Partial<AdminServiceRecord>;
  const seo: ServiceSeoPayload = adminMatched.seo ?? {
    metaTitle: matched.title,
    metaDescription: matched.summary,
    ogImageUrl: matched.imageUrl ?? "",
    canonicalUrl: "",
    noIndex: false,
  };

  let relatedServices: ServiceDetail[] = [];
  if (matched.relatedSlugs && matched.relatedSlugs.length > 0) {
    relatedServices = matched.relatedSlugs
      .map((relSlug) => allServices.find((s) => s.slug === relSlug))
      .filter((s): s is ServiceDetail => Boolean(s && s.slug !== matched.slug));
  }

  if (relatedServices.length === 0) {
    relatedServices = allServices
      .filter((item) => item.slug !== matched.slug)
      .slice(0, 3);
  }

  return { service: matched, seo, relatedServices };
}
