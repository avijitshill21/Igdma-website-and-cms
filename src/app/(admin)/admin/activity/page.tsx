import { AdminModuleView } from "@/components/admin/AdminModuleView";

export default function AdminActivityRoute() {
  return (
    <AdminModuleView
      title="Activity Logs & Revisions"
      description="Audit trail of staff sign-ins, publishing actions, and content revisions."
      rows={[]}
      emptyMessage="No activity logs recorded yet. Connect MySQL to track live audit events."
      phaseNote="Backed by `ActivityLog` and `Revision` tables in `prisma/schema.prisma`."
    />
  );
}
