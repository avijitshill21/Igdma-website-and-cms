import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import { duplicateCmsPage } from "@/server/services/pages-service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  try {
    const admin = await requirePermission("pages:edit");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const duplicated = await duplicateCmsPage(id, admin.userId);
    return NextResponse.json({ page: duplicated }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to duplicate page.";
    const status = message.startsWith("Forbidden")
      ? 403
      : message.startsWith("Unauthorized")
        ? 401
        : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
