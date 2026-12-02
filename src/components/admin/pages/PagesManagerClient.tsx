"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { AdminPageSummary } from "@/server/services/pages-service";

interface PagesManagerClientProps {
  initialPages: AdminPageSummary[];
  authors: { id: string; name: string }[];
  dbConnected: boolean;
}

type StatusTab =
  | "ALL"
  | "PUBLISHED"
  | "DRAFT"
  | "SCHEDULED"
  | "ARCHIVED"
  | "TRASH";

type SortOption =
  | "updated-desc"
  | "title-asc"
  | "title-desc"
  | "date-desc"
  | "date-asc";

const BUILTIN_ROUTES = [
  { title: "Homepage", slug: "/" },
  { title: "About IGDMA", slug: "/about" },
  { title: "Services Marketplace", slug: "/services" },
  { title: "Portfolio", slug: "/portfolio" },
  { title: "Blog & Insights", slug: "/blog" },
  { title: "Contact", slug: "/contact" },
  { title: "Privacy Policy", slug: "/privacy-policy" },
  { title: "Terms & Conditions", slug: "/terms" },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function PagesManagerClient({
  initialPages,
  authors,
  dbConnected,
}: PagesManagerClientProps) {
  const router = useRouter();
  const [pages, setPages] = useState<AdminPageSummary[]>(initialPages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusTab>("ALL");
  const [authorFilter, setAuthorFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("updated-desc");

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [newStatus, setNewStatus] = useState<
    "DRAFT" | "SCHEDULED" | "PUBLISHED"
  >("DRAFT");
  const [newScheduledAt, setNewScheduledAt] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = pages.filter((p) => {
      const isTrashed = p.deletedAt !== null;
      if (statusFilter === "TRASH") {
        if (!isTrashed) return false;
      } else {
        if (isTrashed) return false;
        if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      }

      if (authorFilter !== "ALL" && p.authorId !== authorFilter) {
        return false;
      }

      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "date-desc":
          return (b.publishedAt ?? b.createdAt).localeCompare(
            a.publishedAt ?? a.createdAt
          );
        case "date-asc":
          return (a.publishedAt ?? a.createdAt).localeCompare(
            b.publishedAt ?? b.createdAt
          );
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
  }, [pages, search, statusFilter, authorFilter, sortBy]);

  async function handleCreatePage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setCreating(true);

    try {
      const response = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          slug: newSlug,
          excerpt: newExcerpt,
          status: newStatus,
          scheduledAt:
            newStatus === "SCHEDULED" && newScheduledAt
              ? new Date(newScheduledAt).toISOString()
              : null,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        page?: { id: string };
      };
      if (!response.ok || !data.page) {
        setFeedback({
          type: "error",
          text: data.error ?? "Unable to create page.",
        });
        setCreating(false);
        return;
      }

      setCreateOpen(false);
      setNewTitle("");
      setNewSlug("");
      setNewExcerpt("");
      setNewScheduledAt("");
      setSlugTouched(false);
      router.push(`/admin/pages/${data.page.id}`);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error creating page." });
      setCreating(false);
    }
  }

  async function handleQuickStatus(
    id: string,
    nextStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED"
  ) {
    setFeedback(null);
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/pages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to update status.",
        });
        return;
      }

      setPages((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                status: nextStatus,
                publishedAt:
                  nextStatus === "PUBLISHED"
                    ? p.publishedAt ?? new Date().toISOString()
                    : p.publishedAt,
              }
            : p
        )
      );
      setFeedback({
        type: "success",
        text: `Page status updated to ${nextStatus}.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error updating status." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(id: string) {
    setFeedback(null);
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/pages/${id}/duplicate`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        error?: string;
        page?: { id: string; title: string };
      };
      if (!response.ok || !data.page) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to duplicate page.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `Duplicated as "${data.page.title}". Opening editor...`,
      });
      router.push(`/admin/pages/${data.page.id}`);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error duplicating page." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleMoveToTrash(id: string, title: string) {
    if (!window.confirm(`Move "${title}" to trash?`)) return;
    setFeedback(null);
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/pages/${id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to move page to trash.",
        });
        return;
      }

      setPages((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, deletedAt: new Date().toISOString(), status: "ARCHIVED" }
            : p
        )
      );
      setFeedback({ type: "success", text: `Moved "${title}" to trash.` });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error moving to trash." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRestore(id: string, title: string) {
    setFeedback(null);
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/pages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restore: true }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to restore page.",
        });
        return;
      }

      setPages((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, deletedAt: null, status: "DRAFT" } : p
        )
      );
      setFeedback({
        type: "success",
        text: `Restored "${title}" as DRAFT.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error restoring page." });
    } finally {
      setBusyId(null);
    }
  }

  async function handlePermanentDelete(id: string, title: string) {
    if (
      !window.confirm(
        `Permanently delete "${title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    setFeedback(null);
    setBusyId(id);

    try {
      const response = await fetch(`/api/admin/pages/${id}?permanent=true`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to permanently delete page.",
        });
        return;
      }

      setPages((prev) => prev.filter((p) => p.id !== id));
      setFeedback({
        type: "success",
        text: `Permanently deleted "${title}".`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error deleting page." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900">
            Pages Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, schedule, duplicate, preview, publish, or restore
            custom CMS pages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          disabled={!dbConnected}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-electric-500 px-4 py-2.5 font-heading text-xs font-semibold text-white shadow-sm transition-colors hover:bg-electric-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Page</span>
        </button>
      </div>

      {!dbConnected ? (
        <div
          role="note"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900"
        >
          <strong>Database Required for Live Page Mutations:</strong> Configure{" "}
          <code>DATABASE_URL</code> in <code>.env.local</code> and run{" "}
          <code>npx.cmd prisma migrate deploy</code> to create, edit, schedule,
          duplicate, and publish CMS pages.
        </div>
      ) : null}

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Create Page Modal */}
      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-navy-900">
                Create New CMS Page
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="new-page-title"
                  className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
                >
                  Page Title
                </label>
                <input
                  id="new-page-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewTitle(val);
                    if (!slugTouched) {
                      setNewSlug(slugify(val));
                    }
                  }}
                  placeholder="e.g. Growth Audit Offer"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-page-slug"
                  className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
                >
                  URL Slug
                </label>
                <div className="mt-1.5 flex items-center rounded-xl border border-slate-300 px-3.5 focus-within:border-electric-500">
                  <span className="text-sm text-slate-400">/</span>
                  <input
                    id="new-page-slug"
                    type="text"
                    required
                    value={newSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setNewSlug(slugify(e.target.value));
                    }}
                    placeholder="growth-audit-offer"
                    className="w-full py-2.5 pl-1 text-sm text-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-page-excerpt"
                  className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
                >
                  Excerpt
                </label>
                <textarea
                  id="new-page-excerpt"
                  rows={2}
                  value={newExcerpt}
                  onChange={(e) => setNewExcerpt(e.target.value)}
                  placeholder="Short summary for search and listings..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-page-status"
                    className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
                  >
                    Initial Status
                  </label>
                  <select
                    id="new-page-status"
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(
                        e.target.value as "DRAFT" | "SCHEDULED" | "PUBLISHED"
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>

                {newStatus === "SCHEDULED" ? (
                  <div>
                    <label
                      htmlFor="new-page-schedule"
                      className="block font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
                    >
                      Publish Date &amp; Time
                    </label>
                    <input
                      id="new-page-schedule"
                      type="datetime-local"
                      required
                      value={newScheduledAt}
                      onChange={(e) => setNewScheduledAt(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
                    />
                  </div>
                ) : null}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-heading text-xs font-semibold text-navy-900 hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-electric-500 px-5 py-2 font-heading text-xs font-semibold text-white hover:bg-electric-600 disabled:opacity-60"
                >
                  {creating ? "Creating..." : "Create & Edit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Filters, Search & Sort Controls */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              "ALL",
              "PUBLISHED",
              "DRAFT",
              "SCHEDULED",
              "ARCHIVED",
              "TRASH",
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-xl px-3 py-1.5 font-heading text-xs font-semibold transition-colors ${
                statusFilter === tab
                  ? "bg-navy-900 text-white"
                  : "bg-surface-subtle text-navy-900 hover:bg-slate-200/70"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, slug, excerpt..."
              aria-label="Search pages"
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-navy-900 focus:border-electric-500 focus:outline-none"
            />
          </div>

          <select
            value={authorFilter}
            onChange={(e) => setAuthorFilter(e.target.value)}
            aria-label="Filter by author"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-navy-900 focus:border-electric-500 focus:outline-none"
          >
            <option value="ALL">All Authors</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort pages"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-navy-900 focus:border-electric-500 focus:outline-none"
          >
            <option value="updated-desc">Sort: Last Updated</option>
            <option value="title-asc">Sort: Title (A–Z)</option>
            <option value="title-desc">Sort: Title (Z–A)</option>
            <option value="date-desc">Sort: Date (Newest)</option>
            <option value="date-asc">Sort: Date (Oldest)</option>
          </select>
        </div>
      </div>

      {/* Custom CMS Pages List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="font-heading text-sm font-bold text-navy-900">
            {statusFilter === "TRASH" ? "Trashed Pages" : "Custom CMS Pages"} (
            {filteredPages.length})
          </h2>
        </div>

        {filteredPages.length > 0 ? (
          <ul className="divide-y divide-slate-100">
            {filteredPages.map((page) => {
              const isTrashed = page.deletedAt !== null;
              return (
                <li
                  key={page.id}
                  className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/pages/${page.id}`}
                        className="font-heading text-sm font-bold text-navy-900 hover:text-electric-600"
                      >
                        {page.title}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isTrashed
                            ? "bg-red-50 text-red-700"
                            : page.status === "PUBLISHED"
                              ? "bg-emerald-50 text-emerald-700"
                              : page.status === "SCHEDULED"
                                ? "bg-blue-50 text-blue-700"
                                : page.status === "DRAFT"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isTrashed ? "TRASH" : page.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      <code>/{page.slug}</code> &bull; Author: {page.authorName}{" "}
                      &bull; Updated{" "}
                      {page.updatedAt.slice(0, 16).replace("T", " ")} UTC
                      {page.status === "SCHEDULED" && page.scheduledAt
                        ? ` • Scheduled ${page.scheduledAt.slice(0, 16).replace("T", " ")} UTC`
                        : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isTrashed ? (
                      <>
                        <Link
                          href={`/admin/pages/${page.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-heading text-xs font-semibold text-navy-900 hover:border-electric-500 hover:text-electric-600"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>

                        <Link
                          href={`/admin/pages/${page.id}/preview`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-heading text-xs font-semibold text-navy-900 hover:border-electric-500 hover:text-electric-600"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </Link>

                        <button
                          type="button"
                          disabled={busyId === page.id}
                          onClick={() => handleDuplicate(page.id)}
                          aria-label={`Duplicate ${page.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-heading text-xs font-semibold text-navy-900 hover:border-electric-500 hover:text-electric-600 disabled:opacity-50"
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Duplicate</span>
                        </button>

                        {page.status !== "PUBLISHED" ? (
                          <button
                            type="button"
                            disabled={busyId === page.id}
                            onClick={() =>
                              handleQuickStatus(page.id, "PUBLISHED")
                            }
                            className="rounded-lg bg-electric-500 px-3 py-1.5 font-heading text-xs font-semibold text-white hover:bg-electric-600 disabled:opacity-50"
                          >
                            Publish
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={busyId === page.id}
                              onClick={() =>
                                handleQuickStatus(page.id, "DRAFT")
                              }
                              className="rounded-lg border border-slate-200 bg-surface-subtle px-3 py-1.5 font-heading text-xs font-semibold text-navy-900 hover:bg-slate-200/70 disabled:opacity-50"
                            >
                              Unpublish
                            </button>
                            <Link
                              href={`/${page.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-electric-600 hover:bg-electric-500/10"
                            >
                              <span>Live</span>
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </Link>
                          </>
                        )}

                        <button
                          type="button"
                          disabled={busyId === page.id}
                          onClick={() => handleMoveToTrash(page.id, page.title)}
                          aria-label={`Move ${page.title} to trash`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={busyId === page.id}
                          onClick={() => handleRestore(page.id, page.title)}
                          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 font-heading text-xs font-semibold text-white hover:bg-electric-500 disabled:opacity-50"
                        >
                          <RotateCcw
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Restore</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === page.id}
                          onClick={() =>
                            handlePermanentDelete(page.id, page.title)
                          }
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-heading text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          Delete Permanently
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="p-8 text-center text-xs text-slate-600">
            {dbConnected
              ? "No pages match the selected filters."
              : "No database pages loaded yet."}
          </div>
        )}
      </div>

      {/* Built-in Core App Routes Reference */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="font-heading text-sm font-bold text-navy-900">
            Built-In Core Application Routes
          </h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2">
          {BUILTIN_ROUTES.map((route) => (
            <li
              key={route.slug}
              className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-xs"
            >
              <div>
                <span className="font-heading font-semibold text-navy-900">
                  {route.title}
                </span>
                <span className="ml-2 text-slate-500">
                  <code>{route.slug}</code>
                </span>
              </div>
              <Link
                href={route.slug}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-electric-600 hover:text-navy-900"
              >
                Open &rarr;
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
