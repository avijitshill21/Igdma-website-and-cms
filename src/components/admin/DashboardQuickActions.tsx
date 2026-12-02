import Link from "next/link";
import {
  Briefcase,
  FilePlus2,
  FolderPlus,
  ImagePlus,
  MessageSquare,
  PenSquare,
  Settings,
  Users,
} from "lucide-react";
import { hasPermission } from "@/server/auth/guards";
import type { AuthenticatedAdmin } from "@/server/auth/session";

const QUICK_ACTIONS = [
  {
    label: "Manage Pages & Blocks",
    description: "Create, edit, and publish CMS pages",
    href: "/admin/pages",
    permission: "pages:read",
    icon: FilePlus2,
  },
  {
    label: "Manage Services",
    description: "Update the 8 IGDMA core services",
    href: "/admin/services",
    permission: "services:manage",
    icon: Briefcase,
  },
  {
    label: "Write Blog Article",
    description: "Draft or publish SEO & growth insights",
    href: "/admin/blog",
    permission: "blog:edit",
    icon: PenSquare,
  },
  {
    label: "Update Portfolio",
    description: "Add or organize case study showcases",
    href: "/admin/portfolio",
    permission: "portfolio:manage",
    icon: FolderPlus,
  },
  {
    label: "Open Media Library",
    description: "Upload images and manage alt text",
    href: "/admin/media",
    permission: "media:upload",
    icon: ImagePlus,
  },
  {
    label: "Review CRM Inquiries",
    description: "Track leads from the Contact page",
    href: "/admin/crm",
    permission: "crm:manage",
    icon: MessageSquare,
  },
  {
    label: "Global Settings & SEO",
    description: "Configure logo, contact info, and metadata",
    href: "/admin/settings",
    permission: "settings:manage",
    icon: Settings,
  },
  {
    label: "Users & Permissions",
    description: "Manage staff accounts and RBAC roles",
    href: "/admin/users",
    permission: "users:manage",
    icon: Users,
  },
] as const;

/**
 * Super Admin Dashboard — Permission-filtered Quick Actions shortcut grid.
 */
export function DashboardQuickActions({ user }: { user: AuthenticatedAdmin }) {
  const allowedActions = QUICK_ACTIONS.filter((action) =>
    hasPermission(user, action.permission)
  );

  if (allowedActions.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="admin-quick-actions-heading">
      <div className="flex items-center justify-between">
        <h2
          id="admin-quick-actions-heading"
          className="font-heading text-lg font-bold text-navy-900"
        >
          Quick Actions
        </h2>
        <span className="text-xs font-medium text-slate-500">
          Direct CMS shortcuts
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {allowedActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              href={action.href}
              className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-electric-500"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-white transition-colors group-hover:bg-electric-500">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-heading text-sm font-semibold text-navy-900 group-hover:text-electric-600">
                  {action.label}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
