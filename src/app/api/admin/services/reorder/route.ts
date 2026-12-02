import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import { reorderCmsServices } from "@/server/services/services-service";
import { serviceReorderSchema } from "@/server/validators/services";

export async function PATCH(request: Request) {
  try {
    const admin = await requirePermission("services:manage");

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = serviceReorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid service order payload." },
        { status: 400 }
      );
    }

    await reorderCmsServices(parsed.data.orderedIds, admin.userId);
    return NextResponse.json({ reordered: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to reorder services.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
