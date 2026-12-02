import { AdminShell } from "@/components/admin/AdminShell";
import { MenusManagerClient } from "@/components/admin/navigation/MenusManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import {
  getNavigationSettings,
  listInternalPageTargets,
} from "@/server/services/navigation-service";

export default async function AdminMenusRoute() {
  const [{ user, isPreviewMode }, { settings, dbConnected }, internalPages] =
    await Promise.all([
      getAdminAccessContext(),
      getNavigationSettings(),
      listInternalPageTargets(),
    ]);

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <MenusManagerClient
        initialSettings={settings}
        internalPages={internalPages}
        dbConnected={dbConnected}
      />
    </AdminShell>
  );
}
