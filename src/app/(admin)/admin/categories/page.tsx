import { AdminShell } from "@/components/admin/AdminShell";
import { TaxonomyManagerClient } from "@/components/admin/blog/TaxonomyManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import { listBlogCategories } from "@/server/services/blog-service";

export default async function AdminCategoriesRoute() {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const { categories, dbConnected } = await listBlogCategories();

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <TaxonomyManagerClient
        kind="categories"
        title="Blog Categories"
        description="Organize IGDMA blog posts into clean, filterable editorial categories."
        initialItems={categories}
        dbConnected={dbConnected}
      />
    </AdminShell>
  );
}
