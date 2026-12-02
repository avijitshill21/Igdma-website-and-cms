import path from "node:path";
import { z } from "zod";
import type { MediaResourceType } from "@/types/media";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024; // 15 MB

export const ALLOWED_IMAGE_MIME_TYPES: Record<string, readonly string[]> = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "image/avif": [".avif"],
};

export const ALLOWED_DOCUMENT_MIME_TYPES: Record<string, readonly string[]> = {
  "application/pdf": [".pdf"],
  "text/plain": [".txt"],
  "text/csv": [".csv"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
  "application/vnd.ms-powerpoint": [".ppt"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": [
    ".pptx",
  ],
};

export interface ValidatedUploadMeta {
  resourceType: MediaResourceType;
  mimeType: string;
  extension: string;
  sanitizedFilename: string;
  sizeBytes: number;
}

/**
 * Sanitizes an incoming filename to prevent path traversal or control characters.
 */
export function sanitizeMediaFilename(originalName: string): string {
  const base = path.basename(originalName).trim();
  const cleaned = base
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return (cleaned || "untitled-asset").slice(0, 200);
}

/**
 * Validates file type, extension consistency, and size on the server before upload.
 */
export function validateMediaUploadFile(file: File):
  | { ok: true; data: ValidatedUploadMeta }
  | { ok: false; error: string } {
  if (!file || typeof file.name !== "string") {
    return { ok: false, error: "Please attach a valid file to upload." };
  }

  const sanitizedFilename = sanitizeMediaFilename(file.name);
  const ext = path.extname(sanitizedFilename).toLowerCase();
  const mimeType = (file.type || "").toLowerCase().trim();

  const imageExts = ALLOWED_IMAGE_MIME_TYPES[mimeType];
  if (imageExts) {
    if (ext && !imageExts.includes(ext)) {
      return {
        ok: false,
        error: `File extension "${ext}" does not match image MIME type "${mimeType}".`,
      };
    }
    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        error: "Image size must be between 1 byte and 10 MB.",
      };
    }
    return {
      ok: true,
      data: {
        resourceType: "image",
        mimeType,
        extension: ext || imageExts[0],
        sanitizedFilename,
        sizeBytes: file.size,
      },
    };
  }

  const docExts = ALLOWED_DOCUMENT_MIME_TYPES[mimeType];
  if (docExts) {
    if (ext && !docExts.includes(ext)) {
      return {
        ok: false,
        error: `File extension "${ext}" does not match document MIME type "${mimeType}".`,
      };
    }
    if (file.size <= 0 || file.size > MAX_DOCUMENT_BYTES) {
      return {
        ok: false,
        error: "Document size must be between 1 byte and 15 MB.",
      };
    }
    return {
      ok: true,
      data: {
        resourceType: "document",
        mimeType,
        extension: ext || docExts[0],
        sanitizedFilename,
        sizeBytes: file.size,
      },
    };
  }

  return {
    ok: false,
    error:
      "Unsupported file type. Allowed images: PNG, JPG, WEBP, GIF, AVIF. Allowed documents: PDF, TXT, CSV, DOC, DOCX, XLS, XLSX, PPT, PPTX.",
  };
}

export const mediaMetadataUpdateSchema = z.object({
  title: z.string().trim().max(255).optional().default(""),
  altText: z.string().trim().max(255).optional().default(""),
  caption: z.string().trim().max(500).optional().default(""),
  description: z.string().trim().max(2000).optional().default(""),
});

export type MediaMetadataUpdateInput = z.infer<typeof mediaMetadataUpdateSchema>;

export const mediaListQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  type: z.enum(["all", "image", "document"]).optional().default("all"),
});
