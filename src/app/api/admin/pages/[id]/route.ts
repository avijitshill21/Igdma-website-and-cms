import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import {
  getAdminPageById,
  permanentlyDeleteCmsPage,
  restoreCmsPage,
  softDeleteCmsPage,
  updateCmsPage,
  updateCmsPageStatus,
} from "@/server/services/pages-service";
import {
  updatePageActionSchema,
  updatePageSchema,
} from "@/server/validators/pages";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requirePermission("pages:read");
    const { id } = await context.params;
    const page = await getAdminPageById(id, { includeTrashed: true });

    if (!page) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }

    return NextResponse.json({ page });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unauthorized request.";
    const status = message.startsWith("Forbidden") ? 403 : 401;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("pages:edit");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;

    // Quick status change or restore from trash
    if (!("title" in body) && !("blocks" in body)) {
      const parsedAction = updatePageActionSchema.safeParse(body);
      if (!parsedAction.success) {
        return NextResponse.json(
          { error: "Invalid page action payload." },
          { status: 400 }
        );
      }

      if (parsedAction.data.restore) {
        const restored = await restoreCmsPage(id, admin.userId);
        return NextResponse.json({ page: restored });
      }

      if (parsedAction.data.status) {
        if (
          parsedAction.data.status === "PUBLISHED" ||
          parsedAction.data.status === "SCHEDULED"
        ) {
          await requirePermission("pages:publish");
        }
        const updated = await updateCmsPageStatus(
          id,
          parsedAction.data.status,
          admin.userId,
          parsedAction.data.scheduledAt
        );
        return NextResponse.json({ page: updated });
      }
    }

    const parsed = updatePageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid page payload." },
        { status: 400 }
      );
    }

    if (
      parsed.data.status === "PUBLISHED" ||
      parsed.data.status === "SCHEDULED"
    ) {
      await requirePermission("pages:publish");
    }

    const hasCustomHtml = parsed.data.blocks.some(
      (b) => b.type === "custom-html"
    );
    if (
      hasCustomHtml &&
      admin.roleName !== "SUPER_ADMIN" &&
      !admin.permissions.includes("blocks:custom_html")
    ) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Custom HTML blocks require SUPER_ADMIN or blocks:custom_html permission.",
        },
        { status: 403 }
      );
    }

    const updated = await updateCmsPage(id, parsed.data, admin.userId);
    return NextResponse.json({ page: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update page.";
    const status = message.startsWith("Forbidden")
      ? 403
      : message.startsWith("Unauthorized")
        ? 401
        : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("pages:publish");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const permanent = searchParams.get("permanent") === "true";

    if (permanent) {
      await permanentlyDeleteCmsPage(id, admin.userId);
    } else {
      await softDeleteCmsPage(id, admin.userId);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete page.";
    const status = message.startsWith("Forbidden")
      ? 403
      : message.startsWith("Unauthorized")
        ? 401
        : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
