"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  FileText,
  ImagePlus,
  Search,
  Upload,
  X,
} from "lucide-react";
import type { MediaAssetDto, StorageConfigStatus } from "@/types/media";

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string, altText: string) => void;
  acceptTypes?: Array<"image" | "document">;
}

const FALLBACK_ASSETS: MediaAssetDto[] = [
  {
    id: "builtin-igdma-logo",
    filename: "igdma-logo.png",
    title: "IGDMA Brand Logo",
    mimeType: "image/png",
    resourceType: "image",
    sizeBytes: 0,
    url: "/images/igdma-logo.png",
    storageProvider: "builtin",
    providerPublicId: null,
    altText: "IGDMA official brand logo",
    caption: "",
    description: "",
    width: null,
    height: null,
    variants: {
      thumbnail: "/images/igdma-logo.png",
      original: "/images/igdma-logo.png",
    },
    createdAt: "",
    updatedAt: "",
    usageCount: 1,
    references: [],
    isBuiltin: true,
  },
];

/**
 * Reusable media library modal allowing page and post editors to search,
 * filter, upload, or select existing images and documents.
 */
export function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  acceptTypes = ["image", "document"],
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<MediaAssetDto[]>(FALLBACK_ASSETS);
  const [storageStatus, setStorageStatus] =
    useState<StorageConfigStatus | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "document">(
    acceptTypes.length === 1 ? acceptTypes[0] : "all"
  );
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    fetch("/api/admin/media")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            assets?: MediaAssetDto[];
            storageStatus?: StorageConfigStatus;
          } | null
        ) => {
          if (!active || !data) return;
          if (data.assets && data.assets.length > 0) {
            setAssets(data.assets);
          }
          if (data.storageStatus) {
            setStorageStatus(data.storageStatus);
          }
        }
      )
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isOpen]);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((asset) => {
      if (!acceptTypes.includes(asset.resourceType)) return false;
      if (typeFilter !== "all" && asset.resourceType !== typeFilter) return false;
      if (!q) return true;
      return (
        asset.title.toLowerCase().includes(q) ||
        asset.filename.toLowerCase().includes(q) ||
        asset.altText.toLowerCase().includes(q)
      );
    });
  }, [assets, acceptTypes, typeFilter, search]);

  if (!isOpen) return null;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    if (storageStatus && !storageStatus.configured) {
      setError(storageStatus.message);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("altText", altText || file.name);

      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        error?: string;
        asset?: MediaAssetDto;
      };

      if (!response.ok || !data.asset) {
        setError(data.error ?? "Upload failed.");
        return;
      }

      setAssets((prev) => [data.asset!, ...prev]);
      onSelect(data.asset.variants.large || data.asset.url, data.asset.altText);
      onClose();
    } catch {
      setError("Network error uploading file.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <ImagePlus
              className="h-5 w-5 text-electric-600"
              aria-hidden="true"
            />
            <h2 className="font-heading text-lg font-bold text-navy-900">
              Select or Upload Media
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media library"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {storageStatus && !storageStatus.configured ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Storage provider not configured</p>
              <p className="mt-0.5">{storageStatus.message}</p>
            </div>
          </div>
        ) : null}

        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Alt text for new upload (optional)"
              disabled={storageStatus ? !storageStatus.configured : false}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:outline-none disabled:bg-slate-100"
            />
            <label
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                storageStatus && !storageStatus.configured
                  ? "cursor-not-allowed bg-slate-200 text-slate-500"
                  : "cursor-pointer bg-electric-600 text-white hover:bg-electric-700"
              }`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploading ? "Uploading..." : "Upload File"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                onChange={handleFileChange}
                disabled={
                  uploading || (storageStatus ? !storageStatus.configured : false)
                }
                className="sr-only"
              />
            </label>
          </div>
          {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search media..."
              className="w-full rounded-xl border border-slate-200 py-1.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
            />
          </div>
          {acceptTypes.length > 1 ? (
            <div className="inline-flex rounded-xl border border-slate-200 p-0.5">
              {(["all", "image", "document"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize ${
                    typeFilter === t
                      ? "bg-navy-900 text-white"
                      : "text-slate-600 hover:text-navy-900"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-4 grid max-h-72 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
          {filteredAssets.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => {
                onSelect(asset.variants.large || asset.url, asset.altText);
                onClose();
              }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition hover:border-electric-500 hover:shadow-md"
            >
              <div className="relative flex h-28 w-full items-center justify-center bg-slate-100">
                {asset.resourceType === "image" ? (
                  <Image
                    src={asset.variants.thumbnail || asset.url}
                    alt={asset.altText || asset.title}
                    fill
                    sizes="220px"
                    className="object-cover"
                  />
                ) : (
                  <FileText className="h-8 w-8 text-electric-600" />
                )}
              </div>
              <div className="p-2.5">
                <p className="truncate text-xs font-semibold text-navy-900">
                  {asset.title || asset.filename}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {asset.altText || asset.mimeType}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
