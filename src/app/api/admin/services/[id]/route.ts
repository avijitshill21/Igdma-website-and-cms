import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import {
  deleteCmsService,
  getAdminServiceById,
  updateCmsService,
  updateCmsServiceStatus,
} from "@/server/services/services-service";
import {
  serviceMutationSchema,
  serviceStatusSchema,
} from "@/server/validators/services";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requirePermission("services:manage");
    const { id } = await context.params;

    const service = await getAdminServiceById(id);
    if (!service) {
      return NextResponse.json(
        { error: "Service not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ service });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch service.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("services:manage");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured. Configure DATABASE_URL first." },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (body && typeof body.statusOnly === "string") {
      const parsedStatus = serviceStatusSchema.safeParse(body.statusOnly);
      if (!parsedStatus.success) {
        return NextResponse.json(
          { error: "Invalid service status." },
          { status: 400 }
        );
      }
      const updated = await updateCmsServiceStatus(
        id,
        parsedStatus.data,
        admin.userId
      );
      if (!updated) {
        return NextResponse.json(
          { error: "Service not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ service: updated });
    }

    const parsed = serviceMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed. Please check the service fields.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const service = await updateCmsService(id, parsed.data, admin.userId);
    if (!service) {
      return NextResponse.json(
        { error: "Service not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ service });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update service.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : message.includes("already uses slug")
          ? 409
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("services:manage");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const url = new URL(request.url);
    const permanent = url.searchParams.get("permanent") === "true";

    const ok = await deleteCmsService(id, permanent, admin.userId);
    if (!ok) {
      return NextResponse.json(
        { error: "Service not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, permanent });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete service.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
