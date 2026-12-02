export interface TiptapMark {
  type: "bold" | "italic" | "code" | "strike" | "link";
  attrs?: Record<string, unknown>;
}

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
}

export interface TiptapDocument {
  type: "doc";
  content: TiptapNode[];
}

export interface BlogCategoryDto {
  id: string;
  slug: string;
  name: string;
  postCount?: number;
}

export interface BlogTagDto {
  id: string;
  slug: string;
  name: string;
  postCount?: number;
}

export interface BlogSeoDto {
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string;
  canonicalUrl: string;
  noIndex: boolean;
}

export interface BlogPostDto {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: TiptapDocument;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  featuredImageUrl: string;
  featuredImageAlt: string;
  authorId: string | null;
  authorName: string;
  readingTimeMinutes: number;
  categories: BlogCategoryDto[];
  tags: BlogTagDto[];
  seo: BlogSeoDto;
  scheduledAt: string | null;
  publishedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isPlaceholder?: boolean;
}
