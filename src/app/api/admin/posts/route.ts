import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/server/auth/guards";
import {
  createBlogPost,
  listAdminPosts,
} from "@/server/services/blog-service";
import { blogPostMutationSchema } from "@/server/validators/blog";

export async function GET(request: Request) {
  try {
    await requirePermission("blog:edit");
    const url = new URL(request.url);
    const search = url.searchParams.get("search") ?? "";
    const status = url.searchParams.get("status") ?? "ALL";
    const trash = url.searchParams.get("trash") === "true";

    const result = await listAdminPosts({ search, status, trash });
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load posts.";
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
    const admin = await requirePermission("blog:edit");

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured. Configure DATABASE_URL first." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = blogPostMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (
      (parsed.data.status === "PUBLISHED" ||
        parsed.data.status === "SCHEDULED") &&
      !hasPermission(admin, "blog:publish")
    ) {
      return NextResponse.json(
        { error: 'Forbidden: Missing permission "blog:publish".' },
        { status: 403 }
      );
    }

    const post = await createBlogPost(parsed.data, admin.userId);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create post.";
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
