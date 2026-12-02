import Link from "next/link";
import { BarChart3 } from "lucide-react";
import type {
  ContentBreakdownItem,
  InquiryPipelineItem,
} from "@/server/services/admin-dashboard";

interface DashboardAnalyticsProps {
  contentBreakdown: ContentBreakdownItem[];
  inquiryPipeline: InquiryPipelineItem[];
  canViewCrm: boolean;
  dbConnected: boolean;
}

/**
 * Content publication summary, inquiry summary, and honest analytics setup state.
 */
export function DashboardAnalytics({
  contentBreakdown,
  inquiryPipeline,
  canViewCrm,
  dbConnected,
}: DashboardAnalyticsProps) {
  const totalInquiries = inquiryPipeline.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <section
      aria-labelledby="admin-analytics-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-electric-500/10 text-electric-600">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-analytics-heading"
              className="font-heading text-lg font-bold text-navy-900"
            >
              Publication &amp; Inquiry Summary
            </h2>
            <p className="text-xs text-slate-500">
              Real database breakdown (no synthetic traffic metrics)
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            dbConnected
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {dbConnected ? "Live DB Metrics" : "Static Baseline"}
        </span>
      </div>

      {/* Content Publication Summary */}
      {contentBreakdown.length > 0 ? (
        <div className="mt-6 space-y-4">
          <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
            Content Publication Summary
          </h3>

          {contentBreakdown.map((item) => {
            const publishedPct =
              item.total > 0
                ? Math.round((item.published / item.total) * 100)
                : 0;

            return (
              <div key={item.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-navy-900">
                    {item.label}
                  </span>
                  <span className="text-slate-600">
                    {item.published} published &bull; {item.draft} draft
                    {item.archived > 0 ? ` • ${item.archived} archived` : ""} (
                    {item.total})
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${publishedPct}%` }}
                    className="h-full rounded-full bg-electric-500 transition-all duration-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Inquiry Summary */}
      {canViewCrm ? (
        <div className="mt-7 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
              Inquiry Summary
            </h3>
            <Link
              href="/admin/crm"
              className="font-heading text-xs font-semibold text-electric-600 hover:text-navy-900"
            >
              {totalInquiries} total &rarr;
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {inquiryPipeline.map((stage) => (
              <div
                key={stage.status}
                className="rounded-xl border border-slate-200 bg-surface-subtle p-3 text-center"
              >
                <p className="font-heading text-lg font-bold text-navy-900">
                  {stage.count}
                </p>
                <p className="text-[11px] font-medium text-slate-600">
                  {stage.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Honest Analytics Setup Message */}
      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-surface-subtle/60 p-4 text-xs leading-relaxed text-slate-600">
        <strong className="text-navy-900">
          Website Traffic Analytics Setup Required:
        </strong>{" "}
        No external analytics provider (such as Google Analytics 4 or Search
        Console) is configured yet. Connect an analytics integration in Global
        Settings to view real visitor and traffic metrics.
      </div>
    </section>
  );
}
