import { AdminShell } from "@/components/admin/AdminShell";
import { MediaLibraryClient } from "@/components/admin/media/MediaLibraryClient";
import { getAdminAccessContext, hasPermission } from "@/server/auth/guards";
import { listMediaAssets } from "@/server/services/media-service";
import { getStorageProviderStatus } from "@/server/services/media-storage";

export default async function AdminMediaRoute() {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const canUpload = hasPermission(user, "media:upload");

  const [{ assets, dbConnected }, storageStatus] = await Promise.all([
    listMediaAssets(),
    Promise.resolve(getStorageProviderStatus()),
  ]);

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <MediaLibraryClient
        initialAssets={assets}
        dbConnected={dbConnected}
        storageStatus={storageStatus}
        canUpload={canUpload}
      />
    </AdminShell>
  );
}
