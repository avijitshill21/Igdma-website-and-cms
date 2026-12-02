import { MenuLocation, type Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { siteConfig } from "@/lib/site-config";
import { db } from "@/server/db";
import {
  footerSettingsSchema,
  navigationSettingsSchema,
} from "@/server/validators/navigation";
import type {
  FooterSettingsPayload,
  ManagedMenu,
  NavigationSettingsPayload,
  NavMenuItem,
} from "@/types/navigation";

const NAV_SETTING_KEY = "navigation_config";
const FOOTER_SETTING_KEY = "footer_config";

export function createDefaultNavigationSettings(): NavigationSettingsPayload {
  const headerItems: NavMenuItem[] = [
    {
      id: "nav-home",
      label: "Home",
      href: "/",
      linkType: "internal",
      openInNewTab: false,
      isVisible: true,
      children: [],
    },
    {
      id: "nav-services",
      label: "Services",
      href: "/services",
      linkType: "internal",
      openInNewTab: false,
      isVisible: true,
      children: siteConfig.navigation.services.map((s) => ({
        id: `nav-svc-${s.id}`,
        label: s.label,
        href: s.href,
        linkType: "internal" as const,
        openInNewTab: false,
        isVisible: true,
        description: s.description,
        children: [],
      })),
    },
    ...siteConfig.navigation.primary.slice(1).map((item, idx) => ({
      id: `nav-primary-${idx}`,
      label: item.label,
      href: item.href,
      linkType: "internal" as const,
      openInNewTab: false,
      isVisible: true,
      children: [],
    })),
  ];

  const footerItems: NavMenuItem[] = siteConfig.footer.companyLinks.map(
    (item, idx) => ({
      id: `nav-footer-${idx}`,
      label: item.label,
      href: item.href,
      linkType: "internal" as const,
      openInNewTab: false,
      isVisible: true,
      children: [],
    })
  );

  return {
    activeHeaderMenuId: "menu-header-main",
    activeFooterMenuId: "menu-footer-main",
    headerCta: {
      label: siteConfig.navigation.cta.label,
      href: siteConfig.navigation.cta.href,
      openInNewTab: false,
    },
    menus: [
      {
        id: "menu-header-main",
        name: "Primary Header Menu",
        location: "header",
        isActive: true,
        items: headerItems,
        updatedAt: new Date(0).toISOString(),
      },
      {
        id: "menu-footer-main",
        name: "Primary Footer Menu",
        location: "footer",
        isActive: true,
        items: footerItems,
        updatedAt: new Date(0).toISOString(),
      },
    ],
  };
}

export function createDefaultFooterSettings(): FooterSettingsPayload {
  return {
    brandDescription: siteConfig.brand.description,
    columns: [
      {
        id: "col-services",
        heading: "Services",
        description: "",
        links: siteConfig.navigation.services.map((s) => ({
          id: `f-svc-${s.id}`,
          label: s.label,
          href: s.href,
          openInNewTab: false,
          isVisible: true,
        })),
      },
      {
        id: "col-company",
        heading: "Company",
        description: "",
        links: siteConfig.footer.companyLinks.map((c, idx) => ({
          id: `f-comp-${idx}`,
          label: c.label,
          href: c.href,
          openInNewTab: false,
          isVisible: true,
        })),
      },
    ],
    socialLinks: siteConfig.footer.socialLinks.map((s, idx) => ({
      id: `f-soc-${idx}`,
      platform: s.platform as FooterSettingsPayload["socialLinks"][number]["platform"],
      href: s.href ?? "",
      ariaLabel: s.ariaLabel,
      isVisible: true,
    })),
    contactItems: siteConfig.footer.contactItems.map((c, idx) => ({
      id: `f-contact-${idx}`,
      label: c.label,
      value: c.value,
      isPlaceholder: c.isPlaceholder,
    })),
    cta: {
      enabled: true,
      heading: "Contact",
      description: "",
      label: siteConfig.navigation.cta.label,
      href: siteConfig.navigation.cta.href,
      openInNewTab: false,
    },
    copyrightText: `© 2026 ${siteConfig.brand.fullName}. All rights reserved.`,
    legalLinks: siteConfig.footer.legalLinks.map((l, idx) => ({
      id: `f-legal-${idx}`,
      label: l.label,
      href: l.href,
      openInNewTab: false,
      isVisible: true,
    })),
  };
}

export async function getNavigationSettings(): Promise<{
  settings: NavigationSettingsPayload;
  dbConnected: boolean;
}> {
  const defaults = createDefaultNavigationSettings();
  if (!process.env.DATABASE_URL) {
    return { settings: defaults, dbConnected: false };
  }

  try {
    const row = await db.siteSetting.findUnique({
      where: { key: NAV_SETTING_KEY },
    });
    if (!row) {
      return { settings: defaults, dbConnected: true };
    }
    const parsed = navigationSettingsSchema.safeParse(row.valueJson);
    if (!parsed.success) {
      return { settings: defaults, dbConnected: true };
    }
    return { settings: parsed.data, dbConnected: true };
  } catch {
    return { settings: defaults, dbConnected: false };
  }
}

async function syncMenuItemsToRelationalTables(
  tx: Prisma.TransactionClient,
  location: MenuLocation,
  title: string,
  items: NavMenuItem[]
) {
  const menu = await tx.menu.upsert({
    where: { location },
    update: { title },
    create: { location, title },
  });

  await tx.menuItem.deleteMany({ where: { menuId: menu.id } });

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const parent = await tx.menuItem.create({
      data: {
        menuId: menu.id,
        label: item.label,
        href: item.href,
        sortOrder: i,
        isVisible: item.isVisible,
      },
    });

    for (let j = 0; j < item.children.length; j++) {
      const child = item.children[j];
      await tx.menuItem.create({
        data: {
          menuId: menu.id,
          parentId: parent.id,
          label: child.label,
          href: child.href,
          sortOrder: j,
          isVisible: child.isVisible,
        },
      });
    }
  }
}

