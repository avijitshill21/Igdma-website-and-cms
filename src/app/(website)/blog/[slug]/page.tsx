import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TiptapContentRenderer } from "@/components/blog/TiptapContentRenderer";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { blogData } from "@/lib/blog-data";
import { homepageContent } from "@/lib/homepage-data";
import { getPublishedBlogPostBySlug } from "@/server/services/blog-service";

type BlogArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return blogData.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);

  if (!post) {
    return { title: "Article Not Found" };
  }

  return {
    title: post.seo.metaTitle || post.title,
    description: post.seo.metaDescription || post.excerpt,
    alternates: post.seo.canonicalUrl
      ? { canonical: post.seo.canonicalUrl }
      : undefined,
    openGraph: {
      title: post.seo.metaTitle || post.title,
      description: post.seo.metaDescription || post.excerpt,
      images: post.seo.ogImageUrl
        ? [{ url: post.seo.ogImageUrl }]
        : post.featuredImageUrl
          ? [{ url: post.featuredImageUrl }]
          : undefined,
    },
    robots: post.seo.noIndex ? { index: false, follow: false } : undefined,
  };
}

async function BlogArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const primaryCategory = post.categories[0]?.name ?? "Insights";

  return (
    <>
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
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 text-xs text-slate-500">
              <span>By {post.authorName}</span>
              <span>
                {post.readingTimeMinutes} min read
                {post.publishedAt
                  ? ` · ${new Date(post.publishedAt).toLocaleDateString()}`
                  : ""}
              </span>
            </div>

            {post.featuredImageUrl ? (
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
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

            {post.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="rounded-full border border-slate-200 bg-surface-subtle px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    #{tag.name}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
              <Link
                href="/blog"
                className="font-heading text-sm font-semibold text-electric-600 hover:text-navy-900"
              >
                &larr; Back to all articles
              </Link>
              <Link
                href="/services"
                className="rounded-xl bg-navy-900 px-4 py-2 font-heading text-xs font-semibold text-white transition-colors hover:bg-electric-500"
              >
                Explore IGDMA services &rarr;
              </Link>
            </div>
          </div>
        </Container>
      </article>

      <ContactCtaSection data={homepageContent.contactCta} />
    </>
  );
}

export default function BlogArticlePage({ params }: BlogArticlePageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-slate-500">
          Loading article...
        </div>
      }
    >
      <BlogArticleContent params={params} />
    </Suspense>
  );
}
