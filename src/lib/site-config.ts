import type { SiteConfig } from "@/types/site";

/**
 * Centralized public site configuration for IGDMA.
 * Future CMS integration will hydrate or override these fields from the database.
 */
export const siteConfig: SiteConfig = {
  brand: {
    name: "IGDMA",
    fullName: "IGDMA – International Growth and Digital Marketing Agency",
    domain: "igdma.com",
    tagline: "International Growth & Digital Marketing",
    description:
      "Digital marketing, online growth, and business development agency partnering with local and international businesses, startups, entrepreneurs, and established brands.",
    // Official IGDMA brand mark asset
    logoAssetPath: "/images/igdma-logo.png",
  },
  navigation: {
    primary: [
      { label: "Home", href: "/" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Blog", href: "/blog" },
      { label: "About", href: "/about" },
    ],
    services: [
      {
        id: "seo",
        label: "SEO",
        href: "/services/seo",
        category: "Organic Growth",
        description: "Technical, on-page, and authority search optimization.",
      },
      {
        id: "social-media-marketing",
        label: "Social Media Marketing",
        href: "/services/social-media-marketing",
        category: "Audience",
        description: "Strategic channel management and community engagement.",
      },
      {
        id: "paid-advertising",
        label: "Paid Advertising",
        href: "/services/paid-advertising",
        category: "Performance",
        description: "Targeted acquisition campaigns across search and social.",
      },
      {
        id: "website-design-development",
        label: "Website Design & Development",
        href: "/services/website-design-development",
        category: "Digital Experience",
        description: "High-converting, responsive corporate web platforms.",
      },
      {
        id: "content-marketing",
        label: "Content Marketing",
        href: "/services/content-marketing",
        category: "Authority",
        description: "Editorial, landing page, and growth content systems.",
      },
      {
        id: "branding",
        label: "Branding",
        href: "/services/branding",
        category: "Identity",
        description: "Visual systems, positioning, and brand architecture.",
      },
      {
        id: "marketing-strategy",
        label: "Marketing Strategy",
        href: "/services/marketing-strategy",
        category: "Advisory",
        description: "Go-to-market planning and full-funnel growth roadmaps.",
      },
      {
        id: "email-marketing",
        label: "Email Marketing",
        href: "/services/email-marketing",
        category: "Retention",
        description: "Lifecycle automation, newsletters, and retention flows.",
      },
    ],
    cta: {
      label: "Contact Us",
      href: "/contact",
    },
  },
  search: {
    heroPlaceholder: "Search services, growth solutions, or topics (e.g. SEO, Branding)...",
    headerPlaceholder: "Search IGDMA services...",
    emptyStateText: "No matching services or sections found. Try SEO, Branding, or Strategy.",
  },
  footer: {
    companyLinks: [
      { label: "Home", href: "/" },
      { label: "About IGDMA", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "Blog & Insights", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
    contactItems: [
      {
        label: "Domain",
        value: "igdma.com",
        isPlaceholder: false,
      },
      {
        label: "Email",
        value: "Contact email editable via CMS",
        isPlaceholder: true,
      },
      {
        label: "Phone",
        value: "Phone number editable via CMS",
        isPlaceholder: true,
      },
      {
        label: "Location",
        value: "Office address editable via CMS",
        isPlaceholder: true,
      },
    ],
    socialLinks: [
      {
        platform: "LinkedIn",
        href: null,
        ariaLabel: "LinkedIn profile (URL configurable via CMS)",
      },
      {
        platform: "X",
        href: null,
        ariaLabel: "X profile (URL configurable via CMS)",
      },
      {
        platform: "Instagram",
        href: null,
        ariaLabel: "Instagram profile (URL configurable via CMS)",
      },
      {
        platform: "YouTube",
        href: null,
        ariaLabel: "YouTube channel (URL configurable via CMS)",
      },
    ],
    legalLinks: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
};

