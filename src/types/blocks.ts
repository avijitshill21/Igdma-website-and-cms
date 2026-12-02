export type BlockType =
  | "hero"
  | "rich-text"
  | "image-text"
  | "image-gallery"
  | "services-grid"
  | "service-cards"
  | "statistics"
  | "process-steps"
  | "portfolio-grid"
  | "testimonials"
  | "team-members"
  | "faq-accordion"
  | "cta"
  | "logo-strip"
  | "video-embed"
  | "contact-form"
  | "custom-html";

export type BlockBackground = "white" | "subtle" | "cream" | "navy";
export type BlockPaddingY = "sm" | "md" | "lg";

export interface BlockSettings {
  background: BlockBackground;
  paddingY: BlockPaddingY;
}

export interface HeroBlockProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface RichTextBlockProps {
  heading: string;
  body: string;
}

export interface ImageTextBlockProps {
  eyebrow: string;
  heading: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  imagePosition: "left" | "right";
  ctaLabel?: string;
  ctaHref?: string;
}

export interface ImageGalleryBlockProps {
  heading: string;
  columns: 2 | 3 | 4;
  images: { url: string; alt: string; caption?: string }[];
}

export interface ServicesGridBlockProps {
  eyebrow: string;
  title: string;
  description: string;
  columns: 2 | 3 | 4;
  serviceSlugs: string[];
}

export interface ServiceCardsBlockProps {
  eyebrow: string;
  title: string;
  cards: { title: string; description: string; href: string }[];
}

export interface StatisticsBlockProps {
  eyebrow: string;
  title: string;
  disclaimer: string;
  items: { value: string; label: string; sourceNote?: string }[];
}

export interface ProcessStepsBlockProps {
  eyebrow: string;
  title: string;
  steps: { step: string; title: string; description: string }[];
}

export interface PortfolioGridBlockProps {
  eyebrow: string;
  title: string;
  description: string;
}

export interface TestimonialsBlockProps {
  eyebrow: string;
  title: string;
  items: { quote: string; authorName: string; authorRole: string }[];
}

export interface TeamMembersBlockProps {
  eyebrow: string;
  title: string;
  members: {
    name: string;
    role: string;
    bio?: string;
    avatarUrl?: string;
  }[];
}

export interface FaqAccordionBlockProps {
  eyebrow: string;
  title: string;
  items: { question: string; answer: string }[];
}

