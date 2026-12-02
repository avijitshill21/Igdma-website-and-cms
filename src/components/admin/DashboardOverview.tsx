import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  FileEdit,
  FileText,
  FolderKanban,
  Inbox,
  MailWarning,
  Newspaper,
} from "lucide-react";
import type { DashboardStatItem } from "@/server/services/admin-dashboard";

const STAT_ICONS: Record<string, typeof FileText> = {
  "total-pages": FileText,
  "published-pages": CheckCircle2,
  "draft-pages": FileEdit,
  blog: Newspaper,
  services: Briefcase,
  portfolio: FolderKanban,
  "new-inquiries": Inbox,
  "unread-inquiries": MailWarning,
};

/**
 * Super Admin Dashboard — Permission-filtered Overview KPI grid.
 */
export function DashboardOverview({ stats }: { stats: DashboardStatItem[] }) {
  return (
    <section aria-labelledby="admin-overview-heading">
      <div className="flex items-center justify-between">
        <h2
          id="admin-overview-heading"
          className="font-heading text-lg font-bold text-navy-900"
        >
          Overview
        </h2>
        <span className="text-xs font-medium text-slate-500">
          Role-scoped database metrics
        </span>
      </div>

      {stats.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = STAT_ICONS[stat.id] ?? FileText;
            return (
              <Link
                key={stat.id}
                href={stat.href}
                className="group flex items-start justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-500/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-electric-500"
              >
                <div>
                  <p className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-heading text-3xl font-bold text-navy-900">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600">{stat.detail}</p>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-navy-900 transition-colors group-hover:bg-electric-500 group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600">
          No overview metrics are assigned to your current role permissions.
        </div>
      )}
    </section>
  );
}
