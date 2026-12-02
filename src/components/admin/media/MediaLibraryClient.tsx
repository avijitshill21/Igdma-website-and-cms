"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  MediaAssetDto,
  MediaUsageReference,
  StorageConfigStatus,
} from "@/types/media";

interface MediaLibraryClientProps {
  initialAssets: MediaAssetDto[];
  dbConnected: boolean;
  storageStatus: StorageConfigStatus;
  canUpload: boolean;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibraryClient({
  initialAssets,
  dbConnected,
  storageStatus,
  canUpload,
}: MediaLibraryClientProps) {
  const [assets, setAssets] = useState<MediaAssetDto[]>(initialAssets);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "document">(
    "all"
  );

  // Upload state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadAltText, setUploadAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  // Inspector / Edit modal state
  const [selectedAsset, setSelectedAsset] = useState<MediaAssetDto | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAltText, setEditAltText] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingMeta, setSavingMeta] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Safe delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetDto | null>(null);
  const [inUseRefs, setInUseRefs] = useState<MediaUsageReference[]>([]);
  const [requiresForceConfirm, setRequiresForceConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((asset) => {
      if (typeFilter !== "all" && asset.resourceType !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        asset.title.toLowerCase().includes(q) ||
        asset.filename.toLowerCase().includes(q) ||
        asset.altText.toLowerCase().includes(q) ||
        asset.caption.toLowerCase().includes(q) ||
        asset.description.toLowerCase().includes(q)
      );
    });
  }, [assets, search, typeFilter]);

  function openInspector(asset: MediaAssetDto) {
    setSelectedAsset(asset);
    setEditTitle(asset.title);
    setEditAltText(asset.altText);
    setEditCaption(asset.caption);
    setEditDescription(asset.description);
    setBannerError(null);
  }

  async function handleCopyUrl(id: string, url: string) {
    try {
      const fullUrl =
        url.startsWith("http") || typeof window === "undefined"
          ? url
          : `${window.location.origin}${url}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setBannerError("Clipboard access was blocked by the browser.");
    }
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setBannerError(null);
    setBannerSuccess(null);

    if (!storageStatus.configured) {
      setBannerError(storageStatus.message);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (uploadTitle.trim()) formData.append("title", uploadTitle.trim());
      if (uploadAltText.trim()) formData.append("altText", uploadAltText.trim());

      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as {
        asset?: MediaAssetDto;
        error?: string;
      };

      if (!response.ok || !data.asset) {
        setBannerError(data.error ?? "Failed to upload file.");
        return;
      }

      setAssets((prev) => [data.asset!, ...prev]);
      setUploadTitle("");
      setUploadAltText("");
      setBannerSuccess(`Uploaded "${data.asset.filename}" to Cloudinary.`);
    } catch {
      setBannerError("Network error while uploading file.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveMetadata(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAsset || selectedAsset.isBuiltin) return;

    setSavingMeta(true);
    setBannerError(null);
    setBannerSuccess(null);

    try {
      const response = await fetch(`/api/admin/media/${selectedAsset.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          altText: editAltText,
          caption: editCaption,
          description: editDescription,
        }),
      });
      const data = (await response.json()) as {
        asset?: MediaAssetDto;
        error?: string;
      };
      if (!response.ok || !data.asset) {
        setBannerError(data.error ?? "Failed to save metadata.");
        return;
      }

      setAssets((prev) =>
        prev.map((item) => (item.id === data.asset!.id ? data.asset! : item))
      );
      setSelectedAsset(data.asset);
      setBannerSuccess(`Updated metadata for "${data.asset.title}".`);
    } catch {
      setBannerError("Network error while saving metadata.");
    } finally {
      setSavingMeta(false);
    }
  }

  function startDelete(asset: MediaAssetDto) {
    setDeleteTarget(asset);
    setInUseRefs(asset.references);
    setRequiresForceConfirm(asset.usageCount > 0);
    setBannerError(null);
  }

  async function confirmDelete(force: boolean) {
    if (!deleteTarget) return;
    setDeleting(true);
    setBannerError(null);

    try {
      const response = await fetch(
        `/api/admin/media/${deleteTarget.id}${force ? "?force=true" : ""}`,
        { method: "DELETE" }
      );
      const data = (await response.json()) as {
        deleted?: boolean;
        inUse?: boolean;
        references?: MediaUsageReference[];
        error?: string;
      };

      if (response.status === 409 && data.inUse) {
        setInUseRefs(data.references ?? []);
        setRequiresForceConfirm(true);
        return;
      }

      if (!response.ok || !data.deleted) {
        setBannerError(data.error ?? "Failed to delete media asset.");
        setDeleteTarget(null);
        return;
      }

      setAssets((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (selectedAsset?.id === deleteTarget.id) {
        setSelectedAsset(null);
      }
      setBannerSuccess(`Deleted "${deleteTarget.filename}".`);
      setDeleteTarget(null);
      setInUseRefs([]);
      setRequiresForceConfirm(false);
    } catch {
      setBannerError("Network error while deleting file.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Media Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload, organize, preview, and manage images and documents across IGDMA CMS.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
              storageStatus.configured
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {storageStatus.configured
              ? `Cloudinary Ready (${storageStatus.folder})`
              : "Storage Provider Not Configured"}
          </span>
        </div>
      </div>

      {/* Clear Storage Provider Configuration Error State */}
      {!storageStatus.configured ? (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold">
                Cloudinary Media Storage Is Not Configured
              </p>
              <p className="text-amber-900">{storageStatus.message}</p>
              <p className="text-xs text-amber-800">
                Add{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  CLOUDINARY_CLOUD_NAME
                </code>
                ,{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  CLOUDINARY_API_KEY
                </code>
                , and{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  CLOUDINARY_API_SECRET
                </code>{" "}
                to your <code className="font-mono">.env.local</code> or server environment settings to enable uploads, optimized variants, and remote deletion.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {!dbConnected ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
          Database preview mode: configure <code className="font-mono">DATABASE_URL</code> to persist uploaded file metadata and usage tracking.
        </div>
      ) : null}

      {bannerError ? (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{bannerError}</span>
          <button
            type="button"
            onClick={() => setBannerError(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {bannerSuccess ? (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{bannerSuccess}</span>
          <button
            type="button"
            onClick={() => setBannerSuccess(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Upload Panel */}
      {canUpload ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Title (optional)
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g., Q4 Strategy Deck or Hero Banner"
                disabled={!storageStatus.configured || uploading}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Alt Text (for images)
              </label>
              <input
                type="text"
                value={uploadAltText}
                onChange={(e) => setUploadAltText(e.target.value)}
                placeholder="Concise accessible description"
                disabled={!storageStatus.configured || uploading}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-50"
              />
            </div>
            <label
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                storageStatus.configured && !uploading
                  ? "cursor-pointer bg-electric-600 text-white hover:bg-electric-700"
                  : "cursor-not-allowed bg-slate-200 text-slate-500"
              }`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploading ? "Uploading..." : "Upload Image / Document"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleFileUpload}
                disabled={!storageStatus.configured || uploading}
                className="sr-only"
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Supported images: PNG, JPG, WEBP, GIF, AVIF (up to 10 MB). Supported documents: PDF, TXT, CSV, DOC, DOCX, XLS, XLSX, PPT, PPTX (up to 15 MB).
          </p>
        </div>
      ) : null}

      {/* Search, Filter & View Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, filename, alt text, or caption..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {(["all", "image", "document"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  typeFilter === t
                    ? "bg-navy-900 text-white"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                {t === "all" ? "All Files" : `${t}s`}
              </button>
            ))}
          </div>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={`rounded-lg p-1.5 transition ${
              viewMode === "grid"
                ? "bg-navy-900 text-white"
                : "text-slate-500 hover:text-navy-900"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            className={`rounded-lg p-1.5 transition ${
              viewMode === "list"
                ? "bg-navy-900 text-white"
                : "text-slate-500 hover:text-navy-900"
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredAssets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ImageIcon
            className="mx-auto h-10 w-10 text-slate-300"
            aria-hidden="true"
          />
          <p className="mt-3 font-heading text-base font-semibold text-navy-900">
            No matching media files
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Adjust your search or filter, or upload a new image or document above.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* Grid View */
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-electric-400"
            >
              <button
                type="button"
                onClick={() => openInspector(asset)}
                className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-slate-100 text-left"
              >
                {asset.resourceType === "image" ? (
                  <Image
                    src={asset.variants.thumbnail || asset.url}
                    alt={asset.altText || asset.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <FileText className="h-10 w-10 text-electric-600" />
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-700 shadow-xs">
                      {asset.mimeType.split("/").pop()}
                    </span>
                  </div>
                )}
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <button
                    type="button"
                    onClick={() => openInspector(asset)}
                    className="line-clamp-1 text-left font-heading text-sm font-semibold text-navy-900 hover:text-electric-600"
                  >
                    {asset.title}
                  </button>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {asset.filename} · {formatBytes(asset.sizeBytes)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        asset.usageCount > 0
                          ? "bg-electric-50 text-electric-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {asset.usageCount > 0
                        ? `Used (${asset.usageCount})`
                        : "Unused"}
                    </span>
                    {asset.width && asset.height ? (
                      <span className="text-[11px] text-slate-400">
                        {asset.width}×{asset.height}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(asset.id, asset.url)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-electric-600"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy URL
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openInspector(asset)}
                      className="text-xs font-semibold text-electric-600 hover:text-electric-700"
                    >
                      Edit
                    </button>
                    {!asset.isBuiltin && canUpload ? (
                      <button
                        type="button"
                        onClick={() => startDelete(asset)}
                        aria-label={`Delete ${asset.title}`}
                        className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openInspector(asset)}
                        className="flex items-center gap-3 text-left"
                      >
                        <div className="relative flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                          {asset.resourceType === "image" ? (
                            <Image
                              src={asset.variants.thumbnail || asset.url}
                              alt={asset.altText || asset.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : (
                            <FileText className="h-5 w-5 text-electric-600" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">
                            {asset.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {asset.filename}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {asset.mimeType}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatBytes(asset.sizeBytes)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          asset.usageCount > 0
                            ? "bg-electric-50 text-electric-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {asset.usageCount > 0
                          ? `Used (${asset.usageCount})`
                          : "Unused"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(asset.id, asset.url)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {copiedId === asset.id ? "Copied" : "Copy URL"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openInspector(asset)}
                          className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-navy-800"
                        >
                          Preview / Edit
                        </button>
                        {!asset.isBuiltin && canUpload ? (
                          <button
                            type="button"
                            onClick={() => startDelete(asset)}
                            aria-label={`Delete ${asset.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Preview & Metadata Edit Modal */}
      {selectedAsset ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-heading text-lg font-bold text-navy-900">
                  {selectedAsset.title}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedAsset.filename} · {selectedAsset.mimeType} ·{" "}
                  {formatBytes(selectedAsset.sizeBytes)}
                  {selectedAsset.width && selectedAsset.height
                    ? ` · ${selectedAsset.width}×${selectedAsset.height}px`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAsset(null)}
                aria-label="Close preview"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-2">
              {/* Left: File Preview & URLs */}
              <div className="space-y-4">
                <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                  {selectedAsset.resourceType === "image" ? (
                    <Image
                      src={selectedAsset.variants.medium || selectedAsset.url}
                      alt={selectedAsset.altText || selectedAsset.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 420px"
                      className="object-contain p-2"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 p-6 text-center">
                      <FileText className="h-14 w-14 text-electric-600" />
                      <p className="text-sm font-semibold text-navy-900">
                        {selectedAsset.filename}
                      </p>
                      <a
                        href={selectedAsset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                      >
                        Open Document
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                {/* Copy URLs */}
                <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Delivery URLs
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={selectedAsset.url}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyUrl("modal-orig", selectedAsset.url)
                      }
                      className="shrink-0 rounded-lg bg-electric-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-electric-700"
                    >
                      {copiedId === "modal-orig" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  {selectedAsset.variants.medium ||
                  selectedAsset.variants.large ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {selectedAsset.variants.thumbnail ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyUrl(
                              "var-thumb",
                              selectedAsset.variants.thumbnail!
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-electric-400"
                        >
                          {copiedId === "var-thumb"
                            ? "Copied Thumb"
                            : "Copy Thumb (320w)"}
                        </button>
                      ) : null}
                      {selectedAsset.variants.medium ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyUrl(
                              "var-med",
                              selectedAsset.variants.medium!
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-electric-400"
                        >
                          {copiedId === "var-med"
                            ? "Copied 1024w"
                            : "Copy WebP/Auto (1024w)"}
                        </button>
                      ) : null}
                      {selectedAsset.variants.large ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyUrl(
                              "var-lg",
                              selectedAsset.variants.large!
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-electric-400"
                        >
                          {copiedId === "var-lg"
                            ? "Copied 1600w"
                            : "Copy Large (1600w)"}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {/* Usage references */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Active References ({selectedAsset.usageCount})
                  </p>
                  {selectedAsset.references.length === 0 ? (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Not referenced by any page, post, portfolio item, or SEO entry.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1 text-xs text-slate-700">
                      {selectedAsset.references.map((ref) => (
                        <li key={`${ref.kind}-${ref.id}`} className="truncate">
                          • {ref.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Right: Metadata Editor */}
              <form onSubmit={handleSaveMetadata} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Title
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    disabled={selectedAsset.isBuiltin || !canUpload}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Alt Text
                  </label>
                  <input
                    type="text"
                    value={editAltText}
                    onChange={(e) => setEditAltText(e.target.value)}
                    disabled={selectedAsset.isBuiltin || !canUpload}
                    placeholder="Accessible image description"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Caption
                  </label>
                  <input
                    type="text"
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    disabled={selectedAsset.isBuiltin || !canUpload}
                    placeholder="Optional figure caption"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    disabled={selectedAsset.isBuiltin || !canUpload}
                    placeholder="Internal notes or extended media description"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                {!selectedAsset.isBuiltin && canUpload ? (
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => startDelete(selectedAsset)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete File
                    </button>
                    <button
                      type="submit"
                      disabled={savingMeta}
                      className="rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
                    >
                      {savingMeta ? "Saving..." : "Save Metadata"}
                    </button>
                  </div>
                ) : null}
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* Safe In-Use Deletion Confirmation Modal */}
      {deleteTarget ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className={`mt-0.5 h-6 w-6 shrink-0 ${
                  requiresForceConfirm ? "text-amber-600" : "text-red-600"
                }`}
              />
              <div>
                <h3 className="font-heading text-lg font-bold text-navy-900">
                  {requiresForceConfirm
                    ? "File Is Currently In Use"
                    : "Delete Media File?"}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {requiresForceConfirm
                    ? `"${deleteTarget.title}" is currently referenced in ${inUseRefs.length} CMS location(s). Deleting it will safely clear those references.`
                    : `Are you sure you want to permanently delete "${deleteTarget.title}" from the library and storage?`}
                </p>
              </div>
            </div>

            {requiresForceConfirm && inUseRefs.length > 0 ? (
              <ul className="mt-4 max-h-40 space-y-1.5 overflow-y-auto rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                {inUseRefs.map((ref) => (
                  <li key={`${ref.kind}-${ref.id}`}>• {ref.label}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setInUseRefs([]);
                  setRequiresForceConfirm(false);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => confirmDelete(requiresForceConfirm)}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting
                  ? "Deleting..."
                  : requiresForceConfirm
                    ? "Delete & Clear References"
                    : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
