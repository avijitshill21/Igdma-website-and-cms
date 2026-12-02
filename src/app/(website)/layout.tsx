import type { ReactNode } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";

/**
 * Shared layout for all public website routes under `(website)`.
 * Isolates public Header and Footer from upcoming `/admin` routes.
 */
export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}
