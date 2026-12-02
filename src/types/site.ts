/**
 * Shared TypeScript types for public navigation, services, and footer data.
 * Designed so static defaults can later be replaced by CMS database records.
 */

export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface ServiceNavItem extends NavLinkItem {
  id: string;
  category: string;
}

export interface FooterLinkGroup {
  title: string;
  links: NavLinkItem[];
}

export interface ContactPlaceholderItem {
  label: string;
  value: string;
  isPlaceholder: boolean;
}

export interface SocialLinkItem {
  platform: string;
  href: string | null;
  ariaLabel: string;
}

export interface SiteConfig {
  brand: {
    name: string;
    fullName: string;
    domain: string;
    tagline: string;
    description: string;
    logoAssetPath: string | null;
  };
  navigation: {
    primary: NavLinkItem[];
    services: ServiceNavItem[];
    cta: NavLinkItem;
  };
  search: {
    heroPlaceholder: string;
    headerPlaceholder: string;
    emptyStateText: string;
  };
  footer: {
    companyLinks: NavLinkItem[];
    contactItems: ContactPlaceholderItem[];
    socialLinks: SocialLinkItem[];
    legalLinks: NavLinkItem[];
  };
}

