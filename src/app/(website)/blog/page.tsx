import type { Metadata } from "next";
import { Suspense } from "react";
import { BlogList } from "@/components/blog/BlogList";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactCtaSection } from "@/components/sections/ContactCtaSection";
import { homepageContent } from "@/lib/homepage-data";
import { getPublishedBlogPosts } from "@/server/services/blog-service";

export const metadata: Metadata = {
  title: "Blog & Insights",
  description:
    "Digital marketing, SEO, paid media, branding, and growth insights from the IGDMA editorial team.",
};

async function BlogListLoader() {
  const posts = await getPublishedBlogPosts();
  return <BlogList posts={posts} />;
}

export default function BlogPage() {
  return (
    <>
      <PageHeader
        eyebrow="Insights & Posts"
        title="Growth Insights & Agency Articles"
        description="Strategic perspectives on SEO, paid acquisition, web architecture, branding, and retention systems."
        breadcrumbs={[{ label: "Blog" }]}
      />

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <Suspense
            fallback={
              <div className="py-12 text-center text-sm text-slate-500">
                Loading articles...
              </div>
            }
          >
            <BlogListLoader />
          </Suspense>
        </Container>
      </section>

      <ContactCtaSection data={homepageContent.contactCta} />
    </>
  );
}
