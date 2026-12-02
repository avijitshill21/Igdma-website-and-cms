import { NextResponse } from "next/server";
import { hasPermission, requirePermission } from "@/server/auth/guards";
import {
  getAdminPostById,
  manageBlogPostTrash,
  updateBlogPost,
} from "@/server/services/blog-service";
import { blogPostMutationSchema } from "@/server/validators/blog";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    await requirePermission("blog:edit");
    const { id } = await context.params;
    const post = await getAdminPostById(id);
    if (!post) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch article.";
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
    const admin = await requirePermission("blog:edit");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (body && body.action === "restore") {
      const ok = await manageBlogPostTrash(id, "restore", admin.userId);
      if (!ok) {
        return NextResponse.json(
          { error: "Article not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ restored: true });
    }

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

    const post = await updateBlogPost(id, parsed.data, admin.userId);
    if (!post) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }
    return NextResponse.json({ post });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update article.";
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
    const admin = await requirePermission("blog:edit");
    const { id } = await context.params;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const url = new URL(request.url);
    const permanent = url.searchParams.get("permanent") === "true";

    const ok = await manageBlogPostTrash(
      id,
      permanent ? "delete" : "trash",
      admin.userId
    );
    if (!ok) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, permanent });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete article.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
