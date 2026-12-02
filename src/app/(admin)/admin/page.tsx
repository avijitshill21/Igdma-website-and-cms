import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardActivity } from "@/components/admin/DashboardActivity";
import { DashboardAnalytics } from "@/components/admin/DashboardAnalytics";
import { DashboardOverview } from "@/components/admin/DashboardOverview";
import { DashboardQuickActions } from "@/components/admin/DashboardQuickActions";
import { RecentContentTable } from "@/components/admin/RecentContentTable";
import { getAdminAccessContext } from "@/server/auth/guards";
import { getAdminDashboardData } from "@/server/services/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard | IGDMA CMS",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const dashboard = await getAdminDashboardData(user);

  const canSeeAnyContent =
    dashboard.permissions.canViewPages ||
    dashboard.permissions.canViewBlog ||
    dashboard.permissions.canViewServices ||
    dashboard.permissions.canViewPortfolio;

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <div className="space-y-8">
        {/* Page Heading & Database Health Pill */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              CMS Dashboard Overview
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Database-driven overview scoped to your{" "}
              <span className="font-semibold text-navy-900">
                {user.roleName}
              </span>{" "}
              permissions.
            </p>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              dashboard.dbConnected
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                dashboard.dbConnected ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            <span>
              {dashboard.dbConnected
                ? `MySQL Connected (${dashboard.dbLatencyMs ?? 0}ms)`
                : "MySQL Not Connected"}
            </span>
          </div>
        </div>

        {dashboard.queryError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {dashboard.queryError}
          </div>
        ) : null}

        {/* 1. Overview Metrics */}
        <DashboardOverview stats={dashboard.overviewStats} />

        {/* 2. Quick Action Buttons */}
        <DashboardQuickActions user={user} />

        {/* 3. Recent Content Table (Permission-Filtered) */}
        {canSeeAnyContent ? (
          <RecentContentTable
            items={dashboard.recentContent}
            dbConnected={dashboard.dbConnected}
          />
        ) : null}

        {/* 4. Publication & Inquiry Summary + Recent Activity */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {canSeeAnyContent || dashboard.permissions.canViewCrm ? (
            <div
              className={
                dashboard.permissions.canViewActivity
                  ? "xl:col-span-7"
                  : "xl:col-span-12"
              }
            >
              <DashboardAnalytics
                contentBreakdown={dashboard.contentBreakdown}
                inquiryPipeline={dashboard.inquiryPipeline}
                canViewCrm={dashboard.permissions.canViewCrm}
                dbConnected={dashboard.dbConnected}
              />
            </div>
          ) : null}

          {dashboard.permissions.canViewActivity ? (
            <div
              className={
                canSeeAnyContent || dashboard.permissions.canViewCrm
                  ? "xl:col-span-5"
                  : "xl:col-span-12"
              }
            >
              <DashboardActivity
                items={dashboard.recentActivity}
                dbConnected={dashboard.dbConnected}
              />
            </div>
          ) : null}
        </div>
      </div>
    </AdminShell>
  );
}
