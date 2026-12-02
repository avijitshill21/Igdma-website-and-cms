"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ExternalLink,
  ImagePlus,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media/MediaPickerModal";
import { createDefaultPricingTable } from "@/server/validators/services";
import type {
  AdminServiceRecord,
  ServiceCardTheme,
  ServicePricingPackage,
  ServicePricingTable,
} from "@/types/content";

interface ServiceEditorClientProps {
  service: AdminServiceRecord;
  allServices: AdminServiceRecord[];
  dbConnected: boolean;
}

const CARD_THEMES: ServiceCardTheme[] = [
  "navy",
  "lavender",
  "sky",
  "neutral",
  "amber",
  "violet",
  "sage",
  "ice",
];

const CATEGORY_ICONS = [
  "Search",
  "Share2",
  "Target",
  "Globe",
  "FileText",
  "Palette",
  "Compass",
  "Mail",
  "Briefcase",
];

function linesToArray(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ServiceEditorClient({
  service,
  allServices,
  dbConnected,
}: ServiceEditorClientProps) {
  const [title, setTitle] = useState(service.title);
  const [shortTitle, setShortTitle] = useState(service.shortTitle);
  const [slug, setSlug] = useState(service.slug);
  const [number, setNumber] = useState(service.number);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    service.status
  );
  const [cardTheme, setCardTheme] = useState<ServiceCardTheme>(
    service.cardTheme
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(service.isFeatured));

  // Category meta
  const [catName, setCatName] = useState(
    service.categoryMeta?.name || service.category
  );
  const [catDescription, setCatDescription] = useState(
    service.categoryMeta?.description || ""
  );
  const [catIcon, setCatIcon] = useState(
    service.categoryMeta?.icon || "Briefcase"
  );
  const [catImageUrl, setCatImageUrl] = useState(
    service.categoryMeta?.imageUrl || ""
  );

  // Media & copy
  const [imageUrl, setImageUrl] = useState(service.imageUrl || "");
  const [imageAlt, setImageAlt] = useState(service.imageAlt || "");
  const [summary, setSummary] = useState(service.summary);
  const [overview, setOverview] = useState(service.overview);
  const [detailedContent, setDetailedContent] = useState(
    service.detailedContent || ""
  );

  // Lists
  const [benefitsText, setBenefitsText] = useState(service.benefits.join("\n"));
  const [includedText, setIncludedText] = useState(service.included.join("\n"));
  const [deliverablesText, setDeliverablesText] = useState(
    service.deliverables.join("\n")
  );
  const [idealForText, setIdealForText] = useState(service.idealFor.join("\n"));

  // Process & FAQs
  const [processSteps, setProcessSteps] = useState(service.process);
  const [faqs, setFaqs] = useState(service.faqs);
  const [relatedSlugs, setRelatedSlugs] = useState<string[]>(
    service.relatedSlugs ?? []
  );

  // Fiverr-style checkbox Pricing Table
  const [pricingTable, setPricingTable] = useState<ServicePricingTable>(
    service.pricingTable ?? createDefaultPricingTable()
  );

  // SEO
  const [metaTitle, setMetaTitle] = useState(service.seo.metaTitle);
  const [metaDescription, setMetaDescription] = useState(
    service.seo.metaDescription
  );
  const [ogImageUrl, setOgImageUrl] = useState(service.seo.ogImageUrl);
  const [canonicalUrl, setCanonicalUrl] = useState(service.seo.canonicalUrl);
  const [noIndex, setNoIndex] = useState(service.seo.noIndex);

  // Media Picker target
  const [pickerTarget, setPickerTarget] = useState<
    "serviceImage" | "categoryImage" | "ogImage" | null
  >(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  function updatePackage(
    pkgId: string,
    patch: Partial<ServicePricingPackage>
  ) {
    setPricingTable((prev) => ({
      ...prev,
      packages: prev.packages.map((p) =>
        p.id === pkgId ? { ...p, ...patch } : p
      ),
    }));
  }

  function toggleFeatureInPackage(featureId: string, packageId: string) {
    setPricingTable((prev) => ({
      ...prev,
      features: prev.features.map((feat) => {
        if (feat.id !== featureId) return feat;
        const exists = feat.includedInPackageIds.includes(packageId);
        return {
          ...feat,
          includedInPackageIds: exists
            ? feat.includedInPackageIds.filter((id) => id !== packageId)
            : [...feat.includedInPackageIds, packageId],
        };
      }),
    }));
  }

  function addPricingFeature() {
    setPricingTable((prev) => ({
      ...prev,
      features: [
        ...prev.features,
        {
          id: `feat-${Date.now()}`,
          label: "New included deliverable",
          includedInPackageIds: prev.packages.slice(-1).map((p) => p.id),
        },
      ],
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (!dbConnected) {
      setError(
        "Database is not configured. Add DATABASE_URL to persist service changes."
      );
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          shortTitle,
          slug,
          number,
          status,
          cardTheme,
          isFeatured,
          category: catName,
          filterCategory: catName,
          categoryMeta: {
            name: catName,
            description: catDescription,
            icon: catIcon,
            imageUrl: catImageUrl,
          },
          imageUrl,
          imageAlt,
          summary,
          overview,
          detailedContent,
          benefits: linesToArray(benefitsText),
          included: linesToArray(includedText),
          deliverables: linesToArray(deliverablesText),
          idealFor: linesToArray(idealForText),
          process: processSteps,
          faqs,
          relatedSlugs,
          pricingTable,
          seo: {
            metaTitle,
            metaDescription,
            ogImageUrl,
            canonicalUrl,
            noIndex,
          },
        }),
      });

      const data = (await response.json()) as {
        service?: AdminServiceRecord;
        error?: string;
      };
      if (!response.ok || !data.service) {
        setError(data.error ?? "Failed to save service.");
        return;
      }

      setSavedNotice("Service saved and public cache revalidated.");
    } catch {
      setError("Network error saving service.");
    } finally {
      setSaving(false);
    }
  }

  const otherServices = allServices.filter((s) => s.slug !== service.slug);

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/services"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Services
          </Link>
          <div>
            <h1 className="font-heading text-xl font-bold text-navy-900">
              Edit Service: {title}
            </h1>
            <p className="text-xs text-slate-500">/services/{slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/services/${slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            View Public Page
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Service"}
          </button>
        </div>
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: connect <code className="font-mono">DATABASE_URL</code> to save edits to MySQL.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {savedNotice ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {savedNotice}
        </div>
      ) : null}

      {/* Core Settings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-base font-bold text-navy-900">
          Core Details &amp; Publication
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Service Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Short Title
            </label>
            <input
              type="text"
              required
              value={shortTitle}
              onChange={(e) => setShortTitle(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Slug
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Display Number
            </label>
            <input
              type="text"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "DRAFT" | "PUBLISHED" | "ARCHIVED")
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            >
              <option value="PUBLISHED">PUBLISHED</option>
              <option value="DRAFT">DRAFT</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Card Theme
            </label>
            <select
              value={cardTheme}
              onChange={(e) =>
                setCardTheme(e.target.value as ServiceCardTheme)
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            >
              {CARD_THEMES.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy-900">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-electric-600"
              />
              Featured Service
            </label>
          </div>
        </div>
      </section>

      {/* Category Meta */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-base font-bold text-navy-900">
          Service Category Configuration
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Category Name
            </label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Category Icon
            </label>
            <select
              value={catIcon}
              onChange={(e) => setCatIcon(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            >
              {CATEGORY_ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Category Image URL
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={catImageUrl}
                onChange={(e) => setCatImageUrl(e.target.value)}
                placeholder="/images/... or https://..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("categoryImage")}
                className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <ImagePlus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Category Description
          </label>
          <textarea
            rows={2}
            value={catDescription}
            onChange={(e) => setCatDescription(e.target.value)}
            placeholder="Optional description for this service category."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
          />
        </div>
      </section>

      {/* Media & Content */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-base font-bold text-navy-900">
          Service Image &amp; Descriptions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Service Image URL
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Select from Media Library or paste URL"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
              />
              <button
                type="button"
                onClick={() => setPickerTarget("serviceImage")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <ImagePlus className="h-4 w-4" />
                Pick
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Image Alt Text
            </label>
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="Descriptive alt text"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Short Description (Card Summary)
          </label>
          <textarea
            rows={2}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Service Overview
          </label>
          <textarea
            rows={3}
            required
            value={overview}
            onChange={(e) => setOverview(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Detailed Content (Paragraphs separated by blank lines)
          </label>
          <textarea
            rows={5}
            value={detailedContent}
            onChange={(e) => setDetailedContent(e.target.value)}
            placeholder="Extended service methodology, strategic scope, and technical approach..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
          />
        </div>
      </section>

      {/* Benefits, Included, Deliverables, Ideal For */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-base font-bold text-navy-900">
          Benefits, Inclusions &amp; Deliverables (One item per line)
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Key Benefits
            </label>
            <textarea
              rows={4}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              What Is Included
            </label>
            <textarea
              rows={4}
              value={includedText}
              onChange={(e) => setIncludedText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Expected Deliverables
            </label>
            <textarea
              rows={4}
              value={deliverablesText}
              onChange={(e) => setDeliverablesText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ideal For
            </label>
            <textarea
              rows={4}
              value={idealForText}
              onChange={(e) => setIdealForText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-navy-900"
            />
          </div>
        </div>
      </section>

      {/* Fiverr / Marketplace Pricing Table Builder */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-base font-bold text-navy-900">
              Marketplace Pricing Table (Fiverr-Style Package Builder)
            </h2>
            <p className="text-xs text-slate-500">
              Toggle packages on to render a structured comparison table with checkboxes per tier on the public service page.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-navy-900">
            <input
              type="checkbox"
              checked={pricingTable.enabled}
              onChange={(e) =>
                setPricingTable((prev) => ({
                  ...prev,
                  enabled: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-electric-600"
            />
            Enable Pricing Table
          </label>
        </div>

        {pricingTable.enabled ? (
          <div className="space-y-5 border-t border-slate-100 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Table Heading
                </label>
                <input
                  type="text"
                  value={pricingTable.heading}
                  onChange={(e) =>
                    setPricingTable((prev) => ({
                      ...prev,
                      heading: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Subheading
                </label>
                <input
                  type="text"
                  value={pricingTable.subheading}
                  onChange={(e) =>
                    setPricingTable((prev) => ({
                      ...prev,
                      subheading: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Package Tiers */}
            <div className="grid gap-4 lg:grid-cols-3">
              {pricingTable.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={pkg.name}
                      onChange={(e) =>
                        updatePackage(pkg.id, { name: e.target.value })
                      }
                      className="w-32 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-bold text-navy-900"
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(pkg.highlighted)}
                        onChange={(e) =>
                          updatePackage(pkg.id, {
                            highlighted: e.target.checked,
                          })
                        }
                      />
                      Highlight
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={pkg.priceLabel}
                      onChange={(e) =>
                        updatePackage(pkg.id, { priceLabel: e.target.value })
                      }
                      placeholder="Price (e.g. $499)"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={pkg.deliveryTime}
                      onChange={(e) =>
                        updatePackage(pkg.id, { deliveryTime: e.target.value })
                      }
                      placeholder="Delivery (e.g. 7 days)"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={pkg.revisions}
                    onChange={(e) =>
                      updatePackage(pkg.id, { revisions: e.target.value })
                    }
                    placeholder="Revisions (e.g. 2 revisions)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={pkg.description}
                    onChange={(e) =>
                      updatePackage(pkg.id, { description: e.target.value })
                    }
                    placeholder="Package summary"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={pkg.ctaLabel}
                    onChange={(e) =>
                      updatePackage(pkg.id, { ctaLabel: e.target.value })
                    }
                    placeholder="CTA Label"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>

            {/* Feature Checkboxes Matrix */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Feature Comparison Matrix (Checkboxes per Tier)
                </h3>
                <button
                  type="button"
                  onClick={addPricingFeature}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Feature Row
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      <th className="px-3 py-2">Feature / Deliverable</th>
                      {pricingTable.packages.map((pkg) => (
                        <th key={pkg.id} className="px-3 py-2 text-center">
                          {pkg.name}
                        </th>
                      ))}
                      <th className="px-3 py-2 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pricingTable.features.map((feat) => (
                      <tr key={feat.id}>
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={feat.label}
                            onChange={(e) =>
                              setPricingTable((prev) => ({
                                ...prev,
                                features: prev.features.map((f) =>
                                  f.id === feat.id
                                    ? { ...f, label: e.target.value }
                                    : f
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs"
                          />
                        </td>
                        {pricingTable.packages.map((pkg) => (
                          <td key={pkg.id} className="px-3 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={feat.includedInPackageIds.includes(
                                pkg.id
                              )}
                              onChange={() =>
                                toggleFeatureInPackage(feat.id, pkg.id)
                              }
                              aria-label={`${feat.label} included in ${pkg.name}`}
                              className="h-4 w-4 rounded border-slate-300 text-electric-600"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setPricingTable((prev) => ({
                                ...prev,
                                features: prev.features.filter(
                                  (f) => f.id !== feat.id
                                ),
                              }))
                            }
                            className="rounded p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Process Steps & FAQs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-navy-900">
              Process Steps
            </h2>
            <button
              type="button"
              onClick={() =>
                setProcessSteps((prev) => [
                  ...prev,
                  {
                    step: String(prev.length + 1).padStart(2, "0"),
                    title: "New Step",
                    detail: "Describe this phase.",
                  },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Step
            </button>
          </div>
          <div className="space-y-3">
            {processSteps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={step.step}
                    onChange={(e) =>
                      setProcessSteps((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, step: e.target.value } : item
                        )
                      )
                    }
                    className="w-14 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) =>
                      setProcessSteps((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProcessSteps((prev) =>
                        prev.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={step.detail}
                  onChange={(e) =>
                    setProcessSteps((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, detail: e.target.value } : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-navy-900">
              FAQs
            </h2>
            <button
              type="button"
              onClick={() =>
                setFaqs((prev) => [
                  ...prev,
                  { question: "New question?", answer: "Clear answer." },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Add FAQ
            </button>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) =>
                      setFaqs((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, question: e.target.value }
                            : item
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFaqs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    setFaqs((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, answer: e.target.value } : item
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related Services & SEO */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <h2 className="font-heading text-base font-bold text-navy-900">
            Related Services
          </h2>
          <p className="text-xs text-slate-500">
            Choose which related services appear at the bottom of this service detail page.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {otherServices.map((rel) => {
              const checked = relatedSlugs.includes(rel.slug);
              return (
                <label
                  key={rel.slug}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-navy-900"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setRelatedSlugs((prev) =>
                        checked
                          ? prev.filter((s) => s !== rel.slug)
                          : [...prev, rel.slug]
                      )
                    }
                  />
                  <span className="truncate">{rel.title}</span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <h2 className="font-heading text-base font-bold text-navy-900">
            SEO Metadata
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Meta Title
            </label>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Meta Description
            </label>
            <textarea
              rows={2}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                OG Image URL
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={ogImageUrl}
                  onChange={(e) => setOgImageUrl(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget("ogImage")}
                  className="rounded-xl border border-slate-200 px-2.5 text-xs font-semibold"
                >
                  Pick
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Canonical URL
              </label>
              <input
                type="text"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 pt-1 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={noIndex}
              onChange={(e) => setNoIndex(e.target.checked)}
            />
            Hide from search engines (noindex)
          </label>
        </section>
      </div>

      <MediaPickerModal
        isOpen={pickerTarget !== null}
        acceptTypes={["image"]}
        onClose={() => setPickerTarget(null)}
        onSelect={(url, alt) => {
          if (pickerTarget === "serviceImage") {
            setImageUrl(url);
            if (!imageAlt && alt) setImageAlt(alt);
          } else if (pickerTarget === "categoryImage") {
            setCatImageUrl(url);
          } else if (pickerTarget === "ogImage") {
            setOgImageUrl(url);
          }
          setPickerTarget(null);
        }}
      />
    </form>
  );
}
