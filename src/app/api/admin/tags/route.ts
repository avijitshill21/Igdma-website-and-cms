import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/server/auth/guards";
import { db } from "@/server/db";
import { listBlogTags } from "@/server/services/blog-service";
import { taxonomyMutationSchema } from "@/server/validators/blog";

export async function GET() {
  try {
    await requirePermission("blog:edit");
    const result = await listBlogTags();
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load tags.";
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
    await requirePermission("blog:edit");
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = taxonomyMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid tag name or slug." },
        { status: 400 }
      );
    }

    const conflict = await db.tag.findUnique({
      where: { slug: parsed.data.slug },
      select: { id: true },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Tag slug "${parsed.data.slug}" already exists.` },
        { status: 409 }
      );
    }

    const tag = await db.tag.create({ data: parsed.data });
    revalidatePath("/admin/tags");
    revalidatePath("/blog");
    return NextResponse.json({ tag }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create tag.";
    const status = message.startsWith("Unauthorized")
      ? 401
      : message.startsWith("Forbidden")
        ? 403
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
