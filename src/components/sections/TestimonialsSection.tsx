import { Container } from "@/components/layout/Container";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface TestimonialsSectionProps {
  data: HomepageContent["testimonials"];
}

/**
 * Testimonials section ready for CMS entries.
 * Displays a clearly labeled empty state until verified client testimonials exist.
 */
export function TestimonialsSection({ data }: TestimonialsSectionProps) {
  const hasTestimonials = data.items.length > 0;

  return (
    <section
      id="testimonials"
      className="scroll-mt-24 border-t border-slate-200/80 bg-surface-subtle py-16 sm:py-20"
    >
      <Container>
        <RevealOnScroll>
          <SectionHeader
            eyebrow={data.eyebrow}
            title={data.title}
            align="center"
          />

          {hasTestimonials ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.items.map((item) => (
                <figure
                  key={item.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <blockquote className="text-sm leading-relaxed text-slate-700 sm:text-base">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 border-t border-slate-100 pt-4">
                    <p className="font-heading text-sm font-semibold text-navy-900">
                      {item.authorName}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.authorRole}, {item.company}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-2xs sm:p-10">
              <span className="inline-flex items-center rounded-full bg-navy-900/5 px-3 py-1 font-heading text-xs font-semibold text-navy-900">
                CMS Empty State
              </span>
              <h3 className="mt-4 font-heading text-lg font-semibold text-navy-900">
                {data.emptyTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {data.emptyDescription}
              </p>
            </div>
          )}
        </RevealOnScroll>
      </Container>
    </section>
  );
}

