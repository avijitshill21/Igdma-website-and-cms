import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface PostsSectionProps {
  data: HomepageContent["postsSection"];
}

/**
 * Editorial posts showcase immediately following Services.
 * Displays clearly labeled CMS placeholder entries until live blog posts are published.
 */
export function PostsSection({ data }: PostsSectionProps) {
  return (
    <section
      id="posts"
      className="scroll-mt-24 border-t border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <Container>
        <RevealOnScroll>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionHeader
              eyebrow={data.eyebrow}
              title={data.title}
              description={data.description}
            />
            <span className="inline-flex w-fit items-center rounded-full border border-electric-500/25 bg-electric-500/5 px-3 py-1 text-xs font-semibold text-electric-600">
              CMS Posts Feed Ready
            </span>
          </div>
        </RevealOnScroll>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {data.items.map((post, index) => (
            <RevealOnScroll key={post.id} delayMs={index * 60}>
              <article className="flex h-full flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-surface-subtle/70 p-6 transition-all duration-200 hover:border-electric-500/50 hover:bg-white hover:shadow-md hover:shadow-navy-900/5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {post.category}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {post.statusLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 font-heading text-lg font-semibold leading-snug text-navy-900">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {post.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200/80 pt-3.5">
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-electric-600 hover:text-electric-500 focus-visible:outline-2 focus-visible:outline-electric-500"
                  >
                    <span>Request topic insights</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </Container>
    </section>
  );
}

