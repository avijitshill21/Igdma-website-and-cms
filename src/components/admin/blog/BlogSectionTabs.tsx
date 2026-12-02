"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BLOG_TABS = [
  { label: "All Posts", href: "/admin/posts" },
  { label: "Categories", href: "/admin/categories" },
  { label: "Tags", href: "/admin/tags" },
] as const;

export function BlogSectionTabs() {
  const pathname = usePathname();

  return (
    <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
      {BLOG_TABS.map((tab) => {
        const active =
          tab.href === "/admin/posts"
            ? pathname === "/admin/posts" || pathname.startsWith("/admin/posts/")
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              active
                ? "bg-navy-900 text-white"
                : "text-slate-600 hover:text-navy-900"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
