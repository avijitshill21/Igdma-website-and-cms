import { Suspense, type ReactNode } from "react";
import {
  getFooterSettings,
  getNavigationSettings,
  resolveActiveHeaderMenu,
} from "@/server/services/navigation-service";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { SearchVisibilityProvider } from "./SearchVisibilityContext";

async function DynamicHeaderLoader() {
  const { settings } = await getNavigationSettings();
  const activeHeader = resolveActiveHeaderMenu(settings);
  return <Header menuItems={activeHeader.items} cta={settings.headerCta} />;
}

async function DynamicFooterLoader() {
  const { settings } = await getFooterSettings();
  return <Footer footerSettings={settings} />;
}

/**
 * Shared public website layout wrapping pages with skip-to-content navigation,
 * CMS-hydrated sticky responsive header, main landmark, and deep-navy footer.
 */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <SearchVisibilityProvider>
      <div id="top" className="flex min-h-screen flex-col bg-white text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-electric-500"
        >
          Skip to main content
        </a>
        <Suspense fallback={<Header />}>
          <DynamicHeaderLoader />
        </Suspense>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Suspense fallback={<Footer />}>
          <DynamicFooterLoader />
        </Suspense>
      </div>
    </SearchVisibilityProvider>
  );
}
