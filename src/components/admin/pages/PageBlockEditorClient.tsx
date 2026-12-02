"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media/MediaPickerModal";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import {
  BLOCK_CATALOG,
  createDefaultBlockProps,
  DEFAULT_BLOCK_SETTINGS,
  type BlockSettings,
  type BlockType,
  type CmsPageBlock,
} from "@/types/blocks";
import type { AdminPageDetail } from "@/server/services/pages-service";
import {
  BlockFieldsEditor,
  FieldInput,
  FieldTextarea,
} from "./BlockFieldsEditor";
import { ResponsivePreviewFrame } from "./ResponsivePreviewFrame";

function toLocalDateTimeInput(isoString: string | null): string {
  if (!isoString) return "";
  return isoString.slice(0, 16);
}

export function PageBlockEditorClient({
  page,
  canUseCustomHtml,
}: {
  page: AdminPageDetail;
  canUseCustomHtml: boolean;
}) {
  const router = useRouter();
  const nextTempIdRef = useRef(1);

  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  const [excerpt, setExcerpt] = useState(page.excerpt);
  const [content, setContent] = useState(page.content);
  const [featuredImageUrl, setFeaturedImageUrl] = useState(
    page.featuredImageUrl
  );
  const [status, setStatus] = useState<
    "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED"
  >(page.status);
  const [scheduledAt, setScheduledAt] = useState(
    toLocalDateTimeInput(page.scheduledAt)
  );
  const [metaTitle, setMetaTitle] = useState(page.metaTitle);
  const [metaDescription, setMetaDescription] = useState(page.metaDescription);
  const [ogImageUrl, setOgImageUrl] = useState(page.ogImageUrl);
  const [canonicalUrl, setCanonicalUrl] = useState(page.canonicalUrl);
  const [noIndex, setNoIndex] = useState(page.noIndex);
  const [blocks, setBlocks] = useState<CmsPageBlock[]>(page.blocks);

  const [mediaTargetHandler, setMediaTargetHandler] = useState<{
    onSelect: (url: string, alt: string) => void;
  } | null>(null);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  function addBlock(type: BlockType) {
    const tempId = `temp-${nextTempIdRef.current}`;
    nextTempIdRef.current += 1;
    setBlocks((prev) => [
      ...prev,
      {
        id: tempId,
        type,
        schemaVersion: 1,
        sortOrder: prev.length,
        isVisible: true,
        settings: { ...DEFAULT_BLOCK_SETTINGS },
        props: createDefaultBlockProps(type),
      },
    ]);
  }

  function duplicateBlock(index: number) {
    const source = blocks[index];
    if (!source) return;
    const tempId = `temp-${nextTempIdRef.current}`;
    nextTempIdRef.current += 1;
    const clonedProps = JSON.parse(
      JSON.stringify(source.props)
    ) as CmsPageBlock["props"];
    const clonedSettings = { ...source.settings };

    setBlocks((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, {
        ...source,
        id: tempId,
        props: clonedProps,
        settings: clonedSettings,
      });
      return next.map((b, idx) => ({ ...b, sortOrder: idx }));
    });
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((b, idx) => ({ ...b, sortOrder: idx }));
    });
  }

  function toggleVisibility(index: number) {
    setBlocks((prev) =>
      prev.map((b, idx) =>
        idx === index ? { ...b, isVisible: !b.isVisible } : b
      )
    );
  }

  function removeBlock(index: number) {
    setBlocks((prev) =>
      prev
        .filter((_, idx) => idx !== index)
        .map((b, idx) => ({ ...b, sortOrder: idx }))
    );
  }

  function updateBlockProp(index: number, key: string, value: unknown) {
    setBlocks((prev) =>
      prev.map((b, idx) =>
        idx === index
          ? {
              ...b,
              props: {
                ...(b.props as unknown as Record<string, unknown>),
                [key]: value,
              } as unknown as CmsPageBlock["props"],
            }
          : b
      )
    );
  }

  function updateBlockSettings(index: number, nextSettings: BlockSettings) {
    setBlocks((prev) =>
      prev.map((b, idx) =>
        idx === index ? { ...b, settings: nextSettings } : b
      )
    );
  }

  async function savePage(
    nextStatus?: "DRAFT" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED"
  ) {
    setFeedback(null);
    setSaving(true);
    const resolvedStatus = nextStatus ?? status;

    try {
      const response = await fetch(`/api/admin/pages/${page.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          excerpt,
          content,
          featuredImageUrl,
          status: resolvedStatus,
          scheduledAt:
            resolvedStatus === "SCHEDULED" && scheduledAt
              ? new Date(scheduledAt).toISOString()
              : null,
          metaTitle,
          metaDescription,
          ogImageUrl,
          canonicalUrl,
          noIndex,
          blocks: blocks.map((b, idx) => ({
            id: b.id,
            type: b.type,
            schemaVersion: b.schemaVersion ?? 1,
            sortOrder: idx,
            isVisible: b.isVisible,
            settings: b.settings,
            props: b.props,
          })),
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to save page.",
        });
        setSaving(false);
        return;
      }

      setStatus(resolvedStatus);
      setFeedback({
        type: "success",
        text:
          resolvedStatus === "PUBLISHED"
            ? "Page saved and published live."
            : resolvedStatus === "SCHEDULED"
              ? "Page scheduled for publication."
              : "Page changes saved as draft.",
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Network error saving page." });
    } finally {
      setSaving(false);
    }
  }

  const starterBlocks = BLOCK_CATALOG.filter((b) => b.group === "Core Starter");
  const additionalBlocks = BLOCK_CATALOG.filter(
    (b) => b.group !== "Core Starter" && (!b.restricted || canUseCustomHtml)
  );

  return (
    <div className="space-y-6">
      <MediaPickerModal
        isOpen={mediaTargetHandler !== null}
        onClose={() => setMediaTargetHandler(null)}
        onSelect={(url, alt) => {
          mediaTargetHandler?.onSelect(url, alt);
        }}
      />

      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/pages"
            className="text-xs font-semibold text-electric-600 hover:text-navy-900"
          >
            &larr; Back to Pages
          </Link>
          <h1 className="mt-1 font-heading text-2xl font-bold text-navy-900">
            Block Editor: {title}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            <code>/{slug}</code> &bull; Status:{" "}
            <span className="font-semibold text-navy-900">{status}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-heading text-xs font-semibold ${
                mode === "edit"
                  ? "bg-navy-900 text-white"
                  : "text-navy-900 hover:bg-surface-subtle"
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-heading text-xs font-semibold ${
                mode === "preview"
                  ? "bg-navy-900 text-white"
                  : "text-navy-900 hover:bg-surface-subtle"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>

          <Link
            href={`/admin/pages/${page.id}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-heading text-xs font-semibold text-navy-900 hover:border-electric-500 hover:text-electric-600"
          >
            <span>Full Preview</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={() => savePage("DRAFT")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-navy-900 bg-white px-4 py-2 font-heading text-xs font-semibold text-navy-900 hover:bg-surface-subtle disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => savePage("PUBLISHED")}
            className="rounded-xl bg-electric-500 px-4 py-2 font-heading text-xs font-semibold text-white hover:bg-electric-600 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Publish"}
          </button>
        </div>
      </div>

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

      {mode === "preview" ? (
        <ResponsivePreviewFrame>
          <BlockRenderer blocks={blocks} />
        </ResponsivePreviewFrame>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left: Structured Block Builder */}
          <div className="space-y-5 xl:col-span-8">
            {/* Core & Extended Block Picker */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div>
                <p className="font-heading text-xs font-semibold uppercase tracking-wider text-electric-600">
                  Core Starter Blocks
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {starterBlocks.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addBlock(item.type)}
                      className="inline-flex items-center gap-1 rounded-xl border border-navy-900/15 bg-surface-subtle px-3 py-1.5 font-heading text-xs font-semibold text-navy-900 hover:border-electric-500 hover:bg-electric-500 hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Additional Section Blocks
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {additionalBlocks.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => addBlock(item.type)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:border-electric-500 hover:text-electric-600"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Blocks Stack */}
            {blocks.length > 0 ? (
              blocks.map((block, index) => (
                <div
                  key={block.id}
                  className={`rounded-2xl border bg-white p-5 shadow-2xs ${
                    block.isVisible
                      ? "border-slate-200"
                      : "border-dashed border-slate-300 opacity-70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-heading text-xs font-bold uppercase text-white">
                        {index + 1}. {block.type}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        v{block.schemaVersion}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label="Move block up"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === blocks.length - 1}
                        aria-label="Move block down"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateBlock(index)}
                        aria-label="Duplicate block"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-electric-600"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVisibility(index)}
                        aria-label="Toggle block visibility"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                      >
                        {block.isVisible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(index)}
                        aria-label="Remove block"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <BlockFieldsEditor
                    block={block}
                    onChangeProp={(key, val) => updateBlockProp(index, key, val)}
                    onChangeSettings={(next) =>
                      updateBlockSettings(index, next)
                    }
                    onRequestImagePick={(cb) =>
                      setMediaTargetHandler({ onSelect: cb })
                    }
                  />
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No blocks on this page yet. Add a Hero, Rich Text, Image &amp;
                Text, Services Grid, or CTA block above.
              </div>
            )}
          </div>

          {/* Right Sidebar: Page Meta, Media, SEO & Revisions */}
          <aside className="space-y-5 xl:col-span-4">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="font-heading text-sm font-bold text-navy-900">
                Page Details &amp; Status
              </h2>
              <FieldInput label="Page Title" value={title} onChange={setTitle} />
              <FieldInput label="URL Slug" value={slug} onChange={setSlug} />
              <FieldTextarea
                label="Excerpt"
                rows={2}
                value={excerpt}
                onChange={setExcerpt}
              />
              <FieldTextarea
                label="Fallback Content (Optional)"
                rows={3}
                value={content}
                onChange={setContent}
              />

              <div>
                <label className="block font-heading text-xs font-semibold text-navy-900">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(
                      e.target.value as
                        | "DRAFT"
                        | "SCHEDULED"
                        | "PUBLISHED"
                        | "ARCHIVED"
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-navy-900"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>

              {status === "SCHEDULED" ? (
                <div>
                  <label className="block font-heading text-xs font-semibold text-navy-900">
                    Scheduled Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-navy-900"
                  />
                </div>
              ) : null}

              <div>
                <FieldInput
                  label="Featured Image URL"
                  value={featuredImageUrl}
                  onChange={setFeaturedImageUrl}
                />
                <button
                  type="button"
                  onClick={() =>
                    setMediaTargetHandler({
                      onSelect: (url) => setFeaturedImageUrl(url),
                    })
                  }
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-electric-600 hover:text-navy-900"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Choose Featured Image</span>
                </button>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="font-heading text-sm font-bold text-navy-900">
                SEO Metadata
              </h2>
              <FieldInput
                label="SEO Title"
                value={metaTitle}
                onChange={setMetaTitle}
              />
              <FieldTextarea
                label="Meta Description"
                value={metaDescription}
                onChange={setMetaDescription}
              />
              <div>
                <FieldInput
                  label="Open Graph Image URL"
                  value={ogImageUrl}
                  onChange={setOgImageUrl}
                />
                <button
                  type="button"
                  onClick={() =>
                    setMediaTargetHandler({
                      onSelect: (url) => setOgImageUrl(url),
                    })
                  }
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-electric-600 hover:text-navy-900"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Choose OG Image</span>
                </button>
              </div>
              <FieldInput
                label="Canonical URL"
                value={canonicalUrl}
                onChange={setCanonicalUrl}
              />
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={noIndex}
                  onChange={(e) => setNoIndex(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Hide from search engines (noindex)</span>
              </label>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h2 className="font-heading text-sm font-bold text-navy-900">
                Revision History ({page.revisions.length})
              </h2>
              {page.revisions.length > 0 ? (
                <ul className="mt-3 space-y-2 text-xs text-slate-600">
                  {page.revisions.map((rev) => (
                    <li
                      key={rev.id}
                      className="rounded-xl bg-surface-subtle px-3 py-2"
                    >
                      <span className="font-semibold text-navy-900">
                        {rev.authorName}
                      </span>{" "}
                      &bull; {rev.createdAt.slice(0, 16).replace("T", " ")}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Revisions save automatically on each update.
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
