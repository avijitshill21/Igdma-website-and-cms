import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import type { FooterSettingsPayload } from "@/types/navigation";
import { BrandLogo } from "./BrandLogo";
import { Container } from "./Container";

function SocialIcon({ platform }: { platform: string }) {
  switch (platform) {
    case "LinkedIn":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    case "X":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.47A2.75 2.75 0 0 0 2.42 7.19 28.6 28.6 0 0 0 1.95 12a28.6 28.6 0 0 0 .47 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.47 7.64.47 7.64.47s5.93 0 7.64-.47a2.75 2.75 0 0 0 1.94-1.94A28.6 28.6 0 0 0 22.05 12a28.6 28.6 0 0 0-.47-4.81ZM9.95 15.02V8.98L15.2 12l-5.25 3.02Z" />
        </svg>
      );
  }
}

interface FooterProps {
  footerSettings?: FooterSettingsPayload;
}

/**
 * Corporate deep-navy footer for the public IGDMA website.
 * Hydrates from CMS Footer Manager settings with safe fallback to siteConfig.
 */
export function Footer({ footerSettings }: FooterProps) {
  const brandDescription =
    footerSettings?.brandDescription ?? siteConfig.brand.description;
  const columns = footerSettings?.columns ?? [
    {
      id: "services",
      heading: "Services",
      description: "",
      links: siteConfig.navigation.services.map((s) => ({
        id: s.id,
        label: s.label,
        href: s.href,
        openInNewTab: false,
        isVisible: true,
      })),
    },
    {
      id: "company",
      heading: "Company",
      description: "",
      links: siteConfig.footer.companyLinks.map((c, idx) => ({
        id: `comp-${idx}`,
        label: c.label,
        href: c.href,
        openInNewTab: false,
        isVisible: true,
      })),
    },
  ];
  const socialLinks = footerSettings?.socialLinks ??
    siteConfig.footer.socialLinks.map((s, idx) => ({
      id: `soc-${idx}`,
      platform: s.platform,
      href: s.href ?? "",
      ariaLabel: s.ariaLabel,
      isVisible: true,
    }));
  const contactItems = footerSettings?.contactItems ??
    siteConfig.footer.contactItems.map((c, idx) => ({
      id: `contact-${idx}`,
      ...c,
    }));
  const cta = footerSettings?.cta ?? {
    enabled: true,
    heading: "Contact",
    description: "",
    label: siteConfig.navigation.cta.label,
    href: siteConfig.navigation.cta.href,
    openInNewTab: false,
  };
  const copyrightText =
    footerSettings?.copyrightText ??
    `© 2026 ${siteConfig.brand.fullName}. All rights reserved.`;
  const legalLinks = footerSettings?.legalLinks ??
    siteConfig.footer.legalLinks.map((l, idx) => ({
      id: `legal-${idx}`,
      label: l.label,
      href: l.href,
      openInNewTab: false,
      isVisible: true,
    }));

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-200">
      <Container className="py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Overview & Social Links */}
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {brandDescription}
            </p>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Connect
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {socialLinks
                  .filter((s) => s.isVisible)
                  .map((social) => {
                    const hasExternal = Boolean(social.href);
                    const targetHref = hasExternal ? social.href : "/contact";
                    return (
                      <Link
                        key={social.id}
                        href={targetHref}
                        target={hasExternal ? "_blank" : undefined}
                        rel={hasExternal ? "noopener noreferrer" : undefined}
                        aria-label={social.ariaLabel}
                        title={
                          hasExternal
                            ? social.platform
                            : `${social.platform} link configurable via CMS`
                        }
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-navy-800 bg-navy-900 text-slate-300 transition-colors hover:border-electric-500 hover:bg-electric-500 hover:text-white focus-visible:outline-2 focus-visible:outline-electric-400"
                      >
                        <SocialIcon platform={social.platform} />
                      </Link>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Dynamic Footer Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-5">
            {columns.map((col) => (
              <div key={col.id}>
                <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
                  {col.heading}
                </h2>
                {col.description ? (
                  <p className="mt-2 text-xs text-slate-400">
                    {col.description}
                  </p>
                ) : null}
                <ul className="mt-4 space-y-2.5">
                  {col.links
                    .filter((l) => l.isVisible)
                    .map((link) => (
                      <li key={link.id}>
                        <Link
                          href={link.href}
                          target={link.openInNewTab ? "_blank" : undefined}
                          rel={
                            link.openInNewTab
                              ? "noopener noreferrer"
                              : undefined
                          }
                          className="text-sm text-slate-300 transition-colors hover:text-electric-400 focus-visible:outline-2 focus-visible:outline-electric-400"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Contact Details & Footer CTA */}
          <div className="lg:col-span-3">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-white">
              {cta.heading || "Contact"}
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              {contactItems.map((item) => (
                <div key={item.id}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {item.label}
                  </dt>
                  <dd
                    className={
                      item.isPlaceholder
                        ? "mt-0.5 italic text-slate-300"
                        : "mt-0.5 font-medium text-white"
                    }
                  >
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
            {cta.enabled ? (
              <div className="mt-5">
                {cta.description ? (
                  <p className="mb-2 text-xs text-slate-400">
                    {cta.description}
                  </p>
                ) : null}
                <Link
                  href={cta.href}
                  target={cta.openInNewTab ? "_blank" : undefined}
                  rel={cta.openInNewTab ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-2 rounded-xl bg-electric-500 px-4 py-2.5 font-heading text-xs font-semibold text-white transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-electric-400"
                >
                  {cta.label}
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>{copyrightText}</p>
          <div className="flex flex-wrap items-center gap-5">
            {legalLinks
              .filter((l) => l.isVisible)
              .map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  target={item.openInNewTab ? "_blank" : undefined}
                  rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                  className="transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-electric-400"
                >
                  {item.label}
                </Link>
              ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
