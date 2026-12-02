"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { BlogSectionTabs } from "./BlogSectionTabs";

export interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  postCount?: number;
}

interface TaxonomyManagerClientProps {
  kind: "categories" | "tags";
  title: string;
  description: string;
  initialItems: TaxonomyItem[];
  dbConnected: boolean;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function TaxonomyManagerClient({
  kind,
  title,
  description,
  initialItems,
  dbConnected,
}: TaxonomyManagerClientProps) {
  const [items, setItems] = useState<TaxonomyItem[]>(initialItems);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!dbConnected) {
      setError("Database is not connected. Configure DATABASE_URL first.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: (slug.trim() || slugify(name)).toLowerCase(),
        }),
      });
      const data = (await response.json()) as {
        category?: TaxonomyItem;
        tag?: TaxonomyItem;
        error?: string;
      };
      const created = data.category ?? data.tag;
      if (!response.ok || !created) {
        setError(data.error ?? "Failed to create item.");
        return;
      }

      setItems((prev) => [...prev, { ...created, postCount: 0 }]);
      setName("");
      setSlug("");
      setNotice(`Created "${created.name}".`);
    } catch {
      setError("Network error creating item.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: TaxonomyItem) {
    setError(null);
    setNotice(null);
    if (!dbConnected) {
      setError("Database is not connected.");
      return;
    }
    if (!window.confirm(`Delete "${item.name}"?`)) return;

    try {
      const response = await fetch(`/api/admin/${kind}/${item.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setError("Failed to delete item.");
        return;
      }
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setNotice(`Deleted "${item.name}".`);
    } catch {
      setError("Network error deleting item.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            {title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        </div>
        <BlogSectionTabs />
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: connect <code className="font-mono">DATABASE_URL</code> to create or delete {kind}.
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

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) setSlug(slugify(e.target.value));
            }}
            placeholder={kind === "categories" ? "e.g., Technical SEO" : "e.g., B2B Growth"}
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
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            placeholder="technical-seo"
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Articles</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  No {kind} created yet.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold text-navy-900">
                    {item.name}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {item.slug}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {item.postCount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
