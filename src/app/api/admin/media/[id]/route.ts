import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import {
  deleteMediaAssetSafely,
  updateMediaAssetMetadata,
} from "@/server/services/media-service";
import { mediaMetadataUpdateSchema } from "@/server/validators/media";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("media:upload");
    const { id } = await context.params;

    if (id.startsWith("builtin-")) {
      return NextResponse.json(
        { error: "Built-in static brand assets cannot be edited here." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = mediaMetadataUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid metadata fields.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const asset = await updateMediaAssetMetadata(id, parsed.data, admin.userId);
    if (!asset) {
      return NextResponse.json(
        { error: "Media asset not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ asset });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update media.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("media:upload");
    const { id } = await context.params;

    if (id.startsWith("builtin-")) {
      return NextResponse.json(
        { error: "Built-in static brand assets cannot be deleted." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const url = new URL(request.url);
    const force = url.searchParams.get("force") === "true";

    const result = await deleteMediaAssetSafely(id, force, admin.userId);
    if (result.status === "not_found") {
      return NextResponse.json(
        { error: "Media asset not found." },
        { status: 404 }
      );
    }

    if (result.status === "in_use") {
      return NextResponse.json(
        {
          error:
            "This file is currently used in CMS content. Confirm force deletion to clear references safely.",
          inUse: true,
          references: result.references,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      deleted: true,
      remoteDeleted: result.remoteDeleted,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete media.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
