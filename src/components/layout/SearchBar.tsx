"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { useSearchVisibility } from "./SearchVisibilityContext";

interface SearchBarProps {
  variant?: "hero" | "header" | "mobile";
  placeholder?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
  onEscape?: () => void;
}

interface SearchEntry {
  id: string;
  label: string;
  category: string;
  description: string;
  href: string;
}

const SEARCH_ENTRIES: SearchEntry[] = [
  ...siteConfig.navigation.services.map((service) => ({
    id: service.id,
    label: service.label,
    category: service.category,
    description: service.description ?? "",
    href: service.href,
  })),
  {
    id: "services-overview",
    label: "All Digital Marketing Services",
    category: "Services",
    description: "Explore IGDMA's eight integrated growth capabilities.",
    href: "/services",
  },
  {
    id: "posts",
    label: "Blog & Insights",
    category: "Articles",
    description: "Growth perspectives and CMS-ready editorial updates.",
    href: "/blog",
  },
  {
    id: "portfolio",
    label: "Featured Portfolio",
    category: "Showcase",
    description: "Structured case study showcase slots ready for CMS.",
    href: "/portfolio",
  },
  {
    id: "about",
    label: "About IGDMA",
    category: "Company",
    description: "International Growth and Digital Marketing Agency overview.",
    href: "/about",
  },
  {
    id: "contact",
    label: "Contact & Consultation",
    category: "Get Started",
    description: "Start a conversation with the IGDMA team.",
    href: "/contact",
  },
];

/**
 * Reusable accessible search bar shared between the hero section,
 * sticky desktop header, and mobile header search drawer.
 */
export function SearchBar({
  variant = "hero",
  placeholder,
  autoFocus = false,
  onNavigate,
  onEscape,
}: SearchBarProps) {
  const router = useRouter();
  const { searchQuery, setSearchQuery } = useSearchVisibility();
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return SEARCH_ENTRIES.slice(0, 5);
    }
    return SEARCH_ENTRIES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  function navigateTo(href: string) {
    setIsOpen(false);
    setActiveIndex(-1);
    router.push(href);
    onNavigate?.();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chosen =
      activeIndex >= 0
        ? filteredResults[activeIndex]
        : filteredResults[0];
    navigateTo(chosen ? chosen.href : "/#services");
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      onEscape?.();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        filteredResults.length === 0
          ? -1
          : (prev + 1) % filteredResults.length
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        filteredResults.length === 0
          ? -1
          : (prev - 1 + filteredResults.length) % filteredResults.length
      );
    }
  }

  const isHero = variant === "hero";
  const isHeader = variant === "header";

  const resolvedPlaceholder =
    placeholder ??
    (isHero
      ? siteConfig.search.heroPlaceholder
      : siteConfig.search.headerPlaceholder);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        role="search"
        onSubmit={handleSubmit}
        className={`flex items-center transition-all duration-200 ${
          isHero
            ? "rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-navy-900/5 focus-within:border-electric-500 focus-within:ring-4 focus-within:ring-electric-500/15"
            : isHeader
              ? "rounded-xl border border-slate-200 bg-surface-subtle px-2.5 py-1.5 focus-within:border-electric-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-electric-500/20"
              : "rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm focus-within:border-electric-500 focus-within:ring-2 focus-within:ring-electric-500/20"
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex shrink-0 items-center justify-center text-slate-400 ${
            isHero ? "pl-3 pr-2" : "pr-2"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isHero ? "h-5 w-5 text-electric-500" : "h-4 w-4"}
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </span>

        <input
          ref={inputRef}
          type="search"
          role="combobox"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedPlaceholder}
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          className={`w-full min-w-0 bg-transparent text-navy-900 placeholder:text-slate-400 focus:outline-none ${
            isHero ? "py-2.5 text-sm sm:text-base" : "text-sm"
          }`}
        />

        {searchQuery ? (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="mr-1 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-electric-500"
          >
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        ) : null}

        {isHero ? (
          <button
            type="submit"
            className="ml-1 shrink-0 rounded-xl bg-electric-500 px-4 py-2.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500 sm:px-6"
          >
            Search
          </button>
        ) : null}
      </form>

      {isOpen ? (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-navy-900/10"
        >
          {filteredResults.length > 0 ? (
            <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto py-1">
              {filteredResults.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onClick={() => navigateTo(item.href)}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                        isActive
                          ? "bg-electric-500/10 text-navy-900"
                          : "hover:bg-surface-subtle"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block font-heading text-sm font-semibold text-navy-900">
                          {item.label}
                        </span>
                        <span className="block truncate text-xs text-slate-600">
                          {item.description}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-navy-900/5 px-2.5 py-0.5 text-[11px] font-medium text-navy-800">
                        {item.category}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-slate-600">
              {siteConfig.search.emptyStateText}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
