"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import type { AdminServiceRecord } from "@/types/content";

interface ServicesManagerClientProps {
  initialServices: AdminServiceRecord[];
  dbConnected: boolean;
  initialTab?: "services" | "categories";
}

const CORE_CATEGORIES = [
  "SEO",
  "Social Media",
  "Paid Advertising",
  "Website Development",
  "Content Marketing",
  "Branding",
  "Marketing Strategy",
  "Email Marketing",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ServicesManagerClient({
  initialServices,
  dbConnected,
  initialTab = "services",
}: ServicesManagerClientProps) {
  const [services, setServices] =
    useState<AdminServiceRecord[]>(initialServices);
  const [activeTab, setActiveTab] = useState<"services" | "categories">(
    initialTab
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showCreate, setShowCreate] = useState(false);

  // Create form
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newCategory, setNewCategory] = useState(CORE_CATEGORIES[0]);
  const [newSummary, setNewSummary] = useState("");
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
      );
    });
  }, [services, search, statusFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!dbConnected) {
      setError(
        "Database is not connected. Configure DATABASE_URL to create or edit services."
      );
      return;
    }

    setCreating(true);
    try {
      const slug = newSlug.trim() || slugify(newTitle);
      const response = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          shortTitle: newTitle.trim().slice(0, 80),
          slug,
          number: String(services.length + 1).padStart(2, "0"),
          category: newCategory,
          filterCategory: newCategory,
          summary: newSummary.trim(),
          overview: newSummary.trim(),
          status: "DRAFT",
        }),
      });
      const data = (await response.json()) as {
        service?: AdminServiceRecord;
        error?: string;
      };

      if (!response.ok || !data.service) {
        setError(data.error ?? "Failed to create service.");
        return;
      }

      setServices((prev) => [...prev, data.service!]);
      setShowCreate(false);
      setNewTitle("");
      setNewSlug("");
      setNewSummary("");
      setNotice(`Created service "${data.service.title}".`);
    } catch {
      setError("Network error creating service.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(
    service: AdminServiceRecord,
    nextStatus: "PUBLISHED" | "DRAFT" | "ARCHIVED"
  ) {
    setError(null);
    setNotice(null);
    if (!dbConnected) {
      setError("Database is not connected.");
      return;
    }

    setBusyId(service.id);
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusOnly: nextStatus }),
      });
      const data = (await response.json()) as {
        service?: AdminServiceRecord;
        error?: string;
      };
      if (!response.ok || !data.service) {
        setError(data.error ?? "Failed to update service status.");
        return;
      }

      setServices((prev) =>
        prev.map((item) => (item.id === service.id ? data.service! : item))
      );
      setNotice(`"${service.title}" marked as ${nextStatus}.`);
    } catch {
      setError("Network error updating status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(service: AdminServiceRecord, permanent: boolean) {
    setError(null);
    setNotice(null);
    if (!dbConnected) {
      setError("Database is not connected.");
      return;
    }

    const confirmed = window.confirm(
      permanent
        ? `Permanently delete "${service.title}"? This cannot be undone.`
        : `Archive "${service.title}"?`
    );
    if (!confirmed) return;

    setBusyId(service.id);
    try {
      const response = await fetch(
        `/api/admin/services/${service.id}${permanent ? "?permanent=true" : ""}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Failed to delete service.");
        return;
      }

      setServices((prev) => prev.filter((item) => item.id !== service.id));
      setNotice(
        permanent
          ? `Deleted "${service.title}".`
          : `Archived "${service.title}".`
      );
    } catch {
      setError("Network error deleting service.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;
    if (!dbConnected) {
      setError("Database is not connected. Configure DATABASE_URL to reorder.");
      return;
    }

    const next = [...services];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    const renumbered = next.map((item, idx) => ({
      ...item,
      sortOrder: idx,
      number: String(idx + 1).padStart(2, "0"),
    }));
    setServices(renumbered);

    try {
      const response = await fetch("/api/admin/services/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: renumbered.map((s) => s.id) }),
      });
      if (!response.ok) {
        setError("Failed to save new service order.");
      } else {
        setNotice("Service display order updated.");
      }
    } catch {
      setError("Network error reordering services.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Services CMS
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage IGDMA&apos;s digital marketing services, categories, Fiverr-style pricing packages, process steps, FAQs, and SEO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab("services")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "services"
                  ? "bg-navy-900 text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              All Services
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("categories")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                activeTab === "categories"
                  ? "bg-navy-900 text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              Service Categories
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab("services");
              setShowCreate((v) => !v);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-electric-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Service
          </button>
        </div>
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Database preview mode: displaying the 8 core IGDMA services from code defaults. Configure <code className="font-mono">DATABASE_URL</code> and seed MySQL to persist service edits.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      ) : null}

      {showCreate ? (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
        >
          <h2 className="font-heading text-base font-bold text-navy-900">
            Create New Service
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Service Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                placeholder="e.g., Conversion Rate Optimization"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Slug
              </label>
              <input
                type="text"
                required
                value={newSlug}
                onChange={(e) => setNewSlug(slugify(e.target.value))}
                placeholder="conversion-rate-optimization"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
              >
                {CORE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Short Description
            </label>
            <textarea
              required
              rows={2}
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="Brief summary shown on the services marketplace card."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-electric-600 px-5 py-2 text-sm font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create Draft Service"}
            </button>
          </div>
        </form>
      ) : null}

      {activeTab === "categories" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-xs font-semibold text-electric-700">
                    {service.categoryMeta?.name || service.category}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    Icon: {service.categoryMeta?.icon || "Briefcase"}
                  </span>
                </div>
                <h2 className="mt-3 font-heading text-sm font-bold text-navy-900">
                  {service.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {service.categoryMeta?.description ||
                    "No category description configured yet."}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">
                  {service.categoryMeta?.imageUrl
                    ? "Category image set"
                    : "No category image"}
                </span>
                <Link
                  href={`/admin/services/${service.id}`}
                  className="font-semibold text-electric-600 hover:text-navy-900"
                >
                  Edit Category &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services by title, slug, or category..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
          />
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-navy-900 text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Services Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Pricing</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredServices.map((service, index) => (
                <tr key={service.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <span className="w-7 font-heading text-xs font-bold text-slate-500">
                        {service.number}
                      </span>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMove(index, -1)}
                        aria-label={`Move ${service.title} up`}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === services.length - 1}
                        onClick={() => handleMove(index, 1)}
                        aria-label={`Move ${service.title} down`}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/services/${service.id}`}
                        className="font-heading font-semibold text-navy-900 hover:text-electric-600"
                      >
                        {service.title}
                      </Link>
                      {service.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          Featured
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-500">/services/{service.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {service.categoryMeta?.name || service.category}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        service.status === "PUBLISHED"
                          ? "bg-emerald-50 text-emerald-700"
                          : service.status === "ARCHIVED"
                            ? "bg-slate-100 text-slate-600"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {service.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {service.pricingTable?.enabled
                      ? `${service.pricingTable.packages.length} tiers`
                      : "Disabled"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === service.id}
                        onClick={() =>
                          handleToggleStatus(
                            service,
                            service.status === "PUBLISHED"
                              ? "DRAFT"
                              : "PUBLISHED"
                          )
                        }
                        title={
                          service.status === "PUBLISHED"
                            ? "Unpublish"
                            : "Publish"
                        }
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        {service.status === "PUBLISHED" ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <Link
                        href={`/admin/services/${service.id}`}
                        className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                      >
                        Edit
                      </Link>
                      <Link
                        href={`/services/${service.slug}`}
                        target="_blank"
                        aria-label={`View ${service.title} public page`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === service.id}
                        onClick={() => handleDelete(service, false)}
                        aria-label={`Archive ${service.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-700"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === service.id}
                        onClick={() => handleDelete(service, true)}
                        aria-label={`Delete ${service.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
