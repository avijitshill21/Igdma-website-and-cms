"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  Eye,
  ImagePlus,
  Save,
  Send,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media/MediaPickerModal";
import { calculateReadingTimeMinutes } from "@/server/validators/blog";
import type {
  BlogCategoryDto,
  BlogPostDto,
  BlogTagDto,
  TiptapDocument,
} from "@/types/blog";
import { TiptapArticleEditor } from "./TiptapArticleEditor";

interface PostEditorClientProps {
  post: BlogPostDto;
  categories: BlogCategoryDto[];
  tags: BlogTagDto[];
  authors: Array<{ id: string; name: string }>;
  canPublish: boolean;
  dbConnected: boolean;
}

export function PostEditorClient({
  post,
  categories,
  tags,
  authors,
  canPublish,
  dbConnected,
}: PostEditorClientProps) {
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [content, setContent] = useState<TiptapDocument>(post.content);
  const [status, setStatus] = useState<
    "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED"
  >(post.status);
  const [scheduledAt, setScheduledAt] = useState(post.scheduledAt ?? "");
  const [authorId, setAuthorId] = useState<string>(post.authorId ?? "");
  const [featuredImageUrl, setFeaturedImageUrl] = useState(
    post.featuredImageUrl
  );
  const [featuredImageAlt, setFeaturedImageAlt] = useState(
    post.featuredImageAlt
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    post.categories.map((c) => c.id)
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    post.tags.map((t) => t.id)
  );
  const [manualReadingTime, setManualReadingTime] = useState<string>("");

  // SEO
  const [metaTitle, setMetaTitle] = useState(post.seo.metaTitle);
  const [metaDescription, setMetaDescription] = useState(
    post.seo.metaDescription
  );
  const [ogImageUrl, setOgImageUrl] = useState(post.seo.ogImageUrl);
  const [canonicalUrl, setCanonicalUrl] = useState(post.seo.canonicalUrl);
  const [noIndex, setNoIndex] = useState(post.seo.noIndex);

  const [pickerTarget, setPickerTarget] = useState<
    "featured" | "og" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const computedReadingTime = useMemo(
    () => calculateReadingTimeMinutes(content),
    [content]
  );

  async function savePost(
    overrideStatus?: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED"
  ) {
    setError(null);
    setNotice(null);

    if (!dbConnected) {
      setError(
        "Database is not configured. Configure DATABASE_URL to save blog articles."
      );
      return;
    }

    const nextStatus = overrideStatus ?? status;
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          excerpt,
          content,
          status: nextStatus,
          scheduledAt:
            nextStatus === "SCHEDULED" && scheduledAt ? scheduledAt : null,
          authorId: authorId || null,
          featuredImageUrl,
          featuredImageAlt,
          readingTimeMinutes: manualReadingTime
            ? Number(manualReadingTime)
            : computedReadingTime,
          categoryIds: selectedCategories,
          tagIds: selectedTags,
          seo: {
            metaTitle,
            metaDescription,
            ogImageUrl,
            canonicalUrl,
            noIndex,
          },
        }),
      });
      const data = (await response.json()) as {
        post?: BlogPostDto;
        error?: string;
      };
      if (!response.ok || !data.post) {
        setError(data.error ?? "Failed to save article.");
        return;
      }

      setStatus(data.post.status);
      setNotice(`Saved "${data.post.title}" (${data.post.status}).`);
    } catch {
      setError("Network error saving article.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/posts"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Posts
          </Link>
          <div>
            <h1 className="font-heading text-xl font-bold text-navy-900">
              {title || "Edit Article"}
            </h1>
            <p className="text-xs text-slate-500">
              /blog/{slug} · Est. {manualReadingTime || computedReadingTime} min read
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/posts/${post.id}/preview`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={() => savePost("DRAFT")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          {canPublish ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => savePost("PUBLISHED")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Publish"}
            </button>
          ) : null}
        </div>
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: connect <code className="font-mono">DATABASE_URL</code> to save edits to MySQL.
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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column: Title, Slug, Excerpt, Tiptap Editor */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Article Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-navy-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase())}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Excerpt
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
              />
            </div>
          </div>

          <TiptapArticleEditor
            initialContent={content}
            onChange={setContent}
          />
        </div>

        {/* Sidebar: Publication, Author, Featured Image, Taxonomies, SEO */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Publishing & Schedule */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-heading text-sm font-bold text-navy-900">
              Publishing &amp; Schedule
            </h2>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as
                      | "DRAFT"
                      | "PUBLISHED"
                      | "SCHEDULED"
                      | "ARCHIVED"
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="DRAFT">DRAFT</option>
                {canPublish ? (
                  <>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                  </>
                ) : null}
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            {status === "SCHEDULED" ? (
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Schedule Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Author
                </label>
                <select
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                >
                  <option value="">Default Author</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Reading Time (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={manualReadingTime}
                  onChange={(e) => setManualReadingTime(e.target.value)}
                  placeholder={`${computedReadingTime} (auto)`}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => savePost()}
              className="w-full rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          {/* Featured Image */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-heading text-sm font-bold text-navy-900">
              Featured Image
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={featuredImageUrl}
                onChange={(e) => setFeaturedImageUrl(e.target.value)}
                placeholder="Select from Media Library"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("featured")}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <ImagePlus className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              value={featuredImageAlt}
              onChange={(e) => setFeaturedImageAlt(e.target.value)}
              placeholder="Featured image alt text"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          {/* Categories & Tags */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-sm font-bold text-navy-900">
                  Categories
                </h2>
                <Link
                  href="/admin/categories"
                  className="text-[11px] font-semibold text-electric-600 hover:underline"
                >
                  Manage
                </Link>
              </div>
              <div className="mt-2 space-y-1.5 max-h-36 overflow-y-auto">
                {categories.length === 0 ? (
                  <p className="text-xs text-slate-500">No categories yet.</p>
                ) : (
                  categories.map((cat) => {
                    const checked = selectedCategories.includes(cat.id);
                    return (
                      <label
                        key={cat.id}
                        className="flex items-center gap-2 text-xs text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedCategories((prev) =>
                              checked
                                ? prev.filter((id) => id !== cat.id)
                                : [...prev, cat.id]
                            )
                          }
                        />
                        {cat.name}
                      </label>
                    );
                  })
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-sm font-bold text-navy-900">
                  Tags
                </h2>
                <Link
                  href="/admin/tags"
                  className="text-[11px] font-semibold text-electric-600 hover:underline"
                >
                  Manage
                </Link>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.length === 0 ? (
                  <p className="text-xs text-slate-500">No tags yet.</p>
                ) : (
                  tags.map((tag) => {
                    const active = selectedTags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() =>
                          setSelectedTags((prev) =>
                            active
                              ? prev.filter((id) => id !== tag.id)
                              : [...prev, tag.id]
                          )
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? "bg-electric-600 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        #{tag.name}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-heading text-sm font-bold text-navy-900">
              SEO Metadata
            </h2>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder="SEO Title"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder="Meta Description"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={ogImageUrl}
                onChange={(e) => setOgImageUrl(e.target.value)}
                placeholder="Open Graph Image URL"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("og")}
                className="rounded-xl border border-slate-200 px-2.5 text-xs font-semibold"
              >
                Pick
              </button>
            </div>
            <input
              type="text"
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              placeholder="Canonical URL (optional)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <label className="inline-flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={noIndex}
                onChange={(e) => setNoIndex(e.target.checked)}
              />
              noindex (exclude from search engines)
            </label>
          </div>
        </aside>
      </div>

      <MediaPickerModal
        isOpen={pickerTarget !== null}
        acceptTypes={["image"]}
        onClose={() => setPickerTarget(null)}
        onSelect={(url, alt) => {
          if (pickerTarget === "featured") {
            setFeaturedImageUrl(url);
            if (!featuredImageAlt && alt) setFeaturedImageAlt(alt);
          } else if (pickerTarget === "og") {
            setOgImageUrl(url);
          }
          setPickerTarget(null);
        }}
      />
    </div>
  );
}
