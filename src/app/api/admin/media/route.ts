import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/server/auth/guards";
import { getAdminSession } from "@/server/auth/session";
import {
  createMediaAssetRecord,
  listMediaAssets,
} from "@/server/services/media-service";
import {
  getStorageProviderStatus,
  uploadToCloudinary,
} from "@/server/services/media-storage";
import {
  mediaListQuerySchema,
  validateMediaUploadFile,
} from "@/server/validators/media";

export async function GET(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized: Admin sign-in required." },
        { status: 401 }
      );
    }

    const canViewMedia =
      hasPermission(session, "media:upload") ||
      hasPermission(session, "pages:read") ||
      hasPermission(session, "blog:edit");

    if (!canViewMedia) {
      return NextResponse.json(
        { error: "Forbidden: Missing media read permission." },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const parsedQuery = mediaListQuerySchema.safeParse({
      search: url.searchParams.get("search") ?? "",
      type: url.searchParams.get("type") ?? "all",
    });

    const query = parsedQuery.success
      ? parsedQuery.data
      : { search: "", type: "all" as const };

    const [{ assets, dbConnected }, storageStatus] = await Promise.all([
      listMediaAssets(query),
      Promise.resolve(getStorageProviderStatus()),
    ]);

    return NextResponse.json({
      assets,
      dbConnected,
      storageStatus,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load media library.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requirePermission("media:upload");

    const storageStatus = getStorageProviderStatus();
    if (!storageStatus.configured) {
      return NextResponse.json(
        {
          error: storageStatus.message,
          code: "STORAGE_NOT_CONFIGURED",
          storageStatus,
        },
        { status: 503 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          error:
            "Database is not configured. Configure DATABASE_URL to store media metadata.",
          code: "DB_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a file to upload." },
        { status: 400 }
      );
    }

    const validation = validateMediaUploadFile(file);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const titleRaw = formData.get("title");
    const altTextRaw = formData.get("altText");
    const captionRaw = formData.get("caption");
    const descriptionRaw = formData.get("description");

    const title =
      typeof titleRaw === "string" ? titleRaw.trim().slice(0, 255) : "";
    const altText =
      typeof altTextRaw === "string" ? altTextRaw.trim().slice(0, 255) : "";
    const caption =
      typeof captionRaw === "string" ? captionRaw.trim().slice(0, 500) : "";
    const description =
      typeof descriptionRaw === "string"
        ? descriptionRaw.trim().slice(0, 2000)
        : "";

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadToCloudinary({
      buffer,
      filename: validation.data.sanitizedFilename,
      mimeType: validation.data.mimeType,
      resourceType: validation.data.resourceType,
    });

    const asset = await createMediaAssetRecord({
      filename: validation.data.sanitizedFilename,
      title: title || validation.data.sanitizedFilename,
      mimeType: validation.data.mimeType,
      resourceType: validation.data.resourceType,
      sizeBytes: validation.data.sizeBytes,
      url: uploaded.url,
      storageProvider: "cloudinary",
      providerPublicId: uploaded.providerPublicId,
      altText:
        altText ||
        (validation.data.resourceType === "image"
          ? title || validation.data.sanitizedFilename
          : ""),
      caption,
      description,
      width: uploaded.width,
      height: uploaded.height,
      variants: uploaded.variants,
      uploadedById: admin.userId,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload media.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
