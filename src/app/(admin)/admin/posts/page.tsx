import { AdminShell } from "@/components/admin/AdminShell";
import { PostsManagerClient } from "@/components/admin/blog/PostsManagerClient";
import { getAdminAccessContext } from "@/server/auth/guards";
import { listAdminPosts } from "@/server/services/blog-service";

export default async function AdminPostsRoute() {
  const { user, isPreviewMode } = await getAdminAccessContext();
  const [active, trashed] = await Promise.all([
    listAdminPosts({ trash: false }),
    listAdminPosts({ trash: true }),
  ]);

  return (
    <AdminShell user={user} isPreviewMode={isPreviewMode}>
      <PostsManagerClient
        initialPosts={active.posts}
        initialTrashPosts={trashed.posts}
        dbConnected={active.dbConnected}
      />
    </AdminShell>
  );
}
