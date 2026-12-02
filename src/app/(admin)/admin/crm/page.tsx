import { AdminModuleView } from "@/components/admin/AdminModuleView";

export default function AdminCrmRoute() {
  return (
    <AdminModuleView
      title="Inquiries & CRM"
      description="Review contact form submissions, update lead status, and add internal notes."
      rows={[]}
      emptyMessage="No contact inquiries stored yet. Connect MySQL and wire POST /api/contact to capture leads."
      phaseNote="Connected to `ContactInquiry` and `InquiryNote` models in Prisma."
    />
  );
}
