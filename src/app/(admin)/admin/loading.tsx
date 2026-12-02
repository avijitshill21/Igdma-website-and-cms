export default function AdminDashboardLoading() {
  return (
    <div className="min-h-screen bg-[#F5F8FC] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        <div className="h-9 w-64 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
      </div>
    </div>
  );
}
