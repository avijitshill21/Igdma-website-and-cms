"use client";

export default function AdminDashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC] p-6">
      <div className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h1 className="font-heading text-xl font-bold text-navy-900">
          Unable to load Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          An unexpected error occurred while loading dashboard data. Check your
          database connection and try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-electric-500 px-5 py-2.5 font-heading text-xs font-semibold text-white hover:bg-electric-600"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