export async function saveNavigationSettings(
  payload: NavigationSettingsPayload,
  actorId: string
): Promise<NavigationSettingsPayload> {
  const normalized: NavigationSettingsPayload = {
    ...payload,
    menus: payload.menus.map((m) => ({
      ...m,
      isActive:
        m.id === payload.activeHeaderMenuId ||
        m.id === payload.activeFooterMenuId,
      updatedAt: new Date().toISOString(),
    })),
  };

  await db.$transaction(async (tx) => {
    await tx.siteSetting.upsert({
      where: { key: NAV_SETTING_KEY },
      update: {
        groupName: "navigation",
        valueJson: normalized as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: NAV_SETTING_KEY,
        groupName: "navigation",
        valueJson: normalized as unknown as Prisma.InputJsonValue,
      },
    });

    const headerMenu = normalized.menus.find(
      (m) => m.id === normalized.activeHeaderMenuId
    );
    if (headerMenu) {
      await syncMenuItemsToRelationalTables(
        tx,
        MenuLocation.HEADER_PRIMARY,
        headerMenu.name,
        headerMenu.items
      );
    }

    const footerMenu = normalized.menus.find(
      (m) => m.id === normalized.activeFooterMenuId
    );
    if (footerMenu) {
      await syncMenuItemsToRelationalTables(
        tx,
        MenuLocation.FOOTER_COMPANY,
        footerMenu.name,
        footerMenu.items
      );
    }

    await tx.activityLog.create({
      data: {
        actorId,
        action: "navigation.update",
        entityType: "SiteSetting",
        entityId: NAV_SETTING_KEY,
        metadataJson: { menuCount: normalized.menus.length },
      },
    });
  });

  try {
    revalidatePath("/", "layout");
    revalidatePath("/admin/menus");
  } catch {
    // No-op outside Next.js request context
  }

  return normalized;
}

export async function getFooterSettings(): Promise<{
  settings: FooterSettingsPayload;
  dbConnected: boolean;
}> {
  const defaults = createDefaultFooterSettings();
  if (!process.env.DATABASE_URL) {
    return { settings: defaults, dbConnected: false };
  }

  try {
    const row = await db.siteSetting.findUnique({
      where: { key: FOOTER_SETTING_KEY },
    });
    if (!row) {
      return { settings: defaults, dbConnected: true };
    }
    const parsed = footerSettingsSchema.safeParse(row.valueJson);
    if (!parsed.success) {
      return { settings: defaults, dbConnected: true };
    }
    return { settings: parsed.data, dbConnected: true };
  } catch {
    return { settings: defaults, dbConnected: false };
  }
}

export async function saveFooterSettings(
  payload: FooterSettingsPayload,
  actorId: string
): Promise<FooterSettingsPayload> {
  await db.$transaction(async (tx) => {
    await tx.siteSetting.upsert({
      where: { key: FOOTER_SETTING_KEY },
      update: {
        groupName: "footer",
        valueJson: payload as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: FOOTER_SETTING_KEY,
        groupName: "footer",
        valueJson: payload as unknown as Prisma.InputJsonValue,
      },
    });

    const legalMenu = await tx.menu.upsert({
      where: { location: MenuLocation.FOOTER_LEGAL },
      update: { title: "Footer Legal Links" },
      create: {
        location: MenuLocation.FOOTER_LEGAL,
        title: "Footer Legal Links",
      },
    });
    await tx.menuItem.deleteMany({ where: { menuId: legalMenu.id } });
    for (let i = 0; i < payload.legalLinks.length; i++) {
      const link = payload.legalLinks[i];
      await tx.menuItem.create({
        data: {
          menuId: legalMenu.id,
          label: link.label,
          href: link.href,
          sortOrder: i,
          isVisible: link.isVisible,
        },
      });
    }

    await tx.activityLog.create({
      data: {
        actorId,
        action: "footer.update",
        entityType: "SiteSetting",
        entityId: FOOTER_SETTING_KEY,
        metadataJson: { columnCount: payload.columns.length },
      },
    });
  });

  try {
    revalidatePath("/", "layout");
    revalidatePath("/admin/footer");
  } catch {
    // No-op outside Next.js request context
  }

  return payload;
}

export async function listInternalPageTargets(): Promise<
  Array<{ label: string; href: string }>
> {
  const corePages = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
    ...siteConfig.navigation.services.map((s) => ({
      label: `Service: ${s.label}`,
      href: s.href,
    })),
  ];

  if (!process.env.DATABASE_URL) {
    return corePages;
  }

  try {
    const cmsPages = await db.page.findMany({
      where: { deletedAt: null },
      select: { title: true, slug: true },
      orderBy: { title: "asc" },
      take: 50,
    });
    const dynamic = cmsPages.map((p) => ({
      label: `CMS Page: ${p.title}`,
      href: `/${p.slug}`,
    }));
    return [...corePages, ...dynamic];
  } catch {
    return corePages;
  }
}

export function resolveActiveHeaderMenu(
  nav: NavigationSettingsPayload
): ManagedMenu {
  return (
    nav.menus.find((m) => m.id === nav.activeHeaderMenuId) ??
    nav.menus.find((m) => m.location === "header") ??
    nav.menus[0]
  );
}

export function resolveActiveFooterMenu(
  nav: NavigationSettingsPayload
): ManagedMenu | undefined {
  return (
    nav.menus.find((m) => m.id === nav.activeFooterMenuId) ??
    nav.menus.find((m) => m.location === "footer")
  );
}
