import type { HomepageContent } from "@/types/homepage";

/**
 * Centralized CMS-ready homepage content for IGDMA.
 * All proof-sensitive fields (testimonials, portfolio) remain honest placeholders
 * or empty states until populated with verified business records via the CMS.
 */
export const homepageContent: HomepageContent = {
  hero: {
    eyebrow: "IGDMA • International Growth & Digital Marketing Agency",
    headlinePrefix: "Your Strategic Partner for",
    headlineHighlight: "Digital Marketing",
    headlineSuffix: "& Measurable Online Growth",
    subheadline:
      "We help local and international businesses, startups, entrepreneurs, and established brands build cohesive digital ecosystems across search, paid media, brand identity, and high-converting web experiences.",
    primaryCtaLabel: "Start Your Growth Plan",
    primaryCtaHref: "/contact",
    secondaryCtaLabel: "Explore Services",
    secondaryCtaHref: "/services",
    frameworkHighlights: [
      "Discover",
      "Attract",
      "Engage",
      "Convert",
      "Grow",
    ],
  },
  trustedPlatforms: {
    label: "Digital ecosystems & advertising platforms we help brands grow across",
    platforms: [
      { id: "google", name: "Google", ariaLabel: "Google platform" },
      { id: "facebook", name: "Facebook", ariaLabel: "Facebook platform" },
      { id: "instagram", name: "Instagram", ariaLabel: "Instagram platform" },
      { id: "youtube", name: "YouTube", ariaLabel: "YouTube platform" },
      { id: "linkedin", name: "LinkedIn", ariaLabel: "LinkedIn platform" },
      { id: "tiktok", name: "TikTok", ariaLabel: "TikTok platform" },
      { id: "x", name: "X", ariaLabel: "X platform" },
      { id: "shopify", name: "Shopify", ariaLabel: "Shopify platform" },
    ],
  },
  agencyIntro: {
    eyebrow: "ABOUT IGDMA",
    title: "We turn digital opportunities into business growth.",
    lead: "IGDMA (International Growth and Digital Marketing Agency) helps businesses strengthen their online presence, attract relevant audiences, and build sustainable digital momentum.",
    body: "By combining strategic thinking, creative execution, and performance-focused marketing, we align brand clarity, web experiences, and multi-channel campaigns around real business objectives—without disconnected silos.",
    audiences: [
      "Local & International Businesses",
      "High-Growth Startups",
      "Independent Entrepreneurs",
      "Established Brands",
    ],
    traits: [
      "Strategic & Structured",
      "Modern & Growth-Oriented",
      "Transparent & Trustworthy",
      "CMS-Ready Architecture",
    ],
    primaryCtaLabel: "Discover IGDMA",
    primaryCtaHref: "/about",
    secondaryCtaLabel: "Explore Our Services",
    secondaryCtaHref: "/services",
    strategyCardTitle: "Strategy First",
    strategyCardBody:
      "Every engagement begins by understanding your business goals, market position, and target audience before selecting channels.",
    growthCardTitle: "Growth Focused",
    growthCardBody:
      "Designed to improve online visibility, attract relevant audiences, and convert attention into measurable business momentum.",
    collaborationTitle: "Cross-Channel Expertise",
    collaborationBody:
      "Search, social, paid media, branding, and web working together as one cohesive system.",
  },
  servicesSection: {
    eyebrow: "WHAT WE DO",
    title: "Our Digital Marketing Services",
    description:
      "IGDMA provides structured digital marketing solutions that help businesses improve visibility, attract relevant audiences, and grow online.",
    ctaLabel: "Explore All Services",
    ctaHref: "/services",
    cards: [
      {
        id: "seo",
        number: "01",
        title: "SEO & Organic Search",
        description:
          "Improve search visibility and help potential customers discover your business through search engines.",
        href: "/services/seo",
        theme: "navy",
        desktopSpan: "md:col-span-4",
      },
      {
        id: "social-media-marketing",
        number: "02",
        title: "Social Media Marketing",
        description:
          "Build brand awareness, connect with audiences, and grow your social media presence.",
        href: "/services/social-media-marketing",
        theme: "light",
        desktopSpan: "md:col-span-2",
      },
      {
        id: "paid-advertising",
        number: "03",
        title: "Paid Advertising",
        description:
          "Reach relevant audiences through strategically managed advertising campaigns.",
        href: "/services/paid-advertising",
        theme: "white",
        desktopSpan: "md:col-span-2",
      },
      {
        id: "website-design-development",
        number: "04",
        title: "Website Design & Development",
        description:
          "Create professional digital experiences that communicate your brand and support business goals.",
        href: "/services/website-design-development",
        theme: "navy",
        desktopSpan: "md:col-span-4",
      },
      {
        id: "content-marketing",
        number: "05",
        title: "Content Marketing",
        description:
          "Create valuable content that communicates your message, builds trust, and supports customer engagement.",
        href: "/services/content-marketing",
        theme: "light",
        desktopSpan: "md:col-span-3",
      },
      {
        id: "branding",
        number: "06",
        title: "Branding & Creative Design",
        description:
          "Build a consistent visual identity that makes your business recognizable and memorable.",
        href: "/services/branding",
        theme: "white",
        desktopSpan: "md:col-span-3",
      },
      {
        id: "marketing-strategy",
        number: "07",
        title: "Marketing Strategy",
        description:
          "Develop structured marketing strategies based on business objectives, audience insights, and market research.",
        href: "/services/marketing-strategy",
        theme: "navy",
        desktopSpan: "md:col-span-4",
      },
      {
        id: "email-marketing",
        number: "08",
        title: "Email Marketing",
        description:
          "Build stronger customer relationships through targeted email communication and automated campaigns.",
        href: "/services/email-marketing",
        theme: "light",
        desktopSpan: "md:col-span-2",
      },
    ],
  },
  postsSection: {
    eyebrow: "Insights & Posts",
    title: "Growth perspectives & agency updates",
    description:
      "Sample editorial placeholders ready to be replaced by live articles published through the IGDMA CMS.",
    items: [
      {
        id: "post-placeholder-1",
        category: "SEO & Content",
        title: "Aligning Technical Search Foundations with Brand Storytelling",
        summary:
          "Sample CMS post placeholder. Once the CMS blog module is connected, published insights from the IGDMA team will render here automatically.",
        statusLabel: "Sample CMS Post Placeholder",
        isPlaceholder: true,
      },
      {
        id: "post-placeholder-2",
        category: "Paid Advertising",
        title: "Structuring Multi-Platform Acquisition Without Wasted Ad Spend",
        summary:
          "Sample CMS post placeholder. Editorial summaries, categories, and cover metadata will be managed directly inside the admin dashboard.",
        statusLabel: "Sample CMS Post Placeholder",
        isPlaceholder: true,
      },
      {
        id: "post-placeholder-3",
        category: "Marketing Strategy",
        title: "From First Impression to Retention: Connecting Web & Email Flows",
        summary:
          "Sample CMS post placeholder. Future posts will be filterable and searchable across the public website.",
        statusLabel: "Sample CMS Post Placeholder",
        isPlaceholder: true,
      },
    ],
  },
  whyIgdma: {
    eyebrow: "Why IGDMA",
    title: "Strategic clarity before execution—built for long-term brand equity",
    description:
      "We focus on clear positioning, disciplined channel integration, and transparent foundations rather than empty hype.",
    pillars: [
      {
        id: "unified-strategy",
        title: "Unified Growth Architecture",
        description:
          "SEO, paid media, social, content, email, and web development work from a single coordinated strategy so channels reinforce one another.",
      },
      {
        id: "stage-adaptable",
        title: "Built for Every Growth Stage",
        description:
          "Whether launching a startup from zero or modernizing an established brand across international markets, workflows adapt to your business realities.",
      },
      {
        id: "conversion-led-design",
        title: "Corporate Polish Meets Conversion",
        description:
          "Clean visual hierarchy, modern brand identity, and purposeful motion ensure visitors understand your value quickly and take action.",
      },
      {
        id: "honest-execution",
        title: "Transparent & Measurable Process",
        description:
          "Clear deliverables, structured milestones, and honest reporting grounded in real business objectives rather than vanity metrics.",
      },
    ],
  },
  howWeWork: {
    eyebrow: "How We Work",
    title: "A five-stage framework built to compound momentum",
    description:
      "Our structured methodology connects audience discovery with acquisition, engagement, conversion, and ongoing expansion.",
    steps: [
      {
        stepNumber: "01",
        title: "Discover",
        summary:
          "Audit your market position, audience intent, digital assets, and competitive landscape to identify clear growth levers.",
        focus: "Research & Diagnostics",
      },
      {
        stepNumber: "02",
        title: "Attract",
        summary:
          "Build targeted visibility through search engine optimization, strategic social content, and disciplined paid acquisition.",
        focus: "Reach & Visibility",
      },
      {
        stepNumber: "03",
        title: "Engage",
        summary:
          "Turn attention into trust with cohesive branding, authoritative content marketing, and responsive digital experiences.",
        focus: "Brand & Content",
      },
      {
        stepNumber: "04",
        title: "Convert",
        summary:
          "Guide qualified prospects toward inquiry or purchase through high-clarity landing flows and conversion-focused web design.",
        focus: "UX & Funnel Flow",
      },
      {
        stepNumber: "05",
        title: "Grow",
        summary:
          "Strengthen lifetime value and scale winning channels via email retention, ongoing optimization, and business development strategy.",
        focus: "Retention & Scale",
      },
    ],
  },
  portfolio: {
    eyebrow: "Featured Portfolio",
    title: "Selected project showcase layout",
    description:
      "Structured portfolio slots prepared for verified IGDMA engagements.",
    disclaimer:
      "Sample Placeholder Preview: No client names, statistics, or project outcomes are fabricated. Verified case studies will appear here once published via the CMS.",
    items: [
      {
        id: "sample-slot-1",
        slotLabel: "Sample Placeholder 01",
        category: "Website Design & SEO",
        title: "Corporate Web Platform & Search Foundation Blueprint",
        summary:
          "Reserved CMS showcase slot for an upcoming web architecture and organic growth engagement.",
        isPlaceholder: true,
      },
      {
        id: "sample-slot-2",
        slotLabel: "Sample Placeholder 02",
        category: "Paid Advertising & Strategy",
        title: "Multi-Channel Lead Generation System Blueprint",
        summary:
          "Reserved CMS showcase slot for a cross-platform acquisition and funnel optimization case study.",
        isPlaceholder: true,
      },
      {
        id: "sample-slot-3",
        slotLabel: "Sample Placeholder 03",
        category: "Branding & Content",
        title: "Brand Identity Refresh & Lifecycle Content Architecture",
        summary:
          "Reserved CMS showcase slot for a visual identity, content marketing, and email retention case study.",
        isPlaceholder: true,
      },
    ],
  },
  industries: {
    eyebrow: "Industries We Serve",
    title: "Digital growth strategies adaptable across key sectors",
    description:
      "We partner with local and international organizations operating in competitive B2B and consumer markets.",
    items: [
      {
        id: "saas-tech",
        name: "Technology & SaaS Startups",
        description:
          "Product positioning, demand generation, and scalable web conversion flows.",
      },
      {
        id: "ecommerce-retail",
        name: "E-Commerce & Consumer Brands",
        description:
          "Cross-channel acquisition, storefront UX, and lifecycle email retention.",
      },
      {
        id: "b2b-services",
        name: "Professional & B2B Services",
        description:
          "Authority content, LinkedIn visibility, and qualified lead pipelines.",
      },
      {
        id: "healthcare-wellness",
        name: "Healthcare & Wellness",
        description:
          "Trust-first brand presentation, local SEO, and patient/client acquisition.",
      },
      {
        id: "real-estate",
        name: "Real Estate & Property",
        description:
          "High-impact digital showcases, geo-targeted paid ads, and inquiry funnels.",
      },
      {
        id: "education-training",
        name: "Education & Training",
        description:
          "Enrollment campaigns, content ecosystems, and multi-channel nurture journeys.",
      },
      {
        id: "hospitality-local",
        name: "Hospitality & Local Enterprises",
        description:
          "Local search dominance, social storytelling, and direct booking growth.",
      },
      {
        id: "finance-consulting",
        name: "Finance & Advisory Firms",
        description:
          "Credibility-driven digital presence, search visibility, and strategic outreach.",
      },
    ],
  },
  testimonials: {
    eyebrow: "Client Testimonials",
    title: "Verified partner feedback",
    emptyTitle: "Testimonials awaiting verified client entries",
    emptyDescription:
      "IGDMA never publishes invented reviews or fabricated quotes. Verified client testimonials will display automatically once added and approved in the CMS.",
    items: [],
  },
  faq: {
    eyebrow: "Frequently Asked Questions",
    title: "Clarity before we begin working together",
    description:
      "Answers to common questions about IGDMA's services, process, and engagement structure.",
    items: [
      {
        id: "faq-services",
        question: "What core services does IGDMA provide?",
        answer:
          "IGDMA delivers integrated growth across eight core disciplines: SEO, Social Media Marketing, Paid Advertising, Website Design & Development, Content Marketing, Branding, Marketing Strategy, and Email Marketing.",
      },
      {
        id: "faq-clients",
        question: "Who does IGDMA work with?",
        answer:
          "We work with local and international businesses, startups, entrepreneurs, and established brands looking to strengthen their online presence and build structured customer acquisition systems.",
      },
      {
        id: "faq-single-vs-full",
        question: "Can we start with one service or do we need a full-retainer package?",
        answer:
          "You can engage IGDMA for a focused priority—such as Website Design & Development, SEO, or Paid Advertising—or combine multiple disciplines under a unified Discover, Attract, Engage, Convert, and Grow roadmap.",
      },
      {
        id: "faq-process",
        question: "How does your five-stage growth process work?",
        answer:
          "Every engagement follows five connected phases: Discover (auditing your brand, audience, and market), Attract (driving qualified traffic), Engage (building brand trust with content), Convert (optimizing web and funnel experiences), and Grow (scaling retention and performance).",
      },
      {
        id: "faq-cms",
        question: "Will our website and content be easy to update over time?",
        answer:
          "Yes. Our web architecture is built with clean structure and future CMS editability in mind so headlines, services, posts, portfolio entries, FAQs, and contact details stay easy to maintain.",
      },
    ],
  },
  contactCta: {
    eyebrow: "Let’s Build Momentum",
    title: "Ready to align your brand, channels, and digital growth strategy?",
    description:
      "Connect with IGDMA to discuss your goals across search, paid acquisition, branding, content, or custom web development.",
    primaryLabel: "Request a Strategy Conversation",
    primaryHref: "/contact",
    secondaryLabel: "Review Core Services",
    secondaryHref: "/services",
    cmsNote:
      "Interactive inquiry form and direct contact channels will be connected through the upcoming Contact & CMS milestones.",
  },
};

