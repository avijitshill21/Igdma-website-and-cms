import { AdminShell } from "@/components/admin/AdminShell";
import { ServicesManagerClient } from "@/components/admin/services/ServicesManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import { listAdminServices } from "@/server/services/services-service";

type AdminServicesPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

export default async function AdminServicesRoute({
  searchParams,
}: AdminServicesPageProps) {
  const [{ user, isPreviewMode }, { services, dbConnected }, query] =
    await Promise.all([
      getAdminAccessContext(),
      listAdminServices(),
      searchParams,
    ]);

  const initialTab =
    query.tab === "categories" ? "categories" : "services";

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <ServicesManagerClient
        initialServices={services}
        dbConnected={dbConnected}
        initialTab={initialTab}
      />
    </AdminShell>
  );
}
