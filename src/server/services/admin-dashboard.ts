import { blogData } from "@/lib/blog-data";
import { portfolioData } from "@/lib/portfolio-data";
import { servicesData } from "@/lib/services-data";
import { hasPermission } from "@/server/auth/guards";
import type { AuthenticatedAdmin } from "@/server/auth/session";
import { checkDatabaseConnection, db } from "@/server/db";

export interface DashboardStatItem {
  id: string;
  label: string;
  value: number;
  detail: string;
  href: string;
}

export interface ActivityFeedItem {
  id: string;
  action: string;
  entityType: string;
  actorName: string;
  createdAtLabel: string;
}

export interface ContentBreakdownItem {
  label: string;
  published: number;
  draft: number;
  archived: number;
  total: number;
}

export interface InquiryPipelineItem {
  status: string;
  label: string;
  count: number;
}

export interface RecentContentItem {
  id: string;
  title: string;
  type: "Page" | "Blog Post" | "Service" | "Portfolio";
  status: string;
  updatedAt: string;
  href: string;
}

export interface AdminDashboardData {
  dbConnected: boolean;
  dbConfigured: boolean;
  dbLatencyMs?: number;
  dbMessage: string;
  queryError?: string;
  permissions: {
    canViewPages: boolean;
    canViewBlog: boolean;
    canViewServices: boolean;
    canViewPortfolio: boolean;
    canViewCrm: boolean;
    canViewActivity: boolean;
  };
  overviewStats: DashboardStatItem[];
  contentBreakdown: ContentBreakdownItem[];
  inquiryPipeline: InquiryPipelineItem[];
  recentContent: RecentContentItem[];
  recentActivity: ActivityFeedItem[];
}

/**
 * Aggregates real database counts, recently updated content, inquiry summary,
 * and activity logs, filtered strictly by the signed-in user's RBAC permissions.
 */
