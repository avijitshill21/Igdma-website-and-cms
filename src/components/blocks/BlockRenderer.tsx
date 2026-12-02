import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { Container } from "@/components/layout/Container";
import { ServiceCard } from "@/components/services/ServiceCard";
import { portfolioData } from "@/lib/portfolio-data";
import { servicesData } from "@/lib/services-data";
import {
  sanitizeRestrictedHtml,
  validateBlockPayload,
} from "@/server/validators/blocks";
import type {
  BlockBackground,
  BlockPaddingY,
  CmsPageBlock,
  ContactFormBlockProps,
  CtaBlockProps,
  CustomHtmlBlockProps,
  FaqAccordionBlockProps,
  HeroBlockProps,
  ImageGalleryBlockProps,
  ImageTextBlockProps,
  LogoStripBlockProps,
  PortfolioGridBlockProps,
  ProcessStepsBlockProps,
  RichTextBlockProps,
  ServiceCardsBlockProps,
  ServicesGridBlockProps,
  StatisticsBlockProps,
  TeamMembersBlockProps,
  TestimonialsBlockProps,
  VideoEmbedBlockProps,
} from "@/types/blocks";
import { FaqAccordionBlockClient } from "./FaqAccordionBlockClient";

const BG_CLASSES: Record<BlockBackground, string> = {
  white: "bg-white text-navy-900",
  subtle: "bg-surface-subtle text-navy-900",
  cream: "bg-[#FAF8F5] text-navy-900",
  navy: "bg-navy-950 text-white",
};

const PAD_CLASSES: Record<BlockPaddingY, string> = {
  sm: "py-10 sm:py-12",
  md: "py-14 sm:py-20",
  lg: "py-20 sm:py-28",
};

/**
 * Reusable frontend block renderer.
 * Validates each block against its versioned schema before rendering so
 * malformed JSON or unsafe HTML never crashes or compromises a page.
 */
