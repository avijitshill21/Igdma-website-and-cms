import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ServiceEditorClient } from "@/components/admin/services/ServiceEditorClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import {
  getAdminServiceById,
  listAdminServices,
} from "@/server/services/services-service";

type AdminServiceDetailProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminServiceDetailRoute({
  params,
}: AdminServiceDetailProps) {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const { id } = await params;

  const [service, { services, dbConnected }] = await Promise.all([
    getAdminServiceById(id),
    listAdminServices(),
  ]);

  if (!service) {
    notFound();
  }

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <ServiceEditorClient
        service={service}
        allServices={services}
        dbConnected={dbConnected}
      />
    </AdminShell>
  );
}
