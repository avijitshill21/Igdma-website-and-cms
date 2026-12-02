import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResponsivePreviewFrame } from "@/components/admin/pages/ResponsivePreviewFrame";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { Container } from "@/components/layout/Container";
import { getAdminAccessContext, hasPermission } from "@/server/auth/guards";
import { getAdminPageById } from "@/server/services/pages-service";

export const metadata: Metadata = {
  title: "Admin Page Preview | IGDMA CMS",
  robots: { index: false, follow: false },
};

type AdminPagePreviewProps = {
  params: Promise<{ id: string }>;
};

/**
 * Secure staff-only preview for DRAFT, SCHEDULED, ARCHIVED, or TRASHED pages
 * with Desktop, Tablet, and Mobile viewport controls.
 */
export default async function AdminPagePreviewRoute({
  params,
}: AdminPagePreviewProps) {
  const { user } = await getAdminAccessContext();
  if (!hasPermission(user, "pages:read")) {
    notFound();
  }

  const { id } = await params;
  const page = await getAdminPageById(id, { includeTrashed: true });

  if (!page) {
    notFound();
  }

  const paragraphs = page.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[#F5F8FC] pb-16">
      <div className="sticky top-0 z-50 border-b border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <Container className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong>Secure Admin Preview:</strong> <code>/{page.slug}</code>{" "}
            &bull; Status: <span className="font-bold">{page.status}</span>
          </div>
          <Link
            href={`/admin/pages/${page.id}`}
            className="rounded-lg bg-navy-900 px-3 py-1.5 font-heading font-semibold text-white hover:bg-electric-500"
          >
            &larr; Back to Editor
          </Link>
        </Container>
      </div>

      <Container size="wide" className="mt-6">
        <ResponsivePreviewFrame>
          <BlockRenderer blocks={page.blocks} />

          {paragraphs.length > 0 ? (
            <section className="bg-white py-12">
              <Container size="narrow">
                <div className="space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </Container>
            </section>
          ) : null}
        </ResponsivePreviewFrame>
      </Container>
    </div>
  );
}
