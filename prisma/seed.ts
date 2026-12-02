import { PrismaClient, ContentStatus, MenuLocation } from "@prisma/client";
import { servicesData } from "../src/lib/services-data";
import { portfolioData } from "../src/lib/portfolio-data";
import { blogData } from "../src/lib/blog-data";
import { siteConfig } from "../src/lib/site-config";

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: "pages:read", description: "View CMS pages and blocks" },
  { key: "pages:edit", description: "Edit CMS pages and blocks" },
  { key: "pages:publish", description: "Publish or archive CMS pages" },
  { key: "services:manage", description: "Manage service offerings" },
  { key: "portfolio:manage", description: "Manage portfolio case studies" },
  { key: "blog:edit", description: "Create and edit blog posts" },
  { key: "blog:publish", description: "Publish or archive blog posts" },
  { key: "media:upload", description: "Upload and manage media assets" },
  { key: "menus:manage", description: "Manage header and footer menus" },
  { key: "settings:manage", description: "Manage global site settings" },
  { key: "crm:manage", description: "View and manage contact inquiries" },
  { key: "users:manage", description: "Manage staff users and RBAC roles" },
  { key: "activity:read", description: "View audit logs and revisions" },
] as const;

const ROLES: Record<string, readonly string[]> = {
  SUPER_ADMIN: PERMISSIONS.map((p) => p.key),
  ADMIN: PERMISSIONS.filter((p) => p.key !== "users:manage").map((p) => p.key),
  EDITOR: [
    "pages:read",
    "pages:edit",
    "pages:publish",
    "services:manage",
    "portfolio:manage",
    "blog:edit",
    "blog:publish",
    "media:upload",
  ],
  AUTHOR: ["blog:edit", "media:upload"],
  CRM_MANAGER: ["crm:manage"],
};

async function main() {
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: { description: perm.description },
      create: { key: perm.key, description: perm.description },
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const permissionMap = new Map(allPermissions.map((p) => [p.key, p.id]));

  for (const [roleName, permKeys] of Object.entries(ROLES)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, description: `IGDMA ${roleName} role` },
    });

    for (const key of permKeys) {
      const permissionId = permissionMap.get(key);
      if (!permissionId) continue;

      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  for (const [index, service] of servicesData.entries()) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        number: service.number,
        title: service.title,
        shortTitle: service.shortTitle,
        category: service.category,
        filterCategory: service.filterCategory,
        cardTheme: service.cardTheme,
        summary: service.summary,
        overview: service.overview,
        sortOrder: index + 1,
        detailsJson: {
          keywords: service.keywords,
          included: service.included,
          benefits: service.benefits,
          process: service.process,
          deliverables: service.deliverables,
          idealFor: service.idealFor,
          faqs: service.faqs,
        },
      },
      create: {
        slug: service.slug,
        number: service.number,
        title: service.title,
        shortTitle: service.shortTitle,
        category: service.category,
        filterCategory: service.filterCategory,
        cardTheme: service.cardTheme,
        summary: service.summary,
        overview: service.overview,
        status: ContentStatus.PUBLISHED,
        sortOrder: index + 1,
        detailsJson: {
          keywords: service.keywords,
          included: service.included,
          benefits: service.benefits,
          process: service.process,
          deliverables: service.deliverables,
          idealFor: service.idealFor,
          faqs: service.faqs,
        },
      },
    });
  }

  for (const item of portfolioData) {
    await prisma.portfolioItem.upsert({
      where: { slug: item.slug },
      update: {
        slotLabel: item.slotLabel,
        title: item.title,
        category: item.category,
        summary: item.summary,
        challenge: item.challenge,
        approach: item.approach,
        deliverables: item.deliverables,
        isPlaceholder: item.isPlaceholder,
      },
      create: {
        slug: item.slug,
        slotLabel: item.slotLabel,
        title: item.title,
        category: item.category,
        summary: item.summary,
        challenge: item.challenge,
        approach: item.approach,
        deliverables: item.deliverables,
        isPlaceholder: item.isPlaceholder,
        status: ContentStatus.PUBLISHED,
      },
    });
  }

  for (const post of blogData) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        summary: post.summary,
        contentJson: { sections: post.sections },
        isPlaceholder: post.isPlaceholder,
      },
      create: {
        slug: post.slug,
        title: post.title,
        summary: post.summary,
        contentJson: { sections: post.sections },
        isPlaceholder: post.isPlaceholder,
        status: ContentStatus.PUBLISHED,
      },
    });
  }

  await prisma.siteSetting.upsert({
    where: { key: "brand" },
    update: { groupName: "general", valueJson: siteConfig.brand },
    create: {
      key: "brand",
      groupName: "general",
      valueJson: siteConfig.brand,
    },
  });

  await prisma.menu.upsert({
    where: { location: MenuLocation.HEADER_PRIMARY },
    update: { title: "Header Primary Navigation" },
    create: {
      location: MenuLocation.HEADER_PRIMARY,
      title: "Header Primary Navigation",
    },
  });
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
