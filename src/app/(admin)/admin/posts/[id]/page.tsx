import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { PostEditorClient } from "@/components/admin/blog/PostEditorClient";
import { getAdminAccessContext, hasPermission } from "@/server/auth/guards";
import {
  getAdminPostById,
  listBlogAuthors,
  listBlogCategories,
  listBlogTags,
} from "@/server/services/blog-service";

type AdminPostDetailProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminPostDetailRoute({
  params,
}: AdminPostDetailProps) {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const { id } = await params;

  const [post, catResult, tagResult, authors] = await Promise.all([
    getAdminPostById(id),
    listBlogCategories(),
    listBlogTags(),
    listBlogAuthors(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <PostEditorClient
        post={post}
        categories={catResult.categories}
        tags={tagResult.tags}
        authors={authors}
        canPublish={hasPermission(user, "blog:publish")}
        dbConnected={catResult.dbConnected}
      />
    </AdminShell>
  );
}
