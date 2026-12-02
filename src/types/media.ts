export type MediaResourceType = "image" | "document";

export interface MediaVariants {
  thumbnail?: string;
  small?: string;
  medium?: string;
  large?: string;
  original: string;
  srcSet?: string;
}

export interface MediaUsageReference {
  kind:
    | "page"
    | "page_block"
    | "blog_post"
    | "portfolio_item"
    | "seo"
    | "site_setting";
  id: string;
  label: string;
  href?: string;
}

export interface MediaAssetDto {
  id: string;
  filename: string;
  title: string;
  mimeType: string;
  resourceType: MediaResourceType;
  sizeBytes: number;
  url: string;
  storageProvider: string;
  providerPublicId: string | null;
  altText: string;
  caption: string;
  description: string;
  width: number | null;
  height: number | null;
  variants: MediaVariants;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  references: MediaUsageReference[];
  isBuiltin?: boolean;
}

export interface StorageConfigStatus {
  configured: boolean;
  provider: "cloudinary";
  missingEnvVars: string[];
  folder: string;
  message: string;
}
