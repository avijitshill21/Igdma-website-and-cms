"use client";

import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { servicesData } from "@/lib/services-data";
import type {
  BlockBackground,
  BlockPaddingY,
  BlockSettings,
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

interface BlockFieldsEditorProps {
  block: CmsPageBlock;
  onChangeProp: (key: string, value: unknown) => void;
  onChangeSettings: (next: BlockSettings) => void;
  onRequestImagePick: (onPicked: (url: string, alt: string) => void) => void;
}

export function FieldInput({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block font-heading text-xs font-semibold text-navy-900">
        {label}
      </label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-navy-900 focus:border-electric-500 focus:outline-none"
      />
    </div>
  );
}

export function FieldTextarea({
  label,
  value,
  rows = 3,
  onChange,
}: {
  label: string;
  value: string;
  rows?: number;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block font-heading text-xs font-semibold text-navy-900">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-navy-900 focus:border-electric-500 focus:outline-none"
      />
    </div>
  );
}

/**
 * Renders structured form controls for each block's properties plus
 * shared background and vertical spacing settings.
 */
export function BlockFieldsEditor({
  block,
  onChangeProp,
  onChangeSettings,
  onRequestImagePick,
}: BlockFieldsEditorProps) {
  return (
    <div className="mt-4 space-y-4">
      {/* Background & Spacing Settings */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-surface-subtle p-3 sm:grid-cols-2">
        <div>
          <label className="block font-heading text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            Background Surface
          </label>
          <select
            value={block.settings.background}
            onChange={(e) =>
              onChangeSettings({
                ...block.settings,
                background: e.target.value as BlockBackground,
              })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy-900"
          >
            <option value="white">Crisp White</option>
            <option value="subtle">Subtle Cool Grey</option>
            <option value="cream">Warm Cream (#FAF8F5)</option>
            <option value="navy">Deep Navy (Dark)</option>
          </select>
        </div>

        <div>
          <label className="block font-heading text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            Vertical Spacing
          </label>
          <select
            value={block.settings.paddingY}
            onChange={(e) =>
              onChangeSettings({
                ...block.settings,
                paddingY: e.target.value as BlockPaddingY,
              })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy-900"
          >
            <option value="sm">Compact</option>
            <option value="md">Standard</option>
            <option value="lg">Spacious</option>
          </select>
        </div>
      </div>

      {/* Block-Specific Fields */}
      {block.type === "hero" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as HeroBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Headline"
            value={(block.props as HeroBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          <FieldTextarea
            label="Subtitle"
            value={(block.props as HeroBlockProps).subtitle}
            onChange={(v) => onChangeProp("subtitle", v)}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Primary CTA Label"
              value={(block.props as HeroBlockProps).primaryCtaLabel}
              onChange={(v) => onChangeProp("primaryCtaLabel", v)}
            />
            <FieldInput
              label="Primary CTA URL"
              value={(block.props as HeroBlockProps).primaryCtaHref}
              onChange={(v) => onChangeProp("primaryCtaHref", v)}
            />
            <FieldInput
              label="Secondary CTA Label (Optional)"
              value={(block.props as HeroBlockProps).secondaryCtaLabel ?? ""}
              onChange={(v) => onChangeProp("secondaryCtaLabel", v)}
            />
            <FieldInput
              label="Secondary CTA URL"
              value={(block.props as HeroBlockProps).secondaryCtaHref ?? ""}
              onChange={(v) => onChangeProp("secondaryCtaHref", v)}
            />
          </div>
        </div>
      ) : null}

      {block.type === "rich-text" ? (
        <div className="space-y-3">
          <FieldInput
            label="Section Heading"
            value={(block.props as RichTextBlockProps).heading}
            onChange={(v) => onChangeProp("heading", v)}
          />
          <FieldTextarea
            label="Body Copy (Plain paragraphs separated by blank line)"
            rows={5}
            value={(block.props as RichTextBlockProps).body}
            onChange={(v) => onChangeProp("body", v)}
          />
        </div>
      ) : null}

      {block.type === "image-text" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Eyebrow"
              value={(block.props as ImageTextBlockProps).eyebrow}
              onChange={(v) => onChangeProp("eyebrow", v)}
            />
            <div>
              <label className="block font-heading text-xs font-semibold text-navy-900">
                Image Alignment
              </label>
              <select
                value={(block.props as ImageTextBlockProps).imagePosition}
                onChange={(e) =>
                  onChangeProp(
                    "imagePosition",
                    e.target.value as "left" | "right"
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-navy-900"
              >
                <option value="right">Image on Right</option>
                <option value="left">Image on Left</option>
              </select>
            </div>
          </div>
          <FieldInput
            label="Heading"
            value={(block.props as ImageTextBlockProps).heading}
            onChange={(v) => onChangeProp("heading", v)}
          />
          <FieldTextarea
            label="Body Copy"
            rows={4}
            value={(block.props as ImageTextBlockProps).body}
            onChange={(v) => onChangeProp("body", v)}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <FieldInput
                label="Image URL"
                value={(block.props as ImageTextBlockProps).imageUrl}
                onChange={(v) => onChangeProp("imageUrl", v)}
              />
              <button
                type="button"
                onClick={() =>
                  onRequestImagePick((url, alt) => {
                    onChangeProp("imageUrl", url);
                    if (alt) onChangeProp("imageAlt", alt);
                  })
                }
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-electric-600 hover:text-navy-900"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload / Select from Media Library</span>
              </button>
            </div>
            <FieldInput
              label="Image Alt Text"
              value={(block.props as ImageTextBlockProps).imageAlt}
              onChange={(v) => onChangeProp("imageAlt", v)}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="CTA Label (Optional)"
              value={(block.props as ImageTextBlockProps).ctaLabel ?? ""}
              onChange={(v) => onChangeProp("ctaLabel", v)}
            />
            <FieldInput
              label="CTA URL"
              value={(block.props as ImageTextBlockProps).ctaHref ?? ""}
              onChange={(v) => onChangeProp("ctaHref", v)}
            />
          </div>
        </div>
      ) : null}

      {block.type === "services-grid" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Eyebrow"
              value={(block.props as ServicesGridBlockProps).eyebrow}
              onChange={(v) => onChangeProp("eyebrow", v)}
            />
            <div>
              <label className="block font-heading text-xs font-semibold text-navy-900">
                Columns (Desktop)
              </label>
              <select
                value={(block.props as ServicesGridBlockProps).columns}
                onChange={(e) =>
                  onChangeProp("columns", Number(e.target.value) as 2 | 3 | 4)
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-navy-900"
              >
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </div>
          </div>
          <FieldInput
            label="Heading"
            value={(block.props as ServicesGridBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          <FieldTextarea
            label="Description"
            rows={2}
            value={(block.props as ServicesGridBlockProps).description}
            onChange={(v) => onChangeProp("description", v)}
          />
          <div>
            <p className="font-heading text-xs font-semibold text-navy-900">
              Filter Included Services (leave unchecked to display all 8)
            </p>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {servicesData.map((srv) => {
                const selected = (
                  block.props as ServicesGridBlockProps
                ).serviceSlugs.includes(srv.slug);
                return (
                  <label
                    key={srv.slug}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-navy-900"
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => {
                        const prev = (block.props as ServicesGridBlockProps)
                          .serviceSlugs;
                        const next = selected
                          ? prev.filter((s) => s !== srv.slug)
                          : [...prev, srv.slug];
                        onChangeProp("serviceSlugs", next);
                      }}
                    />
                    <span>{srv.shortTitle}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {block.type === "cta" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as CtaBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Headline"
            value={(block.props as CtaBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          <FieldTextarea
            label="Description"
            value={(block.props as CtaBlockProps).description}
            onChange={(v) => onChangeProp("description", v)}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Button Label"
              value={(block.props as CtaBlockProps).buttonLabel}
              onChange={(v) => onChangeProp("buttonLabel", v)}
            />
            <FieldInput
              label="Button URL"
              value={(block.props as CtaBlockProps).buttonHref}
              onChange={(v) => onChangeProp("buttonHref", v)}
            />
          </div>
        </div>
      ) : null}

      {block.type === "image-gallery" ? (
        <div className="space-y-3">
          <FieldInput
            label="Gallery Heading"
            value={(block.props as ImageGalleryBlockProps).heading}
            onChange={(v) => onChangeProp("heading", v)}
          />
          {(block.props as ImageGalleryBlockProps).images.map((img, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3"
            >
              <FieldInput
                label="Image URL"
                value={img.url}
                onChange={(v) => {
                  const next = [
                    ...(block.props as ImageGalleryBlockProps).images,
                  ];
                  next[idx] = { ...img, url: v };
                  onChangeProp("images", next);
                }}
              />
              <FieldInput
                label="Alt Text"
                value={img.alt}
                onChange={(v) => {
                  const next = [
                    ...(block.props as ImageGalleryBlockProps).images,
                  ];
                  next[idx] = { ...img, alt: v };
                  onChangeProp("images", next);
                }}
              />
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onRequestImagePick((url, alt) => {
                      const next = [
                        ...(block.props as ImageGalleryBlockProps).images,
                      ];
                      next[idx] = { ...img, url, alt: alt || img.alt };
                      onChangeProp("images", next);
                    })
                  }
                  className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-electric-600 hover:bg-surface-subtle"
                >
                  Pick Image
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = (
                      block.props as ImageGalleryBlockProps
                    ).images.filter((_, i) => i !== idx);
                    onChangeProp("images", next);
                  }}
                  aria-label="Remove image"
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChangeProp("images", [
                ...(block.props as ImageGalleryBlockProps).images,
                { url: "/images/igdma-logo.png", alt: "Gallery image", caption: "" },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add Gallery Image
          </button>
        </div>
      ) : null}

      {block.type === "service-cards" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Eyebrow"
              value={(block.props as ServiceCardsBlockProps).eyebrow}
              onChange={(v) => onChangeProp("eyebrow", v)}
            />
            <FieldInput
              label="Title"
              value={(block.props as ServiceCardsBlockProps).title}
              onChange={(v) => onChangeProp("title", v)}
            />
          </div>
          {(block.props as ServiceCardsBlockProps).cards.map((card, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3"
            >
              <FieldInput
                label="Card Title"
                value={card.title}
                onChange={(v) => {
                  const next = [
                    ...(block.props as ServiceCardsBlockProps).cards,
                  ];
                  next[idx] = { ...card, title: v };
                  onChangeProp("cards", next);
                }}
              />
              <FieldInput
                label="Description"
                value={card.description}
                onChange={(v) => {
                  const next = [
                    ...(block.props as ServiceCardsBlockProps).cards,
                  ];
                  next[idx] = { ...card, description: v };
                  onChangeProp("cards", next);
                }}
              />
              <FieldInput
                label="Link URL"
                value={card.href}
                onChange={(v) => {
                  const next = [
                    ...(block.props as ServiceCardsBlockProps).cards,
                  ];
                  next[idx] = { ...card, href: v };
                  onChangeProp("cards", next);
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {block.type === "statistics" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as StatisticsBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Title"
            value={(block.props as StatisticsBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          <FieldInput
            label="Factual Disclaimer"
            value={(block.props as StatisticsBlockProps).disclaimer}
            onChange={(v) => onChangeProp("disclaimer", v)}
          />
          {(block.props as StatisticsBlockProps).items.map((stat, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3"
            >
              <FieldInput
                label="Factual Value"
                value={stat.value}
                onChange={(v) => {
                  const next = [...(block.props as StatisticsBlockProps).items];
                  next[idx] = { ...stat, value: v };
                  onChangeProp("items", next);
                }}
              />
              <FieldInput
                label="Label"
                value={stat.label}
                onChange={(v) => {
                  const next = [...(block.props as StatisticsBlockProps).items];
                  next[idx] = { ...stat, label: v };
                  onChangeProp("items", next);
                }}
              />
              <FieldInput
                label="Source Note"
                value={stat.sourceNote ?? ""}
                onChange={(v) => {
                  const next = [...(block.props as StatisticsBlockProps).items];
                  next[idx] = { ...stat, sourceNote: v };
                  onChangeProp("items", next);
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChangeProp("items", [
                ...(block.props as StatisticsBlockProps).items,
                { value: "", label: "", sourceNote: "" },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add Factual Statistic
          </button>
        </div>
      ) : null}

      {block.type === "process-steps" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Eyebrow"
              value={(block.props as ProcessStepsBlockProps).eyebrow}
              onChange={(v) => onChangeProp("eyebrow", v)}
            />
            <FieldInput
              label="Title"
              value={(block.props as ProcessStepsBlockProps).title}
              onChange={(v) => onChangeProp("title", v)}
            />
          </div>
          {(block.props as ProcessStepsBlockProps).steps.map((step, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-3"
            >
              <FieldInput
                label="Step #"
                value={step.step}
                onChange={(v) => {
                  const next = [...(block.props as ProcessStepsBlockProps).steps];
                  next[idx] = { ...step, step: v };
                  onChangeProp("steps", next);
                }}
              />
              <FieldInput
                label="Title"
                value={step.title}
                onChange={(v) => {
                  const next = [...(block.props as ProcessStepsBlockProps).steps];
                  next[idx] = { ...step, title: v };
                  onChangeProp("steps", next);
                }}
              />
              <FieldInput
                label="Description"
                value={step.description}
                onChange={(v) => {
                  const next = [...(block.props as ProcessStepsBlockProps).steps];
                  next[idx] = { ...step, description: v };
                  onChangeProp("steps", next);
                }}
              />
            </div>
          ))}
        </div>
      ) : null}

      {block.type === "portfolio-grid" || block.type === "contact-form" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={
              (block.props as PortfolioGridBlockProps | ContactFormBlockProps)
                .eyebrow
            }
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Heading"
            value={
              (block.props as PortfolioGridBlockProps | ContactFormBlockProps)
                .title
            }
            onChange={(v) => onChangeProp("title", v)}
          />
          <FieldTextarea
            label="Description"
            value={
              (block.props as PortfolioGridBlockProps | ContactFormBlockProps)
                .description
            }
            onChange={(v) => onChangeProp("description", v)}
          />
        </div>
      ) : null}

      {block.type === "testimonials" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as TestimonialsBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Heading"
            value={(block.props as TestimonialsBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          {(block.props as TestimonialsBlockProps).items.map((t, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <FieldTextarea
                label="Verified Quote"
                value={t.quote}
                onChange={(v) => {
                  const next = [...(block.props as TestimonialsBlockProps).items];
                  next[idx] = { ...t, quote: v };
                  onChangeProp("items", next);
                }}
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <FieldInput
                  label="Author Name"
                  value={t.authorName}
                  onChange={(v) => {
                    const next = [...(block.props as TestimonialsBlockProps).items];
                    next[idx] = { ...t, authorName: v };
                    onChangeProp("items", next);
                  }}
                />
                <FieldInput
                  label="Author Role / Company"
                  value={t.authorRole}
                  onChange={(v) => {
                    const next = [...(block.props as TestimonialsBlockProps).items];
                    next[idx] = { ...t, authorRole: v };
                    onChangeProp("items", next);
                  }}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChangeProp("items", [
                ...(block.props as TestimonialsBlockProps).items,
                { quote: "", authorName: "", authorRole: "" },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add Verified Testimonial
          </button>
        </div>
      ) : null}

      {block.type === "team-members" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as TeamMembersBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Heading"
            value={(block.props as TeamMembersBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          {(block.props as TeamMembersBlockProps).members.map((m, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-2">
              <FieldInput
                label="Name"
                value={m.name}
                onChange={(v) => {
                  const next = [...(block.props as TeamMembersBlockProps).members];
                  next[idx] = { ...m, name: v };
                  onChangeProp("members", next);
                }}
              />
              <FieldInput
                label="Role"
                value={m.role}
                onChange={(v) => {
                  const next = [...(block.props as TeamMembersBlockProps).members];
                  next[idx] = { ...m, role: v };
                  onChangeProp("members", next);
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChangeProp("members", [
                ...(block.props as TeamMembersBlockProps).members,
                { name: "", role: "", bio: "" },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add Team Member
          </button>
        </div>
      ) : null}

      {block.type === "faq-accordion" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as FaqAccordionBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Heading"
            value={(block.props as FaqAccordionBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          {(block.props as FaqAccordionBlockProps).items.map((faq, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-slate-200 p-3">
              <FieldInput
                label="Question"
                value={faq.question}
                onChange={(v) => {
                  const next = [...(block.props as FaqAccordionBlockProps).items];
                  next[idx] = { ...faq, question: v };
                  onChangeProp("items", next);
                }}
              />
              <FieldTextarea
                label="Answer"
                value={faq.answer}
                onChange={(v) => {
                  const next = [...(block.props as FaqAccordionBlockProps).items];
                  next[idx] = { ...faq, answer: v };
                  onChangeProp("items", next);
                }}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChangeProp("items", [
                ...(block.props as FaqAccordionBlockProps).items,
                { question: "", answer: "" },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ Item
          </button>
        </div>
      ) : null}

      {block.type === "logo-strip" ? (
        <div className="space-y-3">
          <FieldInput
            label="Strip Label"
            value={(block.props as LogoStripBlockProps).label}
            onChange={(v) => onChangeProp("label", v)}
          />
          <FieldInput
            label="Platform / Logo Names (comma separated)"
            value={(block.props as LogoStripBlockProps).logos
              .map((l) => l.name)
              .join(", ")}
            onChange={(v) =>
              onChangeProp(
                "logos",
                v
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((name) => ({ name }))
              )
            }
          />
        </div>
      ) : null}

      {block.type === "video-embed" ? (
        <div className="space-y-3">
          <FieldInput
            label="Eyebrow"
            value={(block.props as VideoEmbedBlockProps).eyebrow}
            onChange={(v) => onChangeProp("eyebrow", v)}
          />
          <FieldInput
            label="Heading"
            value={(block.props as VideoEmbedBlockProps).title}
            onChange={(v) => onChangeProp("title", v)}
          />
          <FieldInput
            label="YouTube or Vimeo HTTPS Embed URL"
            placeholder="https://www.youtube.com/embed/..."
            value={(block.props as VideoEmbedBlockProps).embedUrl}
            onChange={(v) => onChangeProp("embedUrl", v)}
          />
          <FieldInput
            label="Caption"
            value={(block.props as VideoEmbedBlockProps).caption ?? ""}
            onChange={(v) => onChangeProp("caption", v)}
          />
        </div>
      ) : null}

      {block.type === "custom-html" ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <strong>Restricted Block:</strong> Only <code>SUPER_ADMIN</code> or
            users with <code>blocks:custom_html</code> permission may save this
            block. Unsafe tags (<code>&lt;script&gt;</code>,{" "}
            <code>&lt;iframe&gt;</code>, event attributes) are automatically
            stripped.
          </div>
          <FieldInput
            label="Block Label"
            value={(block.props as CustomHtmlBlockProps).label}
            onChange={(v) => onChangeProp("label", v)}
          />
          <FieldTextarea
            label="Sanitized HTML Snippet"
            rows={5}
            value={(block.props as CustomHtmlBlockProps).html}
            onChange={(v) => onChangeProp("html", v)}
          />
        </div>
      ) : null}
    </div>
  );
}
