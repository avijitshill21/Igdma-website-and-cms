export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  linkType: "internal" | "external";
  openInNewTab: boolean;
  isVisible: boolean;
  description?: string;
  children: NavMenuItem[];
}

export interface ManagedMenu {
  id: string;
  name: string;
  location: "header" | "footer";
  isActive: boolean;
  items: NavMenuItem[];
  updatedAt: string;
}

export interface NavigationSettingsPayload {
  menus: ManagedMenu[];
  activeHeaderMenuId: string;
  activeFooterMenuId: string;
  headerCta: {
    label: string;
    href: string;
    openInNewTab: boolean;
  };
}

export interface FooterColumnLink {
  id: string;
  label: string;
  href: string;
  openInNewTab: boolean;
  isVisible: boolean;
}

export interface FooterColumn {
  id: string;
  heading: string;
  description: string;
  links: FooterColumnLink[];
}

export interface FooterSocialLink {
  id: string;
  platform: "LinkedIn" | "X" | "Instagram" | "YouTube" | "Facebook";
  href: string;
  ariaLabel: string;
  isVisible: boolean;
}

export interface FooterContactItem {
  id: string;
  label: string;
  value: string;
  isPlaceholder: boolean;
}

export interface FooterSettingsPayload {
  brandDescription: string;
  columns: FooterColumn[];
  socialLinks: FooterSocialLink[];
  contactItems: FooterContactItem[];
  cta: {
    enabled: boolean;
    heading: string;
    description: string;
    label: string;
    href: string;
    openInNewTab: boolean;
  };
  copyrightText: string;
  legalLinks: FooterColumnLink[];
}
