import { AdminShell } from "@/components/admin/AdminShell";
import { TaxonomyManagerClient } from "@/components/admin/blog/TaxonomyManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import { listBlogTags } from "@/server/services/blog-service";

export default async function AdminTagsRoute() {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const { tags, dbConnected } = await listBlogTags();

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <TaxonomyManagerClient
        kind="tags"
        title="Blog Tags"
        description="Create and manage topic tags for blog articles."
        initialItems={tags}
        dbConnected={dbConnected}
      />
    </AdminShell>
  );
}
