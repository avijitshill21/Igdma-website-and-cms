"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import type { NavMenuItem } from "@/types/navigation";
import { BrandLogo } from "./BrandLogo";
import { Container } from "./Container";
import { SearchBar } from "./SearchBar";
import { useSearchVisibility } from "./SearchVisibilityContext";

interface HeaderProps {
  menuItems?: NavMenuItem[];
  cta?: {
    label: string;
    href: string;
    openInNewTab: boolean;
  };
}

const DEFAULT_HEADER_ITEMS: NavMenuItem[] = [
  {
    id: "nav-home",
    label: "Home",
    href: "/",
    linkType: "internal",
    openInNewTab: false,
    isVisible: true,
    children: [],
  },
  {
    id: "nav-services",
    label: "Services",
    href: "/services",
    linkType: "internal",
    openInNewTab: false,
    isVisible: true,
    children: siteConfig.navigation.services.map((s) => ({
      id: `nav-svc-${s.id}`,
      label: s.label,
      href: s.href,
      linkType: "internal" as const,
      openInNewTab: false,
      isVisible: true,
      description: s.description,
      children: [],
    })),
  },
  ...siteConfig.navigation.primary.slice(1).map((item, idx) => ({
    id: `nav-primary-${idx}`,
    label: item.label,
    href: item.href,
    linkType: "internal" as const,
    openInNewTab: false,
    isVisible: true,
    children: [],
  })),
];

/**
 * Sticky responsive header for the public IGDMA website.
 * Supports CMS-driven navigation items, nested dropdowns, target behavior,
 * scroll-revealed search, and accessible mobile drawer.
 */
