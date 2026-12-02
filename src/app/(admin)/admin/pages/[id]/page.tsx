import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PageBlockEditorClient } from "@/components/admin/pages/PageBlockEditorClient";
import { getAdminAccessContext, hasPermission } from "@/server/auth/guards";
import { getAdminPageById } from "@/server/services/pages-service";

type AdminPageDetailRouteProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminPageDetailRoute({
  params,
}: AdminPageDetailRouteProps) {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const { id } = await params;
  const page = await getAdminPageById(id);

  if (!page) {
    notFound();
  }

  const canUseCustomHtml = hasPermission(user, "blocks:custom_html");

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <PageBlockEditorClient
        page={page}
        canUseCustomHtml={canUseCustomHtml}
      />
    </AdminShell>
  );
}
