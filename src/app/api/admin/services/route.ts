import { NextResponse } from "next/server";
import { requirePermission } from "@/server/auth/guards";
import {
  createCmsService,
  listAdminServices,
} from "@/server/services/services-service";
import { serviceMutationSchema } from "@/server/validators/services";

export async function GET(request: Request) {
  try {
    await requirePermission("services:manage");

    const url = new URL(request.url);
    const search = url.searchParams.get("search") ?? "";
    const status = url.searchParams.get("status") ?? "ALL";

    const result = await listAdminServices({ search, status });
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load services.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requirePermission("services:manage");

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured. Configure DATABASE_URL first." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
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

    const service = await createCmsService(parsed.data, admin.userId);
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create service.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : message.includes("already exists")
          ? 409
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
