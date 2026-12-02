import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import { createCmsPage, listAdminPages } from "@/server/services/pages-service";
import { createPageSchema } from "@/server/validators/pages";

export async function GET() {
  try {
    await requirePermission("pages:read");
    const data = await listAdminPages();
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unauthorized request.";
    const status = message.startsWith("Forbidden") ? 403 : 401;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requirePermission("pages:edit");

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createPageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid page payload." },
        { status: 400 }
      );
    }

    if (parsed.data.status === "PUBLISHED") {
      await requirePermission("pages:publish");
    }

    const created = await createCmsPage(parsed.data, admin.userId);
    return NextResponse.json({ page: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create page.";
    const status = message.startsWith("Forbidden")
      ? 403
      : message.startsWith("Unauthorized")
        ? 401
        : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
