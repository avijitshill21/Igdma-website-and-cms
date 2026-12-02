import Link from "next/link";
import { Activity } from "lucide-react";
import type { ActivityFeedItem } from "@/server/services/admin-dashboard";

interface DashboardActivityProps {
  items: ActivityFeedItem[];
  dbConnected: boolean;
}

/**
 * Super Admin Dashboard — Recent Activity & Audit Log feed.
 */
export function DashboardActivity({
  items,
  dbConnected,
}: DashboardActivityProps) {
  return (
    <section
      aria-labelledby="admin-activity-heading"
      className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900/5 text-navy-900">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="admin-activity-heading"
                className="font-heading text-lg font-bold text-navy-900"
              >
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">
                Audit trail of logins &amp; CMS changes
              </p>
            </div>
          </div>

          <Link
            href="/admin/activity"
            className="font-heading text-xs font-semibold text-electric-600 hover:text-navy-900"
          >
            View all &rarr;
          </Link>
        </div>

        {items.length > 0 ? (
          <ul className="mt-5 divide-y divide-slate-100">
            {items.map((item) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading text-sm font-semibold text-navy-900">
                    {item.action}
                  </p>
                  <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {item.entityType}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  By {item.actorName} &bull;{" "}
                  {item.createdAtLabel.slice(0, 16).replace("T", " ")} UTC
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-surface-subtle/60 p-6 text-center">
            <p className="font-heading text-sm font-semibold text-navy-900">
              {dbConnected
                ? "No activity recorded yet"
                : "Activity log awaits database connection"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Staff sign-ins, page publishes, service edits, media uploads, and
              role updates will appear here automatically in real time.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
