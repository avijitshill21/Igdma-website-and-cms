import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TiptapContentRenderer } from "@/components/blog/TiptapContentRenderer";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { getAdminAccessContext } from "@/server/auth/guards";
import { getAdminPostById } from "@/server/services/blog-service";

type AdminPostPreviewProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminPostPreviewRoute({
  params,
}: AdminPostPreviewProps) {
  await getAdminAccessContext();
  const { id } = await params;
  const post = await getAdminPostById(id);

  if (!post) {
    notFound();
  }

  const primaryCategory = post.categories[0]?.name ?? "Insights";

  return (
    <>
      <div className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-center text-xs font-semibold text-amber-950">
        Preview Mode ({post.status}) —{" "}
        <Link
          href={`/admin/posts/${post.id}`}
          className="underline hover:text-navy-900"
        >
          Back to Editor
        </Link>
      </div>

      <PageHeader
        eyebrow={`${primaryCategory} • ${post.readingTimeMinutes} min read`}
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[
          { label: "Blog", href: "/blog" },
          { label: primaryCategory },
        ]}
      />

      <article className="bg-white py-14 sm:py-20">
        <Container size="narrow">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 text-xs text-slate-500">
            <span>By {post.authorName}</span>
            <span>{post.readingTimeMinutes} min read</span>
          </div>

          {post.featuredImageUrl ? (
            <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
              <Image
                src={post.featuredImageUrl}
                alt={post.featuredImageAlt || post.title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          ) : null}

          <TiptapContentRenderer document={post.content} />
        </Container>
      </article>
    </>
  );
}
