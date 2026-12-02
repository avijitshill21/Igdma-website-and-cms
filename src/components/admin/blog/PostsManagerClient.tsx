"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Copy,
  ExternalLink,
  Eye,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import type { BlogPostDto } from "@/types/blog";
import { BlogSectionTabs } from "./BlogSectionTabs";

interface PostsManagerClientProps {
  initialPosts: BlogPostDto[];
  initialTrashPosts: BlogPostDto[];
  dbConnected: boolean;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function PostsManagerClient({
  initialPosts,
  initialTrashPosts,
  dbConnected,
}: PostsManagerClientProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPostDto[]>(initialPosts);
  const [trashPosts, setTrashPosts] =
    useState<BlogPostDto[]>(initialTrashPosts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [showCreate, setShowCreate] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newExcerpt, setNewExcerpt] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const activeList = statusFilter === "TRASH" ? trashPosts : posts;

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeList.filter((post) => {
      if (
        statusFilter !== "ALL" &&
        statusFilter !== "TRASH" &&
        post.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q)
      );
    });
  }, [activeList, search, statusFilter]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!dbConnected) {
      setError("Database is not connected. Configure DATABASE_URL first.");
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle.trim(),
          slug: (newSlug.trim() || slugify(newTitle)).toLowerCase(),
          excerpt: newExcerpt.trim(),
          status: "DRAFT",
          content: {
            type: "doc",
            content: [{ type: "paragraph", content: [{ type: "text", text: newExcerpt.trim() }] }],
          },
        }),
      });
      const data = (await response.json()) as {
        post?: BlogPostDto;
        error?: string;
      };
      if (!response.ok || !data.post) {
        setError(data.error ?? "Failed to create article.");
        return;
      }
      router.push(`/admin/posts/${data.post.id}`);
    } catch {
      setError("Network error creating article.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDuplicate(post: BlogPostDto) {
    if (!dbConnected) {
      setError("Database is not connected.");
      return;
    }
    setError(null);
    const response = await fetch(`/api/admin/posts/${post.id}/duplicate`, {
      method: "POST",
    });
    const data = (await response.json()) as {
      post?: BlogPostDto;
      error?: string;
    };
    if (!response.ok || !data.post) {
      setError(data.error ?? "Failed to duplicate article.");
      return;
    }
    setPosts((prev) => [data.post!, ...prev]);
    setNotice(`Duplicated "${post.title}" as draft.`);
  }

  async function handleTrashOrDelete(post: BlogPostDto, permanent: boolean) {
    if (!dbConnected) {
      setError("Database is not connected.");
      return;
    }
    if (
      permanent &&
      !window.confirm(`Permanently delete "${post.title}"? This cannot be undone.`)
    ) {
      return;
    }
    const response = await fetch(
      `/api/admin/posts/${post.id}${permanent ? "?permanent=true" : ""}`,
      { method: "DELETE" }
    );
    if (!response.ok) {
      setError("Failed to delete article.");
      return;
    }
    if (permanent) {
      setTrashPosts((prev) => prev.filter((p) => p.id !== post.id));
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      setNotice(`Permanently deleted "${post.title}".`);
    } else {
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      setTrashPosts((prev) => [{ ...post, status: "ARCHIVED" }, ...prev]);
      setNotice(`Moved "${post.title}" to trash.`);
    }
  }

  async function handleRestore(post: BlogPostDto) {
    if (!dbConnected) return;
    const response = await fetch(`/api/admin/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore" }),
    });
    if (!response.ok) {
      setError("Failed to restore article.");
      return;
    }
    setTrashPosts((prev) => prev.filter((p) => p.id !== post.id));
    setPosts((prev) => [{ ...post, status: "DRAFT", deletedAt: null }, ...prev]);
    setNotice(`Restored "${post.title}" to drafts.`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Blog Posts
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Write, schedule, preview, and publish articles with Tiptap rich text, categories, tags, and SEO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BlogSectionTabs />
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-sm font-semibold text-white hover:bg-electric-700"
          >
            <Plus className="h-4 w-4" />
            New Post
          </button>
        </div>
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: displaying editorial templates. Connect <code className="font-mono">DATABASE_URL</code> to create, edit, schedule, and publish posts.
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
            Create New Article
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  if (!newSlug) setNewSlug(slugify(e.target.value));
                }}
                placeholder="e.g., Technical SEO Checklist for Growth Teams"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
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
                placeholder="technical-seo-checklist"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Excerpt
            </label>
            <textarea
              required
              rows={2}
              value={newExcerpt}
              onChange={(e) => setNewExcerpt(e.target.value)}
              placeholder="Concise summary for the blog listing and social previews."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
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
              {creating ? "Creating..." : "Create & Open Editor"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts by title, slug, or author..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
          {(["ALL", "PUBLISHED", "DRAFT", "SCHEDULED", "TRASH"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  statusFilter === st
                    ? "bg-navy-900 text-white"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Article</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Categories</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reading</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPosts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No articles found in this view.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/posts/${post.id}`}
                        className="font-heading font-semibold text-navy-900 hover:text-electric-600"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-slate-500">/blog/{post.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {post.authorName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {post.categories.map((c) => c.name).join(", ") || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700"
                            : post.status === "SCHEDULED"
                              ? "bg-electric-50 text-electric-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {post.readingTimeMinutes} min
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {statusFilter === "TRASH" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRestore(post)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTrashOrDelete(post, true)}
                              className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Delete Forever
                            </button>
                          </>
                        ) : (
                          <>
                            <Link
                              href={`/admin/posts/${post.id}/preview`}
                              title="Preview"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              href={`/admin/posts/${post.id}`}
                              className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(post)}
                              title="Duplicate"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <Link
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              title="View Public Article"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleTrashOrDelete(post, false)}
                              title="Move to Trash"
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
