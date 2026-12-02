"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Navigation,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import type { AuthenticatedAdmin } from "@/server/auth/session";

interface AdminShellProps {
  user: AuthenticatedAdmin;
  isPreviewMode: boolean;
  children: ReactNode;
}

interface NavSubItem {
  label: string;
  href: string;
  matchPaths?: readonly string[];
}

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  matchPaths?: readonly string[];
  subItems?: readonly NavSubItem[];
}

const NAV_GROUPS: ReadonlyArray<{ title: string; items: readonly NavItem[] }> = [
  {
    title: "Workspace",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Pages & Blocks", href: "/admin/pages", icon: FileText },
      {
        label: "Services",
        href: "/admin/services",
        icon: Briefcase,
        subItems: [
          { label: "All Services", href: "/admin/services" },
          {
            label: "Service Categories",
            href: "/admin/services?tab=categories",
          },
        ],
      },
      { label: "Portfolio", href: "/admin/portfolio", icon: FolderKanban },
      {
        label: "Blog Posts",
        href: "/admin/posts",
        icon: FileText,
        matchPaths: ["/admin/posts", "/admin/categories", "/admin/tags"],
        subItems: [
          { label: "All Posts", href: "/admin/posts" },
          { label: "Categories", href: "/admin/categories" },
          { label: "Tags", href: "/admin/tags" },
        ],
      },
      { label: "Media Library", href: "/admin/media", icon: ImageIcon },
    ],
  },
  {
    title: "CRM & Growth",
    items: [{ label: "Inquiries & CRM", href: "/admin/crm", icon: MessageSquare }],
  },
  {
    title: "System & RBAC",
    items: [
      { label: "Menus", href: "/admin/menus", icon: Navigation },
      { label: "Footer", href: "/admin/footer", icon: Navigation },
      { label: "Global Settings", href: "/admin/settings", icon: Settings },
      { label: "Users & Roles", href: "/admin/users", icon: ShieldCheck },
      { label: "Activity Logs", href: "/admin/activity", icon: Activity },
    ],
  },
];

export function AdminShell({
  user,
  isPreviewMode,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <div className="space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 font-heading text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              {group.title}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : item.matchPaths
                      ? item.matchPaths.some((p) => pathname.startsWith(p))
                      : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-electric-400 ${
                        isActive
                          ? "bg-electric-500 text-white shadow-sm shadow-electric-500/25"
                          : "text-slate-300 hover:bg-navy-800 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>

                    {item.subItems && isActive ? (
                      <ul className="mt-1 ml-7 space-y-1 border-l border-navy-800 pl-3">
                        {item.subItems.map((sub) => {
                          const subBase = sub.href.split("?")[0];
                          const subActive =
                            !sub.href.includes("?") &&
                            (subBase === pathname ||
                              (subBase === "/admin/posts" &&
                                pathname.startsWith("/admin/posts/")));
                          return (
                            <li key={sub.href}>
                              <Link
                                href={sub.href}
                                onClick={onNavigate}
                                className={`block rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                  subActive
                                    ? "bg-navy-800 text-white"
                                    : "text-slate-400 hover:bg-navy-900 hover:text-white"
                                }`}
                              >
                                {sub.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F8FC] text-navy-900">
      {/* Desktop Deep-Navy Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-navy-800 bg-navy-950 p-4 text-white lg:flex">
        <div>
          <Link
            href="/admin"
            className="flex items-center gap-2.5 rounded-xl px-2 py-2"
          >
            <Image
              src="/images/igdma-logo.png"
              alt="IGDMA"
              width={40}
              height={28}
              className="h-7 w-auto object-contain"
            />
            <div>
              <span className="font-heading text-base font-bold text-white">
                IGDMA<span className="text-electric-400">.</span>
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Super Admin CMS
              </span>
            </div>
          </Link>

          <nav aria-label="Admin navigation" className="mt-6">
            {renderNavLinks()}
          </nav>
        </div>

        <div className="border-t border-navy-800 pt-4">
          <div className="rounded-xl bg-navy-900 p-3">
            <p className="truncate font-heading text-xs font-semibold text-white">
              {user.name}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {user.roleName}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-navy-950 p-4 text-white shadow-2xl">
            <div className="overflow-y-auto">
              <div className="flex items-center justify-between px-2 py-2">
                <Link
                  href="/admin"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <Image
                    src="/images/igdma-logo.png"
                    alt="IGDMA"
                    width={36}
                    height={26}
                    className="h-7 w-auto object-contain"
                  />
                  <span className="font-heading text-base font-bold text-white">
                    IGDMA CMS
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close admin menu"
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav aria-label="Mobile admin navigation" className="mt-5">
                {renderNavLinks(() => setSidebarOpen(false))}
              </nav>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-navy-900 hover:bg-surface-subtle lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900/5 px-3 py-1 font-heading text-xs font-semibold text-navy-900">
              <ShieldCheck className="h-3.5 w-3.5 text-electric-600" />
              {user.roleName}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-heading text-xs font-semibold text-navy-900 transition-colors hover:border-electric-500 hover:text-electric-600"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {!isPreviewMode ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2 font-heading text-xs font-semibold text-white transition-colors hover:bg-electric-500"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            ) : (
              <Link
                href="/admin/login"
                className="inline-flex items-center rounded-xl bg-electric-500 px-3 py-2 font-heading text-xs font-semibold text-white transition-colors hover:bg-electric-600"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        {isPreviewMode ? (
          <div
            role="note"
            className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-6 lg:px-8"
          >
            <strong>Local Preview Mode:</strong> <code>DATABASE_URL</code> is
            not configured yet, so live database writes are disabled and
            authentication will be enforced automatically once MySQL is connected.
          </div>
        ) : null}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