export interface CtaBlockProps {
  eyebrow: string;
  title: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface LogoStripBlockProps {
  label: string;
  logos: { name: string; imageUrl?: string }[];
}

export interface VideoEmbedBlockProps {
  eyebrow: string;
  title: string;
  embedUrl: string;
  caption?: string;
}

export interface ContactFormBlockProps {
  eyebrow: string;
  title: string;
  description: string;
}

export interface CustomHtmlBlockProps {
  label: string;
  html: string;
}

export type BlockProps =
  | HeroBlockProps
  | RichTextBlockProps
  | ImageTextBlockProps
  | ImageGalleryBlockProps
  | ServicesGridBlockProps
  | ServiceCardsBlockProps
  | StatisticsBlockProps
  | ProcessStepsBlockProps
  | PortfolioGridBlockProps
  | TestimonialsBlockProps
  | TeamMembersBlockProps
  | FaqAccordionBlockProps
  | CtaBlockProps
  | LogoStripBlockProps
  | VideoEmbedBlockProps
  | ContactFormBlockProps
  | CustomHtmlBlockProps;

export interface CmsPageBlock {
  id: string;
  type: BlockType;
  schemaVersion: number;
  sortOrder: number;
  isVisible: boolean;
  settings: BlockSettings;
  props: BlockProps;
}

export interface BlockCatalogEntry {
  type: BlockType;
  label: string;
  group: "Core Starter" | "Content & Media" | "Agency & Conversion";
  schemaVersion: number;
  restricted?: boolean;
}

export const BLOCK_CATALOG: BlockCatalogEntry[] = [
  { type: "hero", label: "Hero Section", group: "Core Starter", schemaVersion: 1 },
  { type: "rich-text", label: "Rich Text", group: "Core Starter", schemaVersion: 1 },
  { type: "image-text", label: "Image & Text", group: "Core Starter", schemaVersion: 1 },
  { type: "services-grid", label: "Services Grid", group: "Core Starter", schemaVersion: 1 },
  { type: "cta", label: "Call to Action", group: "Core Starter", schemaVersion: 1 },
  { type: "image-gallery", label: "Image Gallery", group: "Content & Media", schemaVersion: 1 },
  { type: "service-cards", label: "Service Cards", group: "Content & Media", schemaVersion: 1 },
  { type: "process-steps", label: "Process Steps", group: "Content & Media", schemaVersion: 1 },
  { type: "faq-accordion", label: "FAQ Accordion", group: "Content & Media", schemaVersion: 1 },
  { type: "video-embed", label: "Video Embed", group: "Content & Media", schemaVersion: 1 },
  { type: "portfolio-grid", label: "Portfolio Grid", group: "Agency & Conversion", schemaVersion: 1 },
  { type: "logo-strip", label: "Logo Strip", group: "Agency & Conversion", schemaVersion: 1 },
  { type: "statistics", label: "Statistics (Factual Only)", group: "Agency & Conversion", schemaVersion: 1 },
  { type: "testimonials", label: "Testimonials", group: "Agency & Conversion", schemaVersion: 1 },
  { type: "team-members", label: "Team Members", group: "Agency & Conversion", schemaVersion: 1 },
  { type: "contact-form", label: "Contact Form", group: "Agency & Conversion", schemaVersion: 1 },
  {
    type: "custom-html",
    label: "Custom HTML (Restricted)",
    group: "Content & Media",
    schemaVersion: 1,
    restricted: true,
  },
];

export const DEFAULT_BLOCK_SETTINGS: BlockSettings = {
  background: "white",
  paddingY: "md",
};

export function createDefaultBlockProps(type: BlockType): BlockProps {
  switch (type) {
    case "hero":
      return {
        eyebrow: "IGDMA",
        title: "Headline for your page",
        subtitle: "Add a concise introduction explaining the purpose of this page.",
        primaryCtaLabel: "Contact IGDMA",
        primaryCtaHref: "/contact",
        secondaryCtaLabel: "Explore Services",
        secondaryCtaHref: "/services",
      };
    case "rich-text":
      return {
        heading: "Section Heading",
        body: "Write clear paragraphs here. Separate paragraphs with a blank line.",
      };
    case "image-text":
      return {
        eyebrow: "Featured Highlight",
        heading: "Strategic Execution Built Around Your Audience",
        body: "Explain how your digital strategy, web platform, and acquisition channels work together.",
        imageUrl: "/images/igdma-logo.png",
        imageAlt: "IGDMA brand visual",
        imagePosition: "right",
        ctaLabel: "Learn More",
        ctaHref: "/services",
      };
    case "image-gallery":
      return {
        heading: "Visual Showcase",
        columns: 3,
        images: [
          { url: "/images/igdma-logo.png", alt: "Sample visual 1", caption: "Sample caption" },
        ],
      };
    case "services-grid":
      return {
        eyebrow: "WHAT WE DO",
        title: "Our Core Digital Marketing Services",
        description: "Explore the digital marketing capabilities designed to grow your business.",
        columns: 4,
        serviceSlugs: [],
      };
    case "service-cards":
      return {
        eyebrow: "Capabilities",
        title: "Focused Solutions",
        cards: [
          {
            title: "SEO & Organic Search",
            description: "Improve organic search visibility and discoverability.",
            href: "/services/seo",
          },
          {
            title: "Paid Advertising",
            description: "Reach targeted audiences with disciplined campaigns.",
            href: "/services/paid-advertising",
          },
        ],
      };
    case "statistics":
      return {
        eyebrow: "Verified Facts",
        title: "Factual Metrics",
        disclaimer: "Only enter manually verified, factual business figures.",
        items: [],
      };
    case "process-steps":
      return {
        eyebrow: "How We Work",
        title: "Structured Delivery Process",
        steps: [
          { step: "01", title: "Discover", description: "Understand goals and audience." },
          { step: "02", title: "Plan", description: "Select channels and architecture." },
          { step: "03", title: "Execute", description: "Launch campaigns and web assets." },
          { step: "04", title: "Grow", description: "Refine based on real performance." },
        ],
      };
    case "portfolio-grid":
      return {
        eyebrow: "Featured Portfolio",
        title: "Project Showcase",
        description: "Displays verified portfolio entries from the IGDMA CMS.",
      };
    case "testimonials":
      return {
        eyebrow: "Client Feedback",
        title: "Verified Testimonials",
        items: [],
      };
    case "team-members":
      return {
        eyebrow: "Our Team",
        title: "Agency Specialists",
        members: [],
      };
    case "faq-accordion":
      return {
        eyebrow: "FAQ",
        title: "Frequently Asked Questions",
        items: [
          {
            question: "How do we get started with IGDMA?",
            answer: "Reach out through our Contact page to schedule an initial discovery discussion.",
          },
        ],
      };
    case "cta":
      return {
        eyebrow: "Next Step",
        title: "Ready to discuss your goals?",
        description: "Connect with the IGDMA team to plan your digital growth.",
        buttonLabel: "Get in Touch",
        buttonHref: "/contact",
      };
    case "logo-strip":
      return {
        label: "Platforms & Ecosystems",
        logos: [{ name: "Google" }, { name: "LinkedIn" }, { name: "Instagram" }],
      };
    case "video-embed":
      return {
        eyebrow: "Video Overview",
        title: "Featured Presentation",
        embedUrl: "",
        caption: "Paste a valid YouTube or Vimeo embed URL.",
      };
    case "contact-form":
      return {
        eyebrow: "Get in Touch",
        title: "Start a Growth Conversation",
        description: "Share your goals and preferred service areas.",
      };
    case "custom-html":
      return {
        label: "Restricted Custom Markup",
        html: "<p>Structured safe HTML snippet.</p>",
      };
  }
}
