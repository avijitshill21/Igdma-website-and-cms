import { AdminShell } from "@/components/admin/AdminShell";
import { FooterManagerClient } from "@/components/admin/navigation/FooterManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import { getFooterSettings } from "@/server/services/navigation-service";

export default async function AdminFooterRoute() {
  const [{ user, isPreviewMode }, { settings, dbConnected }] =
    await Promise.all([getAdminAccessContext(), getFooterSettings()]);

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <FooterManagerClient
        initialSettings={settings}
        dbConnected={dbConnected}
      />
    </AdminShell>
  );
}
