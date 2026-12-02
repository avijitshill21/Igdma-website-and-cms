import { createHash, randomUUID } from "node:crypto";
import type {
  MediaResourceType,
  MediaVariants,
  StorageConfigStatus,
} from "@/types/media";

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

function readCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? "";
  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "igdma-cms";

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret, folder };
}

/**
 * Checks whether Cloudinary storage credentials are configured without leaking secret values.
 */
export function getStorageProviderStatus(): StorageConfigStatus {
  const missingEnvVars: string[] = [];
  if (!process.env.CLOUDINARY_CLOUD_NAME?.trim()) {
    missingEnvVars.push("CLOUDINARY_CLOUD_NAME");
  }
  if (!process.env.CLOUDINARY_API_KEY?.trim()) {
    missingEnvVars.push("CLOUDINARY_API_KEY");
  }
  if (!process.env.CLOUDINARY_API_SECRET?.trim()) {
    missingEnvVars.push("CLOUDINARY_API_SECRET");
  }

  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "igdma-cms";
  const configured = missingEnvVars.length === 0;

  return {
    configured,
    provider: "cloudinary",
    missingEnvVars,
    folder,
    message: configured
      ? `Cloudinary storage configured (folder: ${folder}).`
      : `Cloudinary storage is not configured. Missing environment variables: ${missingEnvVars.join(", ")}.`,
  };
}

/**
 * Generates a Cloudinary SHA-1 signature for server-authenticated API calls.
 */
export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const canonical = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return createHash("sha1")
    .update(`${canonical}${apiSecret}`)
    .digest("hex");
}

/**
 * Generates responsive, format-optimized Cloudinary delivery variants.
 */
export function buildCloudinaryImageVariants(
  cloudName: string,
  publicId: string,
  originalUrl: string
): MediaVariants {
  const base = `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/image/upload`;
  const encodedId = publicId
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  const thumbnail = `${base}/c_fill,w_320,h_240,g_auto,f_auto,q_auto/${encodedId}`;
  const small = `${base}/c_limit,w_640,f_auto,q_auto/${encodedId}`;
  const medium = `${base}/c_limit,w_1024,f_auto,q_auto/${encodedId}`;
  const large = `${base}/c_limit,w_1600,f_auto,q_auto/${encodedId}`;

  return {
    thumbnail,
    small,
    medium,
    large,
    original: originalUrl,
    srcSet: `${small} 640w, ${medium} 1024w, ${large} 1600w`,
  };
}

export interface UploadedStorageResult {
  url: string;
  providerPublicId: string;
  width: number | null;
  height: number | null;
  variants: MediaVariants;
}

/**
 * Uploads a validated file buffer to Cloudinary via server-signed upload API.
 */
export async function uploadToCloudinary(input: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  resourceType: MediaResourceType;
}): Promise<UploadedStorageResult> {
  const config = readCloudinaryConfig();
  if (!config) {
    throw new Error(getStorageProviderStatus().message);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const cloudinaryType = input.resourceType === "image" ? "image" : "raw";
  const safeSlug = input.filename
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  const publicIdCore = `${safeSlug || "asset"}-${randomUUID().slice(0, 8)}`;

  const signature = signCloudinaryParams(
    {
      folder: config.folder,
      public_id: publicIdCore,
      timestamp,
    },
    config.apiSecret
  );

  const formData = new FormData();
  const arrayBuffer = input.buffer.buffer.slice(
    input.buffer.byteOffset,
    input.buffer.byteOffset + input.buffer.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], { type: input.mimeType });
  formData.append("file", blob, input.filename);
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", config.folder);
  formData.append("public_id", publicIdCore);
  formData.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/${cloudinaryType}/upload`;
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(
      errorBody?.error?.message ||
        `Cloudinary upload failed with HTTP ${response.status}.`
    );
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
  };

  if (!data.secure_url || !data.public_id) {
    throw new Error("Cloudinary returned an incomplete upload response.");
  }

  const variants: MediaVariants =
    input.resourceType === "image"
      ? buildCloudinaryImageVariants(
          config.cloudName,
          data.public_id,
          data.secure_url
        )
      : { original: data.secure_url };

  return {
    url: data.secure_url,
    providerPublicId: data.public_id,
    width: typeof data.width === "number" ? data.width : null,
    height: typeof data.height === "number" ? data.height : null,
    variants,
  };
}

/**
 * Deletes a remote asset from Cloudinary using a signed destroy request.
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: MediaResourceType
): Promise<{ deleted: boolean; error?: string }> {
  const config = readCloudinaryConfig();
  if (!config) {
    return { deleted: false, error: "Cloudinary is not configured." };
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const cloudinaryType = resourceType === "image" ? "image" : "raw";
  const signature = signCloudinaryParams(
    { public_id: publicId, timestamp },
    config.apiSecret
  );

  const formData = new FormData();
  formData.append("public_id", publicId);
  formData.append("api_key", config.apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/${cloudinaryType}/destroy`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      return {
        deleted: false,
        error: `Cloudinary destroy failed with HTTP ${response.status}.`,
      };
    }
    return { deleted: true };
  } catch (error) {
    return {
      deleted: false,
      error: error instanceof Error ? error.message : "Network error deleting asset.",
    };
  }
}