export function Header({ menuItems, cta }: HeaderProps) {
  const { showHeaderSearch } = useSearchVisibility();

  const items = (menuItems ?? DEFAULT_HEADER_ITEMS).filter((i) => i.isVisible);
  const resolvedCta = cta ?? {
    label: siteConfig.navigation.cta.label,
    href: siteConfig.navigation.cta.href,
    openInNewTab: false,
  };

  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mobileDrawerId = useId();
  const mobileSearchPanelId = useId();

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (openDropdownId) setOpenDropdownId(null);
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
      if (mobileSearchOpen) setMobileSearchOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openDropdownId, mobileMenuOpen, mobileSearchOpen]);

  const isMobileSearchVisible = showHeaderSearch && mobileSearchOpen;

  function openDropdownWithIntent(id: string) {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setOpenDropdownId(id);
  }

  function closeDropdownWithIntent() {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setOpenDropdownId(null);
    }, 120);
  }

  function closeAllMenus() {
    setOpenDropdownId(null);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
        showHeaderSearch
          ? "border-slate-200/90 bg-white/95 shadow-sm shadow-navy-900/5 backdrop-blur-md"
          : "border-slate-200/60 bg-white/90 backdrop-blur-md"
      }`}
    >
      <Container>
        <div className="flex h-[72px] items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="shrink-0">
            <BrandLogo variant="light" onClick={closeAllMenus} />
          </div>

          {/* Desktop Navigation */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {items.map((item) => {
              const visibleChildren = item.children.filter((c) => c.isVisible);
              if (visibleChildren.length === 0) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-surface-subtle hover:text-electric-500 focus-visible:outline-2 focus-visible:outline-electric-500"
                  >
                    {item.label}
                  </Link>
                );
              }

              const isOpen = openDropdownId === item.id;
              const isWide = visibleChildren.length >= 4;

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => openDropdownWithIntent(item.id)}
                  onMouseLeave={closeDropdownWithIntent}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() =>
                      setOpenDropdownId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-electric-500 ${
                      isOpen
                        ? "bg-surface-subtle text-electric-500"
                        : "text-navy-900 hover:bg-surface-subtle hover:text-electric-500"
                    }`}
                  >
                    <span>{item.label}</span>
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-electric-500" : ""
                      }`}
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {isOpen ? (
                    <div
                      role="region"
                      aria-label={item.label}
                      className={`absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-navy-900/10 ${
                        isWide ? "w-[540px]" : "w-64"
                      }`}
                    >
                      <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2.5">
                        <span className="font-heading text-xs font-semibold uppercase tracking-wider text-navy-800">
                          {item.label}
                        </span>
                        <Link
                          href={item.href}
                          target={item.openInNewTab ? "_blank" : undefined}
                          rel={
                            item.openInNewTab ? "noopener noreferrer" : undefined
                          }
                          onClick={() => setOpenDropdownId(null)}
                          className="text-xs font-semibold text-electric-500 hover:text-electric-600 focus-visible:outline-2 focus-visible:outline-electric-500"
                        >
                          View all &rarr;
                        </Link>
                      </div>

                      <ul
                        className={`grid gap-1.5 ${
                          isWide ? "grid-cols-2" : "grid-cols-1"
                        }`}
                      >
                        {visibleChildren.map((child) => (
                          <li key={child.id}>
                            <Link
                              href={child.href}
                              target={child.openInNewTab ? "_blank" : undefined}
                              rel={
                                child.openInNewTab
                                  ? "noopener noreferrer"
                                  : undefined
                              }
                              onClick={() => setOpenDropdownId(null)}
                              className="group block rounded-xl p-2.5 transition-colors hover:bg-surface-subtle focus-visible:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-electric-500"
                            >
                              <span className="block font-heading text-sm font-semibold text-navy-900 group-hover:text-electric-500">
                                {child.label}
                              </span>
                              {child.description ? (
                                <span className="mt-0.5 block text-xs leading-snug text-slate-600">
                                  {child.description}
                                </span>
                              ) : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          {/* Desktop Right Cluster */}
          <div className="hidden items-center gap-3 lg:flex">
            <div
              aria-hidden={!showHeaderSearch}
              className={`transition-all duration-300 ${
                showHeaderSearch
                  ? "w-64 opacity-100 xl:w-72"
                  : "pointer-events-none w-0 overflow-hidden opacity-0"
              }`}
            >
              {showHeaderSearch ? <SearchBar variant="header" /> : null}
            </div>

            <Link
              href={resolvedCta.href}
              target={resolvedCta.openInNewTab ? "_blank" : undefined}
              rel={resolvedCta.openInNewTab ? "noopener noreferrer" : undefined}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-electric-500 px-4 py-2.5 font-heading text-sm font-semibold text-white shadow-sm shadow-electric-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
            >
              {resolvedCta.label}
            </Link>
          </div>

          {/* Mobile / Tablet Right Controls */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {showHeaderSearch ? (
              <button
                type="button"
                aria-expanded={isMobileSearchVisible}
                aria-controls={mobileSearchPanelId}
                aria-label={
                  isMobileSearchVisible
                    ? "Close search bar"
                    : "Open search bar"
                }
                onClick={() => {
                  setMobileMenuOpen(false);
                  setMobileSearchOpen((prev) => !prev);
                }}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-electric-500 ${
                  isMobileSearchVisible
                    ? "border-electric-500 bg-electric-500/10 text-electric-500"
                    : "border-slate-200 bg-white text-navy-900 hover:border-electric-500/50 hover:text-electric-500"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
            ) : null}

            <button
              ref={mobileMenuButtonRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileDrawerId}
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              onClick={() => {
                setMobileSearchOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 transition-colors hover:border-electric-500/50 hover:text-electric-500 focus-visible:outline-2 focus-visible:outline-electric-500"
            >
              {mobileMenuOpen ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Expandable Search Panel */}
      {isMobileSearchVisible ? (
        <div
          id={mobileSearchPanelId}
          className="border-t border-slate-200 bg-surface-subtle py-3 lg:hidden"
        >
          <Container>
            <SearchBar
              variant="mobile"
              autoFocus
              onNavigate={() => setMobileSearchOpen(false)}
              onEscape={() => setMobileSearchOpen(false)}
            />
          </Container>
        </div>
      ) : null}

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen ? (
        <nav
          id={mobileDrawerId}
          aria-label="Mobile navigation"
          className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-slate-200 bg-white py-4 shadow-lg lg:hidden"
        >
          <Container className="flex flex-col gap-1">
            {items.map((item) => {
              const visibleChildren = item.children.filter((c) => c.isVisible);
              if (visibleChildren.length === 0) {
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    onClick={closeAllMenus}
                    className="rounded-xl px-3 py-2.5 font-heading text-base font-medium text-navy-900 transition-colors hover:bg-surface-subtle hover:text-electric-500 focus-visible:outline-2 focus-visible:outline-electric-500"
                  >
                    {item.label}
                  </Link>
                );
              }

              const expanded = mobileExpandedId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() =>
                      setMobileExpandedId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 font-heading text-base font-medium text-navy-900 transition-colors hover:bg-surface-subtle hover:text-electric-500 focus-visible:outline-2 focus-visible:outline-electric-500"
                  >
                    <span>{item.label}</span>
                    <svg
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                      className={`h-5 w-5 transition-transform duration-200 ${
                        expanded ? "rotate-180 text-electric-500" : ""
                      }`}
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {expanded ? (
                    <ul className="mt-1 ml-3 space-y-1 border-l-2 border-electric-500/30 pl-3">
                      <li>
                        <Link
                          href={item.href}
                          onClick={closeAllMenus}
                          className="block rounded-lg px-3 py-2 text-sm font-semibold text-electric-600 transition-colors hover:bg-surface-subtle"
                        >
                          All {item.label}
                        </Link>
                      </li>
                      {visibleChildren.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={child.href}
                            target={child.openInNewTab ? "_blank" : undefined}
                            rel={
                              child.openInNewTab
                                ? "noopener noreferrer"
                                : undefined
                            }
                            onClick={closeAllMenus}
                            className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-surface-subtle hover:text-electric-500"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}

            <div className="mt-3 border-t border-slate-100 pt-3">
              <Link
                href={resolvedCta.href}
                target={resolvedCta.openInNewTab ? "_blank" : undefined}
                rel={
                  resolvedCta.openInNewTab ? "noopener noreferrer" : undefined
                }
                onClick={closeAllMenus}
                className="flex w-full items-center justify-center rounded-xl bg-electric-500 px-4 py-3 font-heading text-sm font-semibold text-white shadow-sm transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
              >
                {resolvedCta.label}
              </Link>
            </div>
          </Container>
        </nav>
      ) : null}
    </header>
  );
}
