import { AdminModuleView } from "@/components/admin/AdminModuleView";

const RBAC_ROLES = [
  { id: "super-admin", title: "SUPER_ADMIN", subtitle: "Full system, RBAC, settings, and content access", badge: "System Role" },
  { id: "admin", title: "ADMIN", subtitle: "Full content, media, menus, SEO, and CRM access", badge: "System Role" },
  { id: "editor", title: "EDITOR", subtitle: "Create, edit, and publish pages, posts, services, portfolio", badge: "System Role" },
  { id: "author", title: "AUTHOR", subtitle: "Create and edit own draft blog posts", badge: "System Role" },
  { id: "crm-manager", title: "CRM_MANAGER", subtitle: "Manage contact inquiries and internal CRM notes", badge: "System Role" },
];

export default function AdminUsersRoute() {
  return (
    <AdminModuleView
      title="Users & RBAC Roles"
      description="Manage authorized staff accounts, roles, and granular permissions."
      rows={RBAC_ROLES}
      emptyMessage="No roles configured."
      phaseNote="Backed by `User`, `Role`, `Permission`, and `RolePermission` tables seeded via `prisma/seed.ts`."
    />
  );
}
