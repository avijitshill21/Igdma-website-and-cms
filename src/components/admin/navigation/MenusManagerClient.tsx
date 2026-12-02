"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type {
  ManagedMenu,
  NavigationSettingsPayload,
  NavMenuItem,
} from "@/types/navigation";

interface MenusManagerClientProps {
  initialSettings: NavigationSettingsPayload;
  internalPages: Array<{ label: string; href: string }>;
  dbConnected: boolean;
}

function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function MenusManagerClient({
  initialSettings,
  internalPages,
  dbConnected,
}: MenusManagerClientProps) {
  const [settings, setSettings] =
    useState<NavigationSettingsPayload>(initialSettings);
  const [selectedMenuId, setSelectedMenuId] = useState(
    initialSettings.activeHeaderMenuId
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // New menu form
  const [newMenuName, setNewMenuName] = useState("");
  const [newMenuLocation, setNewMenuLocation] = useState<"header" | "footer">(
    "header"
  );

  // Add item form
  const [itemLabel, setItemLabel] = useState("");
  const [itemLinkType, setItemLinkType] = useState<"internal" | "external">(
    "internal"
  );
  const [itemHref, setItemHref] = useState("/");
  const [itemOpenInNewTab, setItemOpenInNewTab] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const activeMenu =
    settings.menus.find((m) => m.id === selectedMenuId) ?? settings.menus[0];

  function updateSelectedMenu(updater: (menu: ManagedMenu) => ManagedMenu) {
    setSettings((prev) => ({
      ...prev,
      menus: prev.menus.map((m) =>
        m.id === activeMenu.id ? updater(m) : m
      ),
    }));
  }

  function handleCreateMenu(e: React.FormEvent) {
    e.preventDefault();
    if (!newMenuName.trim()) return;
    const id = `menu-${Date.now()}`;
    const created: ManagedMenu = {
      id,
      name: newMenuName.trim(),
      location: newMenuLocation,
      isActive: false,
      items: [],
      updatedAt: new Date().toISOString(),
    };
    setSettings((prev) => ({ ...prev, menus: [...prev.menus, created] }));
    setSelectedMenuId(id);
    setNewMenuName("");
  }

  function handleDeleteMenu(menuId: string) {
    if (settings.menus.length <= 1) {
      setError("At least one menu must remain.");
      return;
    }
    const remaining = settings.menus.filter((m) => m.id !== menuId);
    setSettings((prev) => ({
      ...prev,
      menus: remaining,
      activeHeaderMenuId:
        prev.activeHeaderMenuId === menuId
          ? remaining[0].id
          : prev.activeHeaderMenuId,
      activeFooterMenuId:
        prev.activeFooterMenuId === menuId
          ? remaining[0].id
          : prev.activeFooterMenuId,
    }));
    setSelectedMenuId(remaining[0].id);
  }

  function handleAddTopItem(e: React.FormEvent) {
    e.preventDefault();
    if (!itemLabel.trim() || !itemHref.trim()) return;
    const newItem: NavMenuItem = {
      id: `item-${Date.now()}`,
      label: itemLabel.trim(),
      href: itemHref.trim(),
      linkType: itemLinkType,
      openInNewTab: itemOpenInNewTab,
      isVisible: true,
      children: [],
    };
    updateSelectedMenu((menu) => ({
      ...menu,
      items: [...menu.items, newItem],
    }));
    setItemLabel("");
    setItemHref(itemLinkType === "internal" ? "/" : "https://");
    setItemOpenInNewTab(false);
  }

  function updateTopItem(itemId: string, patch: Partial<NavMenuItem>) {
    updateSelectedMenu((menu) => ({
      ...menu,
      items: menu.items.map((item) =>
        item.id === itemId ? { ...item, ...patch } : item
      ),
    }));
  }

  function addChildItem(parentId: string) {
    const child: NavMenuItem = {
      id: `sub-${Date.now()}`,
      label: "New Sub-item",
      href: "/services",
      linkType: "internal",
      openInNewTab: false,
      isVisible: true,
      description: "",
      children: [],
    };
    updateSelectedMenu((menu) => ({
      ...menu,
      items: menu.items.map((item) =>
        item.id === parentId
          ? { ...item, children: [...item.children, child] }
          : item
      ),
    }));
  }

  function updateChildItem(
    parentId: string,
    childId: string,
    patch: Partial<NavMenuItem>
  ) {
    updateSelectedMenu((menu) => ({
      ...menu,
      items: menu.items.map((item) =>
        item.id === parentId
          ? {
              ...item,
              children: item.children.map((c) =>
                c.id === childId ? { ...c, ...patch } : c
              ),
            }
          : item
      ),
    }));
  }

  function removeChildItem(parentId: string, childId: string) {
    updateSelectedMenu((menu) => ({
      ...menu,
      items: menu.items.map((item) =>
        item.id === parentId
          ? {
              ...item,
              children: item.children.filter((c) => c.id !== childId),
            }
          : item
      ),
    }));
  }

  async function handleSavePublish() {
    setError(null);
    setNotice(null);

    if (!dbConnected) {
      setError(
        "Database is not configured. Add DATABASE_URL to publish menu changes."
      );
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/admin/menus", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await response.json()) as {
        settings?: NavigationSettingsPayload;
        error?: string;
      };
      if (!response.ok || !data.settings) {
        setError(data.error ?? "Failed to save menus.");
        return;
      }
      setSettings(data.settings);
      setNotice("Navigation menus saved and published to the live website.");
    } catch {
      setError("Network error saving navigation menus.");
    } finally {
      setSaving(false);
    }
  }

  const isHeaderActive = settings.activeHeaderMenuId === activeMenu.id;
  const isFooterActive = settings.activeFooterMenuId === activeMenu.id;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-navy-900">
            Navigation &amp; Header Menus
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create multiple menus, organize dropdowns with drag-and-drop, assign Header/Footer slots, and publish.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" />
            {showPreview ? "Hide Preview" : "Preview Menu"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSavePublish}
            className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Publishing..." : "Save & Publish"}
          </button>
        </div>
      </div>

      {!dbConnected ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          Preview mode: connect <code className="font-mono">DATABASE_URL</code> to save and publish navigation changes to MySQL.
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

      {/* Live Preview Panel */}
      {showPreview ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Menu Preview: {activeMenu.name} ({activeMenu.location})
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-surface-subtle px-5 py-3">
            <span className="font-heading text-sm font-bold text-navy-900">
              IGDMA
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {activeMenu.items
                .filter((i) => i.isVisible)
                .map((item) => (
                  <div key={item.id} className="group relative">
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-navy-900">
                      {item.label}
                      {item.children.some((c) => c.isVisible) ? (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                      ) : null}
                    </span>
                    {item.children.some((c) => c.isVisible) ? (
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                        {item.children
                          .filter((c) => c.isVisible)
                          .map((c) => (
                            <span
                              key={c.id}
                              className="rounded bg-white px-2 py-0.5 border border-slate-200"
                            >
                              {c.label}
                            </span>
                          ))}
                      </div>
                    ) : null}
                  </div>
                ))}
            </div>
            <span className="rounded-xl bg-electric-500 px-3.5 py-1.5 text-xs font-semibold text-white">
              {settings.headerCta.label}
            </span>
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Menu Selector, Create Menu, Header CTA */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-heading text-sm font-bold text-navy-900">
              Menus ({settings.menus.length})
            </h2>
            <div className="space-y-2">
              {settings.menus.map((menu) => {
                const selected = menu.id === activeMenu.id;
                return (
                  <div
                    key={menu.id}
                    className={`flex items-center justify-between rounded-xl border p-3 transition ${
                      selected
                        ? "border-electric-500 bg-electric-50/40"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedMenuId(menu.id)}
                      className="flex-1 text-left"
                    >
                      <p className="font-heading text-sm font-semibold text-navy-900">
                        {menu.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {menu.location.toUpperCase()} · {menu.items.length} items
                        {settings.activeHeaderMenuId === menu.id
                          ? " · Active Header"
                          : ""}
                        {settings.activeFooterMenuId === menu.id
                          ? " · Active Footer"
                          : ""}
                      </p>
                    </button>
                    {settings.menus.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteMenu(menu.id)}
                        aria-label={`Delete ${menu.name}`}
                        className="rounded p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleCreateMenu}
              className="border-t border-slate-100 pt-3 space-y-2"
            >
              <p className="text-xs font-semibold text-slate-600">
                Create New Menu
              </p>
              <input
                type="text"
                value={newMenuName}
                onChange={(e) => setNewMenuName(e.target.value)}
                placeholder="e.g., Campaign Header Menu"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <div className="flex gap-2">
                <select
                  value={newMenuLocation}
                  onChange={(e) =>
                    setNewMenuLocation(e.target.value as "header" | "footer")
                  }
                  className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                >
                  <option value="header">Header</option>
                  <option value="footer">Footer</option>
                </select>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  + Create Menu
                </button>
              </div>
            </form>
          </div>

          {/* Header CTA Button Config */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h2 className="font-heading text-sm font-bold text-navy-900">
              Header CTA Button
            </h2>
            <input
              type="text"
              value={settings.headerCta.label}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  headerCta: { ...prev.headerCta, label: e.target.value },
                }))
              }
              placeholder="Button label (e.g. Contact Us)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={settings.headerCta.href}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  headerCta: { ...prev.headerCta, href: e.target.value },
                }))
              }
              placeholder="/contact or https://..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <label className="inline-flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={settings.headerCta.openInNewTab}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    headerCta: {
                      ...prev.headerCta,
                      openInNewTab: e.target.checked,
                    },
                  }))
                }
              />
              Open CTA in new tab
            </label>
          </div>
        </aside>

        {/* Right: Active Menu Editor */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={activeMenu.name}
                  onChange={(e) =>
                    updateSelectedMenu((m) => ({ ...m, name: e.target.value }))
                  }
                  className="rounded-xl border border-slate-200 px-3 py-1.5 font-heading text-base font-bold text-navy-900"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      activeHeaderMenuId: activeMenu.id,
                    }))
                  }
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    isHeaderActive
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {isHeaderActive ? "Active Header Menu" : "Use for Header"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      activeFooterMenuId: activeMenu.id,
                    }))
                  }
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    isFooterActive
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {isFooterActive ? "Active Footer Menu" : "Use for Footer"}
                </button>
              </div>
            </div>

            {/* Add Menu Item Bar */}
            <form
              onSubmit={handleAddTopItem}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Add Menu Item
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={itemLabel}
                  onChange={(e) => setItemLabel(e.target.value)}
                  placeholder="Label (e.g., Services)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <select
                  value={itemLinkType}
                  onChange={(e) => {
                    const nextType = e.target.value as "internal" | "external";
                    setItemLinkType(nextType);
                    setItemHref(nextType === "internal" ? "/" : "https://");
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="internal">Internal Page</option>
                  <option value="external">External URL</option>
                </select>
                {itemLinkType === "internal" ? (
                  <select
                    value={itemHref}
                    onChange={(e) => setItemHref(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    {internalPages.map((p) => (
                      <option key={p.href} value={p.href}>
                        {p.label} ({p.href})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="url"
                    required
                    value={itemHref}
                    onChange={(e) => setItemHref(e.target.value)}
                    placeholder="https://example.com"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={itemOpenInNewTab}
                    onChange={(e) => setItemOpenInNewTab(e.target.checked)}
                  />
                  Open in new tab (_blank)
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Item
                </button>
              </div>
            </form>

            {/* Draggable Menu Items Tree */}
            <div className="space-y-3">
              {activeMenu.items.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No menu items yet. Add your first link above.
                </p>
              ) : (
                activeMenu.items.map((item, idx) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null && dragIndex !== idx) {
                        updateSelectedMenu((m) => ({
                          ...m,
                          items: reorderList(m.items, dragIndex, idx),
                        }));
                      }
                      setDragIndex(null);
                    }}
                    className={`rounded-2xl border p-4 transition ${
                      item.isVisible
                        ? "border-slate-200 bg-white"
                        : "border-dashed border-slate-200 bg-slate-50 opacity-70"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <GripVertical
                        className="h-4 w-4 shrink-0 cursor-grab text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          updateTopItem(item.id, { label: e.target.value })
                        }
                        className="w-40 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-navy-900"
                      />
                      <input
                        type="text"
                        value={item.href}
                        onChange={(e) =>
                          updateTopItem(item.id, { href: e.target.value })
                        }
                        className="min-w-[160px] flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                      />
                      <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                        <input
                          type="checkbox"
                          checked={item.openInNewTab}
                          onChange={(e) =>
                            updateTopItem(item.id, {
                              openInNewTab: e.target.checked,
                            })
                          }
                        />
                        <ExternalLink className="h-3 w-3" />
                        New tab
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateTopItem(item.id, { isVisible: !item.isVisible })
                        }
                        title={item.isVisible ? "Disable item" : "Enable item"}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        {item.isVisible ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          updateSelectedMenu((m) => ({
                            ...m,
                            items: reorderList(m.items, idx, idx - 1),
                          }))
                        }
                        className="rounded p-1 text-slate-400 hover:text-navy-900 disabled:opacity-30"
                        aria-label="Move up"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === activeMenu.items.length - 1}
                        onClick={() =>
                          updateSelectedMenu((m) => ({
                            ...m,
                            items: reorderList(m.items, idx, idx + 1),
                          }))
                        }
                        className="rounded p-1 text-slate-400 hover:text-navy-900 disabled:opacity-30"
                        aria-label="Move down"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => addChildItem(item.id)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-navy-900 hover:bg-slate-50"
                      >
                        + Sub-item
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedMenu((m) => ({
                            ...m,
                            items: m.items.filter((i) => i.id !== item.id),
                          }))
                        }
                        aria-label={`Remove ${item.label}`}
                        className="rounded p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Nested Dropdown Items */}
                    {item.children.length > 0 ? (
                      <div className="mt-3 ml-6 space-y-2 border-l-2 border-slate-200 pl-3">
                        {item.children.map((child) => (
                          <div
                            key={child.id}
                            className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-2"
                          >
                            <CornerDownRight className="h-3.5 w-3.5 text-slate-400" />
                            <input
                              type="text"
                              value={child.label}
                              onChange={(e) =>
                                updateChildItem(item.id, child.id, {
                                  label: e.target.value,
                                })
                              }
                              className="w-36 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                            />
                            <input
                              type="text"
                              value={child.href}
                              onChange={(e) =>
                                updateChildItem(item.id, child.id, {
                                  href: e.target.value,
                                })
                              }
                              className="min-w-[140px] flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                            />
                            <label className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                              <input
                                type="checkbox"
                                checked={child.openInNewTab}
                                onChange={(e) =>
                                  updateChildItem(item.id, child.id, {
                                    openInNewTab: e.target.checked,
                                  })
                                }
                              />
                              New tab
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                updateChildItem(item.id, child.id, {
                                  isVisible: !child.isVisible,
                                })
                              }
                              className="rounded p-1 text-slate-500 hover:bg-white"
                            >
                              {child.isVisible ? (
                                <Eye className="h-3.5 w-3.5" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeChildItem(item.id, child.id)}
                              className="rounded p-1 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