export async function getAdminDashboardData(
  user: AuthenticatedAdmin
): Promise<AdminDashboardData> {
  const canViewPages = hasPermission(user, "pages:read");
  const canViewBlog =
    hasPermission(user, "blog:edit") || hasPermission(user, "blog:publish");
  const canViewServices = hasPermission(user, "services:manage");
  const canViewPortfolio = hasPermission(user, "portfolio:manage");
  const canViewCrm = hasPermission(user, "crm:manage");
  const canViewActivity = hasPermission(user, "activity:read");

  const permissions = {
    canViewPages,
    canViewBlog,
    canViewServices,
    canViewPortfolio,
    canViewCrm,
    canViewActivity,
  };

  const health = await checkDatabaseConnection();

  if (!health.connected) {
    const overviewStats: DashboardStatItem[] = [];
    const contentBreakdown: ContentBreakdownItem[] = [];

    if (canViewPages) {
      overviewStats.push(
        {
          id: "total-pages",
          label: "Total Pages",
          value: 0,
          detail: "Connect MySQL to manage custom pages",
          href: "/admin/pages",
        },
        {
          id: "published-pages",
          label: "Published Pages",
          value: 0,
          detail: "Live CMS pages",
          href: "/admin/pages",
        },
        {
          id: "draft-pages",
          label: "Draft Pages",
          value: 0,
          detail: "Unpublished drafts",
          href: "/admin/pages",
        }
      );
    }

    if (canViewBlog) {
      overviewStats.push({
        id: "blog",
        label: "Blog Posts",
        value: blogData.length,
        detail: "Static placeholders (DB offline)",
        href: "/admin/blog",
      });
      contentBreakdown.push({
        label: "Blog Posts",
        published: 0,
        draft: blogData.length,
        archived: 0,
        total: blogData.length,
      });
    }

    if (canViewServices) {
      overviewStats.push({
        id: "services",
        label: "Published Services",
        value: servicesData.length,
        detail: "Seed-ready core services",
        href: "/admin/services",
      });
      contentBreakdown.push({
        label: "Services",
        published: servicesData.length,
        draft: 0,
        archived: 0,
        total: servicesData.length,
      });
    }

    if (canViewPortfolio) {
      overviewStats.push({
        id: "portfolio",
        label: "Portfolio Projects",
        value: portfolioData.length,
        detail: "Sample placeholder slots",
        href: "/admin/portfolio",
      });
      contentBreakdown.push({
        label: "Portfolio",
        published: 0,
        draft: portfolioData.length,
        archived: 0,
        total: portfolioData.length,
      });
    }

    if (canViewCrm) {
      overviewStats.push(
        {
          id: "new-inquiries",
          label: "New Inquiries",
          value: 0,
          detail: "Connect MySQL to capture leads",
          href: "/admin/crm",
        },
        {
          id: "unread-inquiries",
          label: "Unread Inquiries",
          value: 0,
          detail: "Inquiries without staff notes",
          href: "/admin/crm",
        }
      );
    }

    return {
      dbConnected: false,
      dbConfigured: health.configured,
      dbMessage: health.message,
      permissions,
      overviewStats,
      contentBreakdown,
      inquiryPipeline: canViewCrm
        ? [
            { status: "NEW", label: "New", count: 0 },
            { status: "IN_REVIEW", label: "In Review", count: 0 },
            { status: "CONTACTED", label: "Contacted", count: 0 },
            { status: "ARCHIVED", label: "Archived", count: 0 },
          ]
        : [],
      recentContent: [],
      recentActivity: [],
    };
  }

  try {
    const [
      pagesPublished,
      pagesDraft,
      pagesArchived,
      servicesPublished,
      servicesDraft,
      portfolioPublished,
      portfolioDraft,
      postsPublished,
      postsDraft,
      postsArchived,
      inquiriesNew,
      inquiriesUnread,
      inquiriesInReview,
      inquiriesContacted,
      inquiriesArchived,
      recentPages,
      recentPosts,
      recentServices,
      recentPortfolio,
      logs,
    ] = await Promise.all([
      canViewPages
        ? db.page.count({ where: { deletedAt: null, status: "PUBLISHED" } })
        : 0,
      canViewPages
        ? db.page.count({ where: { deletedAt: null, status: "DRAFT" } })
        : 0,
      canViewPages
        ? db.page.count({ where: { deletedAt: null, status: "ARCHIVED" } })
        : 0,
      canViewServices
        ? db.service.count({ where: { deletedAt: null, status: "PUBLISHED" } })
        : 0,
      canViewServices
        ? db.service.count({ where: { deletedAt: null, status: "DRAFT" } })
        : 0,
      canViewPortfolio
        ? db.portfolioItem.count({
            where: { deletedAt: null, status: "PUBLISHED" },
          })
        : 0,
      canViewPortfolio
        ? db.portfolioItem.count({
            where: { deletedAt: null, status: "DRAFT" },
          })
        : 0,
      canViewBlog
        ? db.blogPost.count({ where: { deletedAt: null, status: "PUBLISHED" } })
        : 0,
      canViewBlog
        ? db.blogPost.count({ where: { deletedAt: null, status: "DRAFT" } })
        : 0,
      canViewBlog
        ? db.blogPost.count({ where: { deletedAt: null, status: "ARCHIVED" } })
        : 0,
      canViewCrm
        ? db.contactInquiry.count({ where: { deletedAt: null, status: "NEW" } })
        : 0,
      canViewCrm
        ? db.contactInquiry.count({
            where: { deletedAt: null, status: "NEW", notes: { none: {} } },
          })
        : 0,
      canViewCrm
        ? db.contactInquiry.count({
            where: { deletedAt: null, status: "IN_REVIEW" },
          })
        : 0,
      canViewCrm
        ? db.contactInquiry.count({
            where: { deletedAt: null, status: "CONTACTED" },
          })
        : 0,
      canViewCrm
        ? db.contactInquiry.count({
            where: { deletedAt: null, status: "ARCHIVED" },
          })
        : 0,
      canViewPages
        ? db.page.findMany({
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            take: 5,
            select: { id: true, title: true, status: true, updatedAt: true },
          })
        : [],
      canViewBlog
        ? db.blogPost.findMany({
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            take: 5,
            select: { id: true, title: true, status: true, updatedAt: true },
          })
        : [],
      canViewServices
        ? db.service.findMany({
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            take: 5,
            select: { id: true, title: true, status: true, updatedAt: true },
          })
        : [],
      canViewPortfolio
        ? db.portfolioItem.findMany({
            where: { deletedAt: null },
            orderBy: { updatedAt: "desc" },
            take: 5,
            select: { id: true, title: true, status: true, updatedAt: true },
          })
        : [],
      canViewActivity
        ? db.activityLog.findMany({
            take: 8,
            orderBy: { createdAt: "desc" },
            include: { actor: { select: { name: true } } },
          })
        : [],
    ]);

    const totalPages = pagesPublished + pagesDraft + pagesArchived;
    const totalServices = servicesPublished + servicesDraft;
    const totalPortfolio = portfolioPublished + portfolioDraft;
    const totalPosts = postsPublished + postsDraft + postsArchived;

    const overviewStats: DashboardStatItem[] = [];
    const contentBreakdown: ContentBreakdownItem[] = [];

    if (canViewPages) {
      overviewStats.push(
        {
          id: "total-pages",
          label: "Total Pages",
          value: totalPages,
          detail: "All non-deleted CMS pages",
          href: "/admin/pages",
        },
        {
          id: "published-pages",
          label: "Published Pages",
          value: pagesPublished,
          detail: "Live on public site",
          href: "/admin/pages",
        },
        {
          id: "draft-pages",
          label: "Draft Pages",
          value: pagesDraft,
          detail: "Awaiting publication",
          href: "/admin/pages",
        }
      );
      contentBreakdown.push({
        label: "Pages",
        published: pagesPublished,
        draft: pagesDraft,
        archived: pagesArchived,
        total: totalPages,
      });
    }

    if (canViewBlog) {
      overviewStats.push({
        id: "blog",
        label: "Blog Posts",
        value: totalPosts,
        detail: `${postsPublished} published • ${postsDraft} draft`,
        href: "/admin/blog",
      });
      contentBreakdown.push({
        label: "Blog Posts",
        published: postsPublished,
        draft: postsDraft,
        archived: postsArchived,
        total: totalPosts,
      });
    }

    if (canViewServices) {
      overviewStats.push({
        id: "services",
        label: "Published Services",
        value: servicesPublished,
        detail: `${totalServices} total services`,
        href: "/admin/services",
      });
      contentBreakdown.push({
        label: "Services",
        published: servicesPublished,
        draft: servicesDraft,
        archived: 0,
        total: totalServices,
      });
    }

    if (canViewPortfolio) {
      overviewStats.push({
        id: "portfolio",
        label: "Portfolio Projects",
        value: totalPortfolio,
        detail: `${portfolioPublished} published`,
        href: "/admin/portfolio",
      });
      contentBreakdown.push({
        label: "Portfolio",
        published: portfolioPublished,
        draft: portfolioDraft,
        archived: 0,
        total: totalPortfolio,
      });
    }

    if (canViewCrm) {
      overviewStats.push(
        {
          id: "new-inquiries",
          label: "New Inquiries",
          value: inquiriesNew,
          detail: "Status: NEW",
          href: "/admin/crm",
        },
        {
          id: "unread-inquiries",
          label: "Unread Inquiries",
          value: inquiriesUnread,
          detail: "New with no staff notes",
          href: "/admin/crm",
        }
      );
    }

    const recentContent: RecentContentItem[] = [
      ...recentPages.map((p) => ({
        id: `page-${p.id}`,
        title: p.title,
        type: "Page" as const,
        status: p.status,
        updatedAt: p.updatedAt.toISOString(),
        href: `/admin/pages/${p.id}`,
      })),
      ...recentPosts.map((p) => ({
        id: `post-${p.id}`,
        title: p.title,
        type: "Blog Post" as const,
        status: p.status,
        updatedAt: p.updatedAt.toISOString(),
        href: "/admin/blog",
      })),
      ...recentServices.map((s) => ({
        id: `service-${s.id}`,
        title: s.title,
        type: "Service" as const,
        status: s.status,
        updatedAt: s.updatedAt.toISOString(),
        href: "/admin/services",
      })),
      ...recentPortfolio.map((item) => ({
        id: `portfolio-${item.id}`,
        title: item.title,
        type: "Portfolio" as const,
        status: item.status,
        updatedAt: item.updatedAt.toISOString(),
        href: "/admin/portfolio",
      })),
    ]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 8);

    return {
      dbConnected: true,
      dbConfigured: true,
      dbLatencyMs: health.latencyMs,
      dbMessage: health.message,
      permissions,
      overviewStats,
      contentBreakdown,
      inquiryPipeline: canViewCrm
        ? [
            { status: "NEW", label: "New", count: inquiriesNew },
            { status: "IN_REVIEW", label: "In Review", count: inquiriesInReview },
            { status: "CONTACTED", label: "Contacted", count: inquiriesContacted },
            { status: "ARCHIVED", label: "Archived", count: inquiriesArchived },
          ]
        : [],
      recentContent,
      recentActivity: logs.map((log) => ({
        id: log.id,
        action: log.action,
        entityType: log.entityType,
        actorName: log.actor?.name ?? "System",
        createdAtLabel: log.createdAt.toISOString(),
      })),
    };
  } catch {
    return {
      dbConnected: false,
      dbConfigured: true,
      dbMessage: "Database query error.",
      queryError:
        "Unable to load live dashboard metrics. Verify migrations are applied (`npx prisma migrate deploy`).",
      permissions,
      overviewStats: [],
      contentBreakdown: [],
      inquiryPipeline: [],
      recentContent: [],
      recentActivity: [],
    };
  }
}
