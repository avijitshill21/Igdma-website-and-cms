import { AdminShell } from "@/components/admin/AdminShell";
import { PagesManagerClient } from "@/components/admin/pages/PagesManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import { listAdminPages } from "@/server/services/pages-service";

export default async function AdminPagesRoute() {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const { dbConnected, pages, authors } = await listAdminPages();

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <PagesManagerClient
        initialPages={pages}
        authors={authors}
        dbConnected={dbConnected}
      />
    </AdminShell>
  );
}
