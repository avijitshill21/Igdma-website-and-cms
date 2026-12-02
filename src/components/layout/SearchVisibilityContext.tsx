"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface SearchVisibilityContextValue {
  showHeaderSearch: boolean;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  registerHeroSearch: (element: HTMLElement | null) => void;
}

const SearchVisibilityContext =
  createContext<SearchVisibilityContextValue | null>(null);

/**
 * Tracks whether the hero search section is visible in the viewport so the
 * sticky header can smoothly reveal its search box (desktop) and search icon
 * (mobile) once the user scrolls past the hero search.
 */
export function SearchVisibilityProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [heroElement, setHeroElement] = useState<HTMLElement | null>(null);
  const [showHeaderSearch, setShowHeaderSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const observerRef = useRef<IntersectionObserver | null>(null);

  const registerHeroSearch = useCallback((element: HTMLElement | null) => {
    setHeroElement(element);
  }, []);

  useEffect(() => {
    observerRef.current?.disconnect();

    if (!heroElement) {
      // On routes without a hero search section, keep header search accessible.
      const frame = window.requestAnimationFrame(() => {
        setShowHeaderSearch(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setShowHeaderSearch(!entry.isIntersecting);
      },
      {
        // Trigger once the hero search scrolls behind the ~76px sticky header.
        rootMargin: "-76px 0px 0px 0px",
        threshold: 0.05,
      }
    );

    observer.observe(heroElement);
    observerRef.current = observer;

    return () => {
      observer.disconnect();
    };
  }, [heroElement]);

  return (
    <SearchVisibilityContext.Provider
      value={{
        showHeaderSearch,
        searchQuery,
        setSearchQuery,
        registerHeroSearch,
      }}
    >
      {children}
    </SearchVisibilityContext.Provider>
  );
}

export function useSearchVisibility(): SearchVisibilityContextValue {
  const context = useContext(SearchVisibilityContext);
  if (!context) {
    throw new Error(
      "useSearchVisibility must be used within SearchVisibilityProvider"
    );
  }
  return context;
}

/**
 * Wrap the hero search container with this component so the sticky header
 * automatically detects when the user scrolls past it.
 */
export function HeroSearchAnchor({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const { registerHeroSearch } = useSearchVisibility();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    registerHeroSearch(containerRef.current);
    return () => registerHeroSearch(null);
  }, [registerHeroSearch]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

