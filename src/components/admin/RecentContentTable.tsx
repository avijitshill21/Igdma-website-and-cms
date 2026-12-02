import Link from "next/link";
import { Clock } from "lucide-react";
import type { RecentContentItem } from "@/server/services/admin-dashboard";

interface RecentContentTableProps {
  items: RecentContentItem[];
  dbConnected: boolean;
}

/**
 * Displays the most recently updated CMS content across permitted modules.
 */
export function RecentContentTable({
  items,
  dbConnected,
}: RecentContentTableProps) {
  return (
    <section
      aria-labelledby="admin-recent-content-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900/5 text-navy-900">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-recent-content-heading"
              className="font-heading text-lg font-bold text-navy-900"
            >
              Recently Updated Content
            </h2>
            <p className="text-xs text-slate-500">
              Latest edits across pages, posts, services, and portfolio
            </p>
          </div>
        </div>
      </div>

      {items.length > 0 ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 font-heading text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-3 pr-4">Title</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Updated</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-surface-subtle/60">
                  <td className="py-3 pr-4 font-heading font-semibold text-navy-900">
                    {item.title}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{item.type}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700"
                          : item.status === "DRAFT"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-500">
                    {item.updatedAt.slice(0, 16).replace("T", " ")} UTC
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      href={item.href}
                      className="font-heading font-semibold text-electric-600 hover:text-navy-900"
                    >
                      Open &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-surface-subtle/60 p-6 text-center">
          <p className="font-heading text-sm font-semibold text-navy-900">
            {dbConnected
              ? "No CMS content records found yet"
              : "Recent content table awaits database connection"}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {dbConnected
              ? "Create a page or run `prisma/seed.ts` to populate services, blog posts, and portfolio items."
              : "Connect MySQL in `.env.local` and run `npx prisma migrate deploy` to view live recently updated records."}
          </p>
        </div>
      )}
    </section>
  );
}
