import { redirect } from "next/navigation";

export default function AdminBlogRedirectRoute() {
  redirect("/admin/posts");
}
