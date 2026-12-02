import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/server/auth/guards";
import { db } from "@/server/db";
import { taxonomyMutationSchema } from "@/server/validators/blog";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await requirePermission("blog:edit");
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = taxonomyMutationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid category name or slug." },
        { status: 400 }
      );
    }

    const category = await db.category.update({
      where: { id },
      data: parsed.data,
    });
    revalidatePath("/admin/categories");
    revalidatePath("/blog");
    return NextResponse.json({ category });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update category.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await requirePermission("blog:edit");
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const { id } = await context.params;
    await db.category.delete({ where: { id } });
    revalidatePath("/admin/categories");
    revalidatePath("/blog");
    return NextResponse.json({ deleted: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete category.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
