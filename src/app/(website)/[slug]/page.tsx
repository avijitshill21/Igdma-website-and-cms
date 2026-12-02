import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { Container } from "@/components/layout/Container";
import { getPublishedPageBySlug } from "@/server/services/pages-service";

type DynamicCmsPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: DynamicCmsPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);

  if (!page) {
    return { title: "Page Not Found" };
  }

  return {
    title: page.metaTitle ?? page.title,
    description: page.metaDescription ?? page.excerpt ?? undefined,
    alternates: page.canonicalUrl
      ? { canonical: page.canonicalUrl }
      : undefined,
    openGraph: {
      title: page.metaTitle ?? page.title,
      description: page.metaDescription ?? page.excerpt ?? undefined,
      images: page.ogImageUrl
        ? [{ url: page.ogImageUrl }]
        : page.featuredImageUrl
          ? [{ url: page.featuredImageUrl }]
          : undefined,
    },
    robots: page.noIndex ? { index: false, follow: false } : undefined,
  };
}

async function DynamicCmsPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);

  if (!page) {
    notFound();
  }

  const paragraphs = (page.content ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <BlockRenderer blocks={page.blocks} />
      {paragraphs.length > 0 ? (
        <section className="bg-white py-12 sm:py-16">
          <Container size="narrow">
            <div className="space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}

export default function DynamicCmsPage({ params }: DynamicCmsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-sm text-slate-500">
          Loading page...
        </div>
      }
    >
      <DynamicCmsPageContent params={params} />
    </Suspense>
  );
}
