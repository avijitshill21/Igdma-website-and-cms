"use client";

import { useState } from "react";
import { Eye, EyeOff, Plus, Save, Trash2 } from "lucide-react";
import type {
  FooterColumn,
  FooterColumnLink,
  FooterSettingsPayload,
} from "@/types/navigation";

interface FooterManagerClientProps {
  initialSettings: FooterSettingsPayload;
  dbConnected: boolean;
}

export function FooterManagerClient({
  initialSettings,
  dbConnected,
}: FooterManagerClientProps) {
  const [settings, setSettings] =
    useState<FooterSettingsPayload>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function addColumn() {
    const col: FooterColumn = {
      id: `col-${Date.now()}`,
      heading: "New Column",
      description: "",
      links: [],
    };
    setSettings((prev) => ({ ...prev, columns: [...prev.columns, col] }));
  }

  function updateColumn(colId: string, patch: Partial<FooterColumn>) {
    setSettings((prev) => ({
      ...prev,
      columns: prev.columns.map((c) =>
        c.id === colId ? { ...c, ...patch } : c
      ),
    }));
  }

  function addLinkToColumn(colId: string) {
    const link: FooterColumnLink = {
      id: `link-${Date.now()}`,
      label: "New Link",
      href: "/contact",
      openInNewTab: false,
      isVisible: true,
    };
    setSettings((prev) => ({
      ...prev,
      columns: prev.columns.map((c) =>
        c.id === colId ? { ...c, links: [...c.links, link] } : c
      ),
    }));
  }

  function updateColumnLink(
    colId: string,
    linkId: string,
    patch: Partial<FooterColumnLink>
  ) {
    setSettings((prev) => ({
      ...prev,
      columns: prev.columns.map((c) =>
        c.id === colId
          ? {
              ...c,
              links: c.links.map((l) =>
                l.id === linkId ? { ...l, ...patch } : l
              ),
            }
          : c
      ),
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!dbConnected) {
      setError(
        "Database is not configured. Add DATABASE_URL to publish footer changes."
      );
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/footer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await response.json()) as {
        settings?: FooterSettingsPayload;
        error?: string;
      };
      if (!response.ok || !data.settings) {
        setError(data.error ?? "Failed to save footer settings.");
        return;
      }
      setSettings(data.settings);
      setNotice("Footer configuration saved and published.");
    } catch {
      setError("Network error saving footer settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Footer Manager
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure footer columns, headings, links, social profiles, contact placeholders, CTA, and copyright notice.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save & Publish Footer"}
        </button>
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: connect <code className="font-mono">DATABASE_URL</code> to save footer changes to MySQL.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      ) : null}

      {/* Brand & Copyright */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-heading text-base font-bold text-navy-900">
          Brand Overview &amp; Copyright
        </h2>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Footer Brand Description
          </label>
          <textarea
            rows={2}
            required
            value={settings.brandDescription}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                brandDescription: e.target.value,
              }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            Copyright Text
          </label>
          <input
            type="text"
            required
            value={settings.copyrightText}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                copyrightText: e.target.value,
              }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </section>

      {/* Footer Columns */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-navy-900">
            Footer Link Columns
          </h2>
          <button
            type="button"
            onClick={addColumn}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Column
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {settings.columns.map((col) => (
            <div
              key={col.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={col.heading}
                  onChange={(e) =>
                    updateColumn(col.id, { heading: e.target.value })
                  }
                  placeholder="Column heading"
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-navy-900"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      columns: prev.columns.filter((c) => c.id !== col.id),
                    }))
                  }
                  className="rounded p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={col.description}
                onChange={(e) =>
                  updateColumn(col.id, { description: e.target.value })
                }
                placeholder="Optional column description"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
              />

              <div className="space-y-2">
                {col.links.map((link) => (
                  <div
                    key={link.id}
                    className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white p-2 border border-slate-200"
                  >
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) =>
                        updateColumnLink(col.id, link.id, {
                          label: e.target.value,
                        })
                      }
                      className="w-32 rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium"
                    />
                    <input
                      type="text"
                      value={link.href}
                      onChange={(e) =>
                        updateColumnLink(col.id, link.id, {
                          href: e.target.value,
                        })
                      }
                      className="min-w-[110px] flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                      <input
                        type="checkbox"
                        checked={link.openInNewTab}
                        onChange={(e) =>
                          updateColumnLink(col.id, link.id, {
                            openInNewTab: e.target.checked,
                          })
                        }
                      />
                      _blank
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateColumnLink(col.id, link.id, {
                          isVisible: !link.isVisible,
                        })
                      }
                      className="p-1 text-slate-500"
                    >
                      {link.isVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateColumn(col.id, {
                          links: col.links.filter((l) => l.id !== link.id),
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addLinkToColumn(col.id)}
                  className="text-xs font-semibold text-electric-600 hover:underline"
                >
                  + Add Link
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Social Links & Footer CTA */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <h2 className="font-heading text-base font-bold text-navy-900">
            Social Media Links
          </h2>
          <p className="text-xs text-slate-500">
            Leave URL empty until official IGDMA social profiles are provided.
          </p>
          <div className="space-y-2.5">
            {settings.socialLinks.map((soc) => (
              <div
                key={soc.id}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-2.5"
              >
                <span className="w-24 text-xs font-bold text-navy-900">
                  {soc.platform}
                </span>
                <input
                  type="url"
                  value={soc.href}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) =>
                        s.id === soc.id ? { ...s, href: e.target.value } : s
                      ),
                    }))
                  }
                  placeholder="https://..."
                  className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) =>
                        s.id === soc.id
                          ? { ...s, isVisible: !s.isVisible }
                          : s
                      ),
                    }))
                  }
                  className="rounded p-1 text-slate-500 hover:bg-slate-100"
                >
                  {soc.isVisible ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-navy-900">
              Footer CTA &amp; Contact Details
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={settings.cta.enabled}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    cta: { ...prev.cta, enabled: e.target.checked },
                  }))
                }
              />
              Show CTA
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={settings.cta.label}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  cta: { ...prev.cta, label: e.target.value },
                }))
              }
              placeholder="CTA Button Label"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={settings.cta.href}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  cta: { ...prev.cta, href: e.target.value },
                }))
              }
              placeholder="/contact"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              Contact Items (editable, no fabricated details)
            </p>
            {settings.contactItems.map((item) => (
              <div key={item.id} className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      contactItems: prev.contactItems.map((c) =>
                        c.id === item.id ? { ...c, label: e.target.value } : c
                      ),
                    }))
                  }
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                />
                <input
                  type="text"
                  value={item.value}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      contactItems: prev.contactItems.map((c) =>
                        c.id === item.id ? { ...c, value: e.target.value } : c
                      ),
                    }))
                  }
                  className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </form>
  );
}
