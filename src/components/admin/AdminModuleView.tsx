import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminAccessContext } from "@/server/auth/guards";

export interface AdminModuleRow {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  href?: string;
}

interface AdminModuleViewProps {
  title: string;
  description: string;
  rows: AdminModuleRow[];
  emptyMessage: string;
  phaseNote: string;
}

/**
 * Shared server-rendered workspace view for CMS sub-modules before their
 * individual CRUD editors are built in upcoming phases.
 */
export async function AdminModuleView({
  title,
  description,
  rows,
  emptyMessage,
  phaseNote,
}: AdminModuleViewProps) {
  const { user, isPreviewMode } = await getAdminAccessContext();

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{description}</p>
          </div>

          <Link
            href="/admin"
            className="inline-flex w-fit items-center rounded-xl border border-slate-200 bg-white px-4 py-2 font-heading text-xs font-semibold text-navy-900 hover:border-electric-500 hover:text-electric-600"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        <div
          role="note"
          className="rounded-2xl border border-electric-500/20 bg-white px-4 py-3 text-xs text-navy-900 shadow-2xs"
        >
          {phaseNote}
        </div>

        {rows.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
            <ul className="divide-y divide-slate-100">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-semibold text-navy-900">
                      {row.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {row.subtitle}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[11px] font-semibold text-navy-800">
                      {row.badge}
                    </span>
                    {row.href ? (
                      <Link
                        href={row.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-heading text-xs font-semibold text-electric-600 hover:text-navy-900"
                      >
                        View &rarr;
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="font-heading text-sm font-semibold text-navy-900">
              {emptyMessage}
            </p>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
