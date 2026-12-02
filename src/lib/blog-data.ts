import type { BlogArticle } from "@/types/content";

/**
 * Sample placeholder blog articles.
 * Ready to be replaced by database-backed CMS articles in upcoming milestones.
 */
export const blogData: BlogArticle[] = [
  {
    slug: "aligning-technical-search-with-brand-storytelling",
    category: "SEO & Content",
    title: "Aligning Technical Search Foundations with Brand Storytelling",
    summary:
      "Sample CMS post placeholder. Once the CMS blog module is connected, published insights from the IGDMA team will render here automatically.",
    statusLabel: "Sample CMS Post Placeholder",
    relatedServiceSlug: "seo",
    isPlaceholder: true,
    sections: [
      {
        heading: "Why Structure and Messaging Belong Together",
        body: "Sample article section: Search visibility works best when clean technical architecture supports clear, human-first messaging that answers real customer intent.",
      },
      {
        heading: "Connecting Pages to the Customer Journey",
        body: "Sample article section: Organizing core service pages, educational articles, and clear calls to action helps both visitors and search engines navigate your value proposition.",
      },
    ],
  },
  {
    slug: "structuring-multi-platform-paid-acquisition",
    category: "Paid Advertising",
    title: "Structuring Multi-Platform Acquisition Without Wasted Ad Spend",
    summary:
      "Sample CMS post placeholder. Editorial summaries, categories, and cover metadata will be managed directly inside the admin dashboard.",
    statusLabel: "Sample CMS Post Placeholder",
    relatedServiceSlug: "paid-advertising",
    isPlaceholder: true,
    sections: [
      {
        heading: "Audience Clarity Before Budget Scaling",
        body: "Sample article section: Effective paid advertising begins with clear audience segmentation, offer positioning, and aligned landing page experiences.",
      },
      {
        heading: "Keeping Creative and Landing Pages Consistent",
        body: "Sample article section: When ad messaging matches the headline and action on the destination page, prospects move forward with greater confidence.",
      },
    ],
  },
  {
    slug: "connecting-web-and-email-retention-flows",
    category: "Marketing Strategy",
    title: "From First Impression to Retention: Connecting Web & Email Flows",
    summary:
      "Sample CMS post placeholder. Future posts will be filterable and searchable across the public website.",
    statusLabel: "Sample CMS Post Placeholder",
    relatedServiceSlug: "email-marketing",
    isPlaceholder: true,
    sections: [
      {
        heading: "Beyond the First Visit",
        body: "Sample article section: Most digital buyers need multiple touchpoints before making a decision. Connecting web inquiries with thoughtful email follow-ups preserves momentum.",
      },
      {
        heading: "Building Repeatable Retention Systems",
        body: "Sample article section: Structured onboarding and value-driven newsletters keep your brand top of mind long after initial discovery.",
      },
    ],
  },
];

export function getBlogArticleBySlug(slug: string): BlogArticle | undefined {
  return blogData.find((article) => article.slug === slug);
}
