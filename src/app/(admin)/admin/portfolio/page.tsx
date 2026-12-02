import { AdminModuleView } from "@/components/admin/AdminModuleView";
import { portfolioData } from "@/lib/portfolio-data";

export default function AdminPortfolioRoute() {
  return (
    <AdminModuleView
      title="Portfolio & Case Studies"
      description="Manage project showcases and verified client case studies."
      rows={portfolioData.map((p) => ({
        id: p.slug,
        title: p.title,
        subtitle: p.summary,
        badge: p.isPlaceholder ? "Sample Placeholder" : "Published",
        href: `/portfolio/${p.slug}`,
      }))}
      emptyMessage="No portfolio items yet."
      phaseNote="Replace sample placeholders with verified case studies through the CMS Portfolio editor."
    />
  );
}
