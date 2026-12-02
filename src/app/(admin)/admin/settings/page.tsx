import { AdminModuleView } from "@/components/admin/AdminModuleView";
import { siteConfig } from "@/lib/site-config";

export default function AdminSettingsRoute() {
  const rows = [
    {
      id: "brand-name",
      title: "Brand Name",
      subtitle: siteConfig.brand.fullName,
      badge: "General",
    },
    {
      id: "domain",
      title: "Primary Domain",
      subtitle: siteConfig.brand.domain,
      badge: "General",
    },
    {
      id: "logo",
      title: "Logo Asset",
      subtitle: siteConfig.brand.logoAssetPath ?? "Not configured",
      badge: "Branding",
    },
    ...siteConfig.footer.contactItems.map((item) => ({
      id: `contact-${item.label}`,
      title: `Contact ${item.label}`,
      subtitle: item.value,
      badge: item.isPlaceholder ? "CMS Placeholder" : "Configured",
    })),
  ];

  return (
    <AdminModuleView
      title="Global Settings & SEO"
      description="Manage brand identity, contact details, social URLs, and default SEO metadata."
      rows={rows}
      emptyMessage="No settings found."
      phaseNote="Backed by `SiteSetting` and `SeoMetadata` tables in `prisma/schema.prisma`."
    />
  );
}
