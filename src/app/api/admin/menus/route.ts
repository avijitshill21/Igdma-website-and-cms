import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import {
  getNavigationSettings,
  saveNavigationSettings,
} from "@/server/services/navigation-service";
import { navigationSettingsSchema } from "@/server/validators/navigation";

export async function GET() {
  try {
    await requirePermission("menus:manage");
    const result = await getNavigationSettings();
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load menus.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await requirePermission("menus:manage");

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured. Configure DATABASE_URL first." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = navigationSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed. Check menu labels and URLs.",
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const settings = await saveNavigationSettings(parsed.data, admin.userId);
    return NextResponse.json({ settings });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save menus.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
