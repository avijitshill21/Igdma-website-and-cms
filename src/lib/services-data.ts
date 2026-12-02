import type { ServiceDetail } from "@/types/content";

export const SERVICE_FILTER_CATEGORIES = [
  "All Services",
  "SEO",
  "Social Media",
  "Paid Advertising",
  "Website Development",
  "Content Marketing",
  "Branding",
  "Marketing Strategy",
  "Email Marketing",
] as const;

export const servicesData: ServiceDetail[] = [
  {
    slug: "seo",
    number: "01",
    title: "SEO & Organic Search",
    shortTitle: "SEO",
    category: "SEO",
    filterCategory: "SEO",
    cardTheme: "navy",
    keywords: ["seo", "search", "organic", "google", "keywords", "ranking"],
    summary:
      "Improve your search visibility and help potential customers discover your business organically.",
    overview:
      "Search engine optimization builds durable organic visibility by aligning technical site health, search intent research, and authoritative page structure.",
    included: [
      "Technical crawlability, indexing, and core site structure review",
      "Keyword and search-intent research mapped to buyer journeys",
      "On-page titles, meta descriptions, headings, and internal links",
      "Local and international search targeting structure",
    ],
    benefits: [
      "Capture high-intent prospects actively searching for your solutions",
      "Build compounding organic discovery without relying solely on ad spend",
      "Improve website clarity for both users and search engines",
    ],
    process: [
      {
        step: "01",
        title: "Technical & Search Audit",
        detail: "Assess indexing health, page structure, and current keyword footprint.",
      },
      {
        step: "02",
        title: "Keyword & Page Mapping",
        detail: "Align target search terms with dedicated service and content pages.",
      },
      {
        step: "03",
        title: "On-Page & Content Optimization",
        detail: "Refine headings, metadata, schema basics, and internal navigation.",
      },
      {
        step: "04",
        title: "Ongoing Refinement",
        detail: "Review visibility signals and expand high-value search topics.",
      },
    ],
    deliverables: [
      "Technical site audit and crawlability review",
      "Keyword and search-intent mapping",
      "On-page metadata, headings, and internal linking",
      "Content optimization recommendations",
      "Local and international search structure",
    ],
    idealFor: [
      "Businesses seeking consistent inbound discovery",
      "Startups building long-term search equity",
      "Established brands modernizing site architecture",
    ],
    faqs: [
      {
        question: "What does IGDMA's SEO work cover?",
        answer:
          "We cover technical foundations, keyword and intent research, on-page structure, and content alignment so search engines and users clearly understand your offerings.",
      },
      {
        question: "Can SEO be paired with Website Design & Development?",
        answer:
          "Yes. Combining technical SEO with web architecture ensures clean URLs, fast page loads, and semantic HTML from day one.",
      },
    ],
  },
  {
    slug: "social-media-marketing",
    number: "02",
    title: "Social Media Marketing",
    shortTitle: "Social Media Marketing",
    category: "Social Media",
    filterCategory: "Social Media",
    cardTheme: "lavender",
    keywords: [
      "social",
      "instagram",
      "facebook",
      "youtube",
      "linkedin",
      "calendar",
      "community",
    ],
    summary:
      "Build brand awareness, engage your audience, and grow your social media presence.",
    overview:
      "Consistent social media marketing turns brand positioning into ongoing audience engagement across the platforms where your buyers spend time.",
    included: [
      "Channel positioning across Instagram, Facebook, YouTube, and LinkedIn",
      "Structured monthly content calendars and post formats",
      "Creative visual direction and caption messaging",
      "Community engagement guidelines and campaign alignment",
    ],
    benefits: [
      "Keep your brand visible and memorable in your audience's daily feeds",
      "Build familiarity and trust before prospects visit your website",
      "Coordinate organic social storytelling with paid and content campaigns",
    ],
    process: [
      {
        step: "01",
        title: "Channel & Audience Audit",
        detail: "Identify where your buyers engage and clarify brand voice.",
      },
      {
        step: "02",
        title: "Content Pillar Planning",
        detail: "Establish recurring educational, brand, and offer themes.",
      },
      {
        step: "03",
        title: "Calendar & Creative Production",
        detail: "Prepare platform-native visuals, copy, and publishing cadence.",
      },
      {
        step: "04",
        title: "Engagement & Iteration",
        detail: "Refine formats based on audience response and campaign goals.",
      },
    ],
    deliverables: [
      "Channel positioning and content pillars",
      "Structured monthly content calendars",
      "Creative post formats and visual direction",
      "Community engagement guidelines",
      "Cross-channel campaign coordination",
    ],
    idealFor: [
      "Brands building consistent market visibility",
      "Founders and entrepreneurs growing audience trust",
      "Businesses launching new products or services",
    ],
    faqs: [
      {
        question: "Which social platforms do you plan around?",
        answer:
          "We tailor channel selection to your audience—including LinkedIn, Instagram, Facebook, YouTube, TikTok, and X.",
      },
    ],
  },
  {
    slug: "paid-advertising",
    number: "03",
    title: "Paid Advertising",
    shortTitle: "Paid Advertising",
    category: "Paid Advertising",
    filterCategory: "Paid Advertising",
    cardTheme: "sky",
    keywords: [
      "paid",
      "ads",
      "google ads",
      "meta ads",
      "ppc",
      "campaigns",
      "advertising",
    ],
    summary:
      "Reach relevant audiences through strategically managed advertising campaigns.",
    overview:
      "Disciplined paid media connects clear offers with high-intent audiences across search and social channels while keeping messaging aligned with your landing pages.",
    included: [
      "Campaign architecture for Google Ads and social ad platforms",
      "Audience segmentation and intent targeting",
      "Ad copywriting and creative direction",
      "Landing page alignment and conversion tracking planning",
    ],
    benefits: [
      "Accelerate visibility in front of targeted local or international buyers",
      "Avoid disconnected clicks by aligning ad messaging with landing pages",
      "Maintain clear visibility into campaign structure and audience focus",
    ],
    process: [
      {
        step: "01",
        title: "Offer & Funnel Review",
        detail: "Clarify campaign goals, audience segments, and destination pages.",
      },
      {
        step: "02",
        title: "Campaign Architecture",
        detail: "Structure ad groups, targeting parameters, and creative variations.",
      },
      {
        step: "03",
        title: "Launch & Tracking Alignment",
        detail: "Deploy campaigns with clean conversion event structure.",
      },
      {
        step: "04",
        title: "Continuous Optimization",
        detail: "Refine targeting, messaging, and budget allocation over time.",
      },
    ],
    deliverables: [
      "Campaign structure and audience segmentation",
      "Ad copywriting and creative direction",
      "Landing page alignment recommendations",
      "Conversion tracking setup planning",
      "Ongoing campaign optimization cycles",
    ],
    idealFor: [
      "Organizations seeking faster market reach",
      "Product launches and seasonal promotions",
      "B2B and consumer lead generation funnels",
    ],
    faqs: [
      {
        question: "How do paid ads connect with the rest of our marketing?",
        answer:
          "We align ad messaging directly with dedicated landing experiences, brand identity, and follow-up email flows to reduce friction.",
      },
    ],
  },
  {
    slug: "website-design-development",
    number: "04",
    title: "Website Design & Development",
    shortTitle: "Website Design & Development",
    category: "Website Development",
    filterCategory: "Website Development",
    cardTheme: "neutral",
    keywords: [
      "website",
      "web",
      "design",
      "development",
      "nextjs",
      "ui",
      "ux",
      "landing page",
    ],
    summary:
      "Build modern, responsive websites that communicate your brand and support business growth.",
    overview:
      "Your website is the core hub of your digital growth. We design and engineer responsive, accessible, CMS-ready web platforms built for speed and conversion clarity.",
    included: [
      "Information architecture, user flows, and UX wireframing",
      "Responsive desktop, tablet, and mobile interface design",
      "Modern Next.js & TypeScript frontend engineering",
      "CMS-ready content modeling and accessibility best practices",
    ],
    benefits: [
      "Present a credible, modern corporate brand experience on every screen",
      "Guide visitors smoothly toward inquiries and service discovery",
      "Maintain content cleanly as your business evolves",
    ],
    process: [
      {
        step: "01",
        title: "Architecture & Wireframes",
        detail: "Map user journeys, page hierarchy, and conversion paths.",
      },
      {
        step: "02",
        title: "UI & Visual System",
        detail: "Design responsive layouts with strong typography and hierarchy.",
      },
      {
        step: "03",
        title: "Engineering & CMS Setup",
        detail: "Build fast, accessible components with clean content models.",
      },
      {
        step: "04",
        title: "QA & Launch Readiness",
        detail: "Verify cross-device responsiveness, performance, and SEO basics.",
      },
    ],
    deliverables: [
      "Information architecture and UX wireframing",
      "Responsive desktop, tablet, and mobile UI design",
      "Modern Next.js & TypeScript implementation",
      "CMS-ready content modeling",
      "Accessibility and performance optimization",
    ],
    idealFor: [
      "Companies outgrowing generic template websites",
      "Startups needing a credible launch platform",
      "Brands requiring custom CMS control",
    ],
    faqs: [
      {
        question: "Are websites built to be editable later?",
        answer:
          "Yes. Content structures are separated cleanly so headlines, services, posts, and contact details can be managed through a CMS.",
      },
    ],
  },
  {
    slug: "content-marketing",
    number: "05",
    title: "Content Marketing",
    shortTitle: "Content Marketing",
    category: "Content Marketing",
    filterCategory: "Content Marketing",
    cardTheme: "amber",
    keywords: ["content", "articles", "blog", "copywriting", "editorial"],
    summary:
      "Create valuable content that builds trust, communicates your message, and attracts potential customers.",
    overview:
      "Strategic content marketing answers real buyer questions, reinforces brand authority, and fuels SEO, social media, and email retention.",
    included: [
      "Editorial strategy and topic cluster planning",
      "Website, service page, and landing page copywriting",
      "Educational articles and growth insight guides",
      "Content repurposing workflows across social and email",
    ],
    benefits: [
      "Educate prospects clearly and shorten complex buying conversations",
      "Support organic search growth with structured, helpful articles",
      "Maintain a consistent brand voice across every customer touchpoint",
    ],
    process: [
      {
        step: "01",
        title: "Audience Question Discovery",
        detail: "Identify key buyer objections, topics, and search opportunities.",
      },
      {
        step: "02",
        title: "Editorial Roadmap",
        detail: "Plan articles, landing copy, and supporting assets.",
      },
      {
        step: "03",
        title: "Production & Review",
        detail: "Craft clear, brand-aligned copy structured for readability.",
      },
      {
        step: "04",
        title: "Distribution & Reuse",
        detail: "Adapt core pieces for search, social channels, and email flows.",
      },
    ],
    deliverables: [
      "Editorial strategy and topic clusters",
      "Website and landing page copywriting",
      "Educational articles and insight guides",
      "Content repurposing workflows",
      "Brand voice consistency guidelines",
    ],
    idealFor: [
      "B2B and service brands educating complex buyers",
      "Companies building organic search authority",
      "Teams needing a repeatable editorial system",
    ],
    faqs: [
      {
        question: "How does content marketing support SEO and social?",
        answer:
          "Core articles and guides serve as the foundation for search visibility while also feeding social posts and email newsletters.",
      },
    ],
  },
  {
    slug: "branding",
    number: "06",
    title: "Branding & Creative Design",
    shortTitle: "Branding",
    category: "Branding",
    filterCategory: "Branding",
    cardTheme: "violet",
    keywords: ["branding", "logo", "identity", "typography", "creative", "design"],
    summary:
      "Build a consistent visual identity that makes your business recognizable and memorable.",
    overview:
      "Strong branding gives every campaign, website, and social post a unified visual voice that signals professionalism and trust.",
    included: [
      "Brand positioning and visual direction",
      "Logo system, wordmark, and clear-space rules",
      "Color palette and typography pairing",
      "Digital brand guidelines and reusable campaign templates",
    ],
    benefits: [
      "Differentiate your business with a cohesive, corporate-ready identity",
      "Eliminate visual inconsistency across web, social, and advertising",
      "Speed up future marketing production with documented brand rules",
    ],
    process: [
      {
        step: "01",
        title: "Brand Discovery",
        detail: "Align visual direction with audience expectations and positioning.",
      },
      {
        step: "02",
        title: "Visual Exploration",
        detail: "Develop logo concepts, typography pairing, and color systems.",
      },
      {
        step: "03",
        title: "Identity Refinement",
        detail: "Polish marks and UI components across light and dark surfaces.",
      },
      {
        step: "04",
        title: "Guidelines Delivery",
        detail: "Package reusable assets and documentation for your team.",
      },
    ],
    deliverables: [
      "Brand positioning and visual direction",
      "Logo system and usage rules",
      "Color palette and typography pairing",
      "Digital brand guidelines documentation",
      "Campaign and web UI asset templates",
    ],
    idealFor: [
      "New ventures establishing market presence",
      "Growing businesses unifying fragmented visuals",
      "Established brands modernizing their digital look",
    ],
    faqs: [
      {
        question: "Do we receive usable digital brand guidelines?",
        answer:
          "Yes. We document typography, color systems, and layout rules so your team and website stay consistent.",
      },
    ],
  },
  {
    slug: "marketing-strategy",
    number: "07",
    title: "Marketing Strategy",
    shortTitle: "Marketing Strategy",
    category: "Marketing Strategy",
    filterCategory: "Marketing Strategy",
    cardTheme: "sage",
    keywords: ["strategy", "roadmap", "journey", "planning", "growth", "funnel"],
    summary:
      "Build a clear marketing direction based on your business objectives, audience, and market research.",
    overview:
      "Before scaling spend or content output, we map your customer journey, channel priorities, and execution sequence into an actionable growth roadmap.",
    included: [
      "Business objective and market positioning review",
      "Full-funnel customer journey mapping",
      "Channel prioritization and sequencing",
      "Quarterly execution roadmap and measurement alignment",
    ],
    benefits: [
      "Prevent wasted effort on disconnected or premature marketing tactics",
      "Focus budget and energy on the channels best suited to your audience",
      "Create a shared roadmap for internal teams or agency execution",
    ],
    process: [
      {
        step: "01",
        title: "Discovery & Audit",
        detail: "Review current digital footprint, offers, and competitive context.",
      },
      {
        step: "02",
        title: "Journey Mapping",
        detail: "Connect awareness, consideration, conversion, and retention stages.",
      },
      {
        step: "03",
        title: "Channel & Roadmap Plan",
        detail: "Prioritize initiatives into clear phases and deliverables.",
      },
      {
        step: "04",
        title: "Execution Support",
        detail: "Translate strategy into coordinated multi-channel campaigns.",
      },
    ],
    deliverables: [
      "Audience and market positioning review",
      "Full-funnel customer journey mapping",
      "Channel prioritization and sequencing",
      "Quarterly execution roadmap",
      "Measurement framework alignment",
    ],
    idealFor: [
      "Founders planning a go-to-market launch",
      "Businesses entering new local or international regions",
      "Teams aligning multiple marketing channels",
    ],
    faqs: [
      {
        question: "Is Marketing Strategy available as a standalone engagement?",
        answer:
          "Yes. You can begin with a strategic roadmap first and then execute internally or alongside IGDMA.",
      },
    ],
  },
  {
    slug: "email-marketing",
    number: "08",
    title: "Email Marketing",
    shortTitle: "Email Marketing",
    category: "Email Marketing",
    filterCategory: "Email Marketing",
    cardTheme: "ice",
    keywords: ["email", "newsletter", "automation", "retention", "nurture"],
    summary:
      "Build customer relationships through targeted email campaigns and marketing automation.",
    overview:
      "Email marketing turns one-time visitors into ongoing relationships through well-structured onboarding sequences, newsletters, and lifecycle automation.",
    included: [
      "Audience segmentation and list structure planning",
      "Welcome, onboarding, and lead-nurture automation flows",
      "Responsive newsletter templates and campaign copy",
      "Sending cadence and retention optimization review",
    ],
    benefits: [
      "Stay connected with leads and customers through owned direct channels",
      "Automate timely follow-ups after website inquiries or sign-ups",
      "Increase repeat engagement and long-term customer value",
    ],
    process: [
      {
        step: "01",
        title: "Lifecycle Mapping",
        detail: "Identify key touchpoints from initial inquiry to repeat engagement.",
      },
      {
        step: "02",
        title: "Template & Copy Design",
        detail: "Create clean, brand-consistent email layouts and messaging.",
      },
      {
        step: "03",
        title: "Workflow Configuration",
        detail: "Structure triggers, segments, and automated follow-up sequences.",
      },
      {
        step: "04",
        title: "Cadence & Review",
        detail: "Refine messaging and timing based on engagement signals.",
      },
    ],
    deliverables: [
      "Audience segmentation structure",
      "Welcome and nurture automation flows",
      "Newsletter layout and copy templates",
      "Campaign scheduling and cadence planning",
      "Retention and engagement review",
    ],
    idealFor: [
      "Businesses capturing leads from web and ads",
      "E-commerce and service brands improving retention",
      "Teams building direct audience channels",
    ],
    faqs: [
      {
        question: "How does email marketing support lead generation?",
        answer:
          "Automated follow-up flows keep prospects engaged after an initial inquiry or content download until they are ready to convert.",
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceDetail | undefined {
  return servicesData.find((service) => service.slug === slug);
}