export function BlockRenderer({ blocks }: { blocks: CmsPageBlock[] }) {
  return (
    <>
      {blocks.map((rawBlock) => {
        if (!rawBlock.isVisible) return null;

        let validated: ReturnType<typeof validateBlockPayload>;
        try {
          validated = validateBlockPayload(
            rawBlock.type,
            rawBlock.props,
            rawBlock.settings
          );
        } catch {
          return null;
        }

        const { type, props, settings } = validated;
        const isDark = settings.background === "navy";
        const sectionClass = `${BG_CLASSES[settings.background]} ${PAD_CLASSES[settings.paddingY]}`;
        const eyebrowClass = isDark ? "text-electric-400" : "text-electric-600";
        const headingClass = isDark ? "text-white" : "text-navy-900";
        const mutedClass = isDark ? "text-slate-300" : "text-slate-600";

        switch (type) {
          case "hero": {
            const p = props as HeroBlockProps;
            return (
              <section key={rawBlock.id} className={`border-b border-slate-200/60 ${sectionClass}`}>
                <Container>
                  <div className="max-w-3xl">
                    <span className={`inline-flex rounded-full border px-3 py-1 font-heading text-xs font-semibold uppercase tracking-widest ${isDark ? "border-electric-400/30 bg-electric-500/10 text-electric-400" : "border-electric-500/20 bg-electric-500/5 text-electric-600"}`}>
                      {p.eyebrow}
                    </span>
                    <h1 className={`mt-4 font-heading text-3xl font-bold tracking-tight sm:text-5xl ${headingClass}`}>
                      {p.title}
                    </h1>
                    <p className={`mt-4 text-base leading-relaxed sm:text-lg ${mutedClass}`}>
                      {p.subtitle}
                    </p>
                    <div className="mt-7 flex flex-wrap gap-3">
                      {p.primaryCtaLabel ? (
                        <Link
                          href={p.primaryCtaHref || "/contact"}
                          className="inline-flex items-center gap-2 rounded-xl bg-electric-500 px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-md shadow-electric-500/25 transition-colors hover:bg-electric-600"
                        >
                          <span>{p.primaryCtaLabel}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </Link>
                      ) : null}
                      {p.secondaryCtaLabel ? (
                        <Link
                          href={p.secondaryCtaHref || "/services"}
                          className={`inline-flex items-center rounded-xl border px-6 py-3.5 font-heading text-sm font-semibold transition-colors ${isDark ? "border-white/25 text-white hover:bg-white/10" : "border-slate-300 text-navy-900 hover:bg-surface-subtle"}`}
                        >
                          {p.secondaryCtaLabel}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </Container>
              </section>
            );
          }

          case "rich-text": {
            const p = props as RichTextBlockProps;
            const paragraphs = p.body
              .split(/\n\s*\n/)
              .map((line) => line.trim())
              .filter(Boolean);
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container size="narrow">
                  {p.heading ? (
                    <h2 className={`font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                      {p.heading}
                    </h2>
                  ) : null}
                  <div className={`mt-4 space-y-4 text-sm leading-relaxed sm:text-base ${mutedClass}`}>
                    {paragraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </Container>
              </section>
            );
          }

          case "image-text": {
            const p = props as ImageTextBlockProps;
            const paragraphs = p.body
              .split(/\n\s*\n/)
              .map((line) => line.trim())
              .filter(Boolean);
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                    <div
                      className={`lg:col-span-6 ${
                        p.imagePosition === "left" ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                        {p.eyebrow}
                      </p>
                      <h2 className={`mt-2.5 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                        {p.heading}
                      </h2>
                      <div className={`mt-4 space-y-3 text-sm leading-relaxed sm:text-base ${mutedClass}`}>
                        {paragraphs.map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))}
                      </div>
                      {p.ctaLabel ? (
                        <div className="mt-6">
                          <Link
                            href={p.ctaHref || "/contact"}
                            className="inline-flex items-center gap-2 rounded-xl bg-electric-500 px-5 py-3 font-heading text-sm font-semibold text-white hover:bg-electric-600"
                          >
                            <span>{p.ctaLabel}</span>
                            <span aria-hidden="true">&rarr;</span>
                          </Link>
                        </div>
                      ) : null}
                    </div>

                    <div
                      className={`lg:col-span-6 ${
                        p.imagePosition === "left" ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-surface-subtle shadow-sm">
                        {p.imageUrl ? (
                          <Image
                            src={p.imageUrl}
                            alt={p.imageAlt || p.heading}
                            fill
                            className="object-contain p-6"
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Container>
              </section>
            );
          }

          case "services-grid": {
            const p = props as ServicesGridBlockProps;
            const list =
              p.serviceSlugs.length > 0
                ? servicesData.filter((s) => p.serviceSlugs.includes(s.slug))
                : servicesData;
            const colClass =
              p.columns === 2
                ? "md:grid-cols-2"
                : p.columns === 3
                  ? "md:grid-cols-2 lg:grid-cols-3"
                  : "sm:grid-cols-2 lg:grid-cols-4";

            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <div className="max-w-2xl">
                    <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                      {p.eyebrow}
                    </p>
                    <h2 className={`mt-2.5 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                      {p.title}
                    </h2>
                    <p className={`mt-3 text-sm leading-relaxed sm:text-base ${mutedClass}`}>
                      {p.description}
                    </p>
                  </div>
                  <div className={`mt-8 grid grid-cols-1 gap-5 ${colClass}`}>
                    {list.map((service) => (
                      <ServiceCard key={service.slug} service={service} />
                    ))}
                  </div>
                </Container>
              </section>
            );
          }

          case "cta": {
            const p = props as CtaBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-6 py-12 text-center text-white shadow-lg sm:px-12 sm:py-16">
                    <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-400">
                      {p.eyebrow}
                    </p>
                    <h2 className="mt-3 font-heading text-2xl font-bold text-white sm:text-4xl">
                      {p.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
                      {p.description}
                    </p>
                    <div className="mt-7">
                      <Link
                        href={p.buttonHref || "/contact"}
                        className="inline-flex items-center gap-2 rounded-xl bg-electric-500 px-6 py-3.5 font-heading text-sm font-semibold text-white hover:bg-electric-600"
                      >
                        <span>{p.buttonLabel}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </Link>
                    </div>
                  </div>
                </Container>
              </section>
            );
          }

          case "image-gallery": {
            const p = props as ImageGalleryBlockProps;
            const colClass =
              p.columns === 2
                ? "sm:grid-cols-2"
                : p.columns === 4
                  ? "sm:grid-cols-2 lg:grid-cols-4"
                  : "sm:grid-cols-2 lg:grid-cols-3";
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <h2 className={`font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.heading}
                  </h2>
                  <div className={`mt-8 grid grid-cols-1 gap-5 ${colClass}`}>
                    {p.images.map((img, idx) => (
                      <figure
                        key={idx}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                      >
                        <div className="relative aspect-[4/3] w-full bg-surface-subtle">
                          {img.url ? (
                            <Image
                              src={img.url}
                              alt={img.alt || "Gallery image"}
                              fill
                              className="object-contain p-4"
                            />
                          ) : null}
                        </div>
                        {img.caption ? (
                          <figcaption className="px-4 py-3 text-xs text-slate-600">
                            {img.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </Container>
              </section>
            );
          }

          case "service-cards": {
            const p = props as ServiceCardsBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {p.cards.map((card, idx) => (
                      <Link
                        key={idx}
                        href={card.href || "/services"}
                        className="rounded-2xl border border-slate-200 bg-white p-6 text-navy-900 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-electric-500/50 hover:shadow-md"
                      >
                        <h3 className="font-heading text-lg font-bold">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600">
                          {card.description}
                        </p>
                      </Link>
                    ))}
                  </div>
                </Container>
              </section>
            );
          }

          case "statistics": {
            const p = props as StatisticsBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  {p.items.length > 0 ? (
                    <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {p.items.map((stat, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200 bg-white p-6 text-navy-900"
                        >
                          <p className="font-heading text-3xl font-bold text-electric-600">
                            {stat.value}
                          </p>
                          <p className="mt-1.5 text-sm font-semibold">
                            {stat.label}
                          </p>
                          {stat.sourceNote ? (
                            <p className="mt-1 text-xs text-slate-500">
                              {stat.sourceNote}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`mt-6 text-sm ${mutedClass}`}>{p.disclaimer}</p>
                  )}
                </Container>
              </section>
            );
          }

          case "process-steps": {
            const p = props as ProcessStepsBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  <ol className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {p.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="rounded-2xl border border-slate-200 bg-white p-6 text-navy-900"
                      >
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 font-heading text-xs font-bold text-white">
                          {step.step}
                        </span>
                        <h3 className="mt-4 font-heading text-lg font-bold">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600">
                          {step.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </Container>
              </section>
            );
          }

          case "portfolio-grid": {
            const p = props as PortfolioGridBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  <p className={`mt-2 text-sm sm:text-base ${mutedClass}`}>
                    {p.description}
                  </p>
                  <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {portfolioData.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/portfolio/${item.slug}`}
                        className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-navy-900 hover:border-electric-500"
                      >
                        <span className="text-xs font-semibold text-electric-600">
                          {item.slotLabel}
                        </span>
                        <h3 className="mt-2 font-heading text-lg font-bold">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600">
                          {item.summary}
                        </p>
                      </Link>
                    ))}
                  </div>
                </Container>
              </section>
            );
          }

          case "testimonials": {
            const p = props as TestimonialsBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  {p.items.length > 0 ? (
                    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                      {p.items.map((item, idx) => (
                        <figure
                          key={idx}
                          className="rounded-2xl border border-slate-200 bg-white p-6 text-navy-900"
                        >
                          <blockquote className="text-sm leading-relaxed text-slate-700">
                            &ldquo;{item.quote}&rdquo;
                          </blockquote>
                          <figcaption className="mt-4 text-xs font-semibold">
                            {item.authorName} &bull; {item.authorRole}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  ) : (
                    <p className={`mt-6 text-sm ${mutedClass}`}>
                      No verified testimonials have been published for this
                      block yet.
                    </p>
                  )}
                </Container>
              </section>
            );
          }

          case "team-members": {
            const p = props as TeamMembersBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  {p.members.length > 0 ? (
                    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {p.members.map((member, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200 bg-white p-6 text-navy-900"
                        >
                          <h3 className="font-heading text-lg font-bold">
                            {member.name}
                          </h3>
                          <p className="text-xs font-semibold text-electric-600">
                            {member.role}
                          </p>
                          {member.bio ? (
                            <p className="mt-2 text-sm text-slate-600">
                              {member.bio}
                            </p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`mt-6 text-sm ${mutedClass}`}>
                      No team member profiles have been added yet.
                    </p>
                  )}
                </Container>
              </section>
            );
          }

          case "faq-accordion": {
            const p = props as FaqAccordionBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container size="narrow">
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  <FaqAccordionBlockClient items={p.items} isDark={isDark} />
                </Container>
              </section>
            );
          }

          case "logo-strip": {
            const p = props as LogoStripBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container>
                  <p className={`text-center font-heading text-xs font-semibold uppercase tracking-widest ${mutedClass}`}>
                    {p.label}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                    {p.logos.map((logo, idx) => (
                      <span
                        key={idx}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 font-heading text-sm font-semibold text-navy-900"
                      >
                        {logo.name}
                      </span>
                    ))}
                  </div>
                </Container>
              </section>
            );
          }

          case "video-embed": {
            const p = props as VideoEmbedBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container size="narrow">
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  {p.embedUrl ? (
                    <div className="mt-6 aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-black">
                      <iframe
                        src={p.embedUrl}
                        title={p.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full"
                      />
                    </div>
                  ) : (
                    <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-surface-subtle p-8 text-center text-sm text-slate-500">
                      {p.caption || "Add a YouTube or Vimeo embed URL to display video."}
                    </div>
                  )}
                </Container>
              </section>
            );
          }

          case "contact-form": {
            const p = props as ContactFormBlockProps;
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container size="narrow">
                  <p className={`font-heading text-xs font-semibold uppercase tracking-widest ${eyebrowClass}`}>
                    {p.eyebrow}
                  </p>
                  <h2 className={`mt-2 font-heading text-2xl font-bold sm:text-3xl ${headingClass}`}>
                    {p.title}
                  </h2>
                  <p className={`mt-2 mb-6 text-sm sm:text-base ${mutedClass}`}>
                    {p.description}
                  </p>
                  <ContactForm />
                </Container>
              </section>
            );
          }

          case "custom-html": {
            const p = props as CustomHtmlBlockProps;
            const safeHtml = sanitizeRestrictedHtml(p.html);
            return (
              <section key={rawBlock.id} className={sectionClass}>
                <Container size="narrow">
                  <div
                    className="prose max-w-none text-sm leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: safeHtml }}
                  />
                </Container>
              </section>
            );
          }
        }
      })}
    </>
  );
}
