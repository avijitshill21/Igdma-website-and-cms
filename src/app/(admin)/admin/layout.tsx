import { Suspense, type ReactNode } from "react";

/**
 * Provides a Suspense boundary for all dynamic `/admin/*` routes that read
 * session cookies and database state under Next.js `cacheComponents`.
 */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC] font-heading text-sm font-medium text-slate-600">
          Loading IGDMA CMS...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
