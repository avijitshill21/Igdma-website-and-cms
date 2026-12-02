"use client";

import { useState, type ReactNode } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";

type ViewportMode = "desktop" | "tablet" | "mobile";

/**
 * Interactive Desktop / Tablet / Mobile viewport frame switcher
 * for previewing CMS block pages cleanly across screen sizes.
 */
export function ResponsivePreviewFrame({ children }: { children: ReactNode }) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  const widthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "max-w-full";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <span className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500">
          Responsive Preview Mode
        </span>
        <div className="flex items-center gap-1.5">
          {(
            [
              ["desktop", "Desktop", Monitor],
              ["tablet", "Tablet (768px)", Tablet],
              ["mobile", "Mobile (390px)", Smartphone],
            ] as const
          ).map(([mode, label, Icon]) => {
            const active = viewport === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-heading text-xs font-semibold transition-colors ${
                  active
                    ? "bg-navy-900 text-white"
                    : "bg-surface-subtle text-navy-900 hover:bg-slate-200/70"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-100 p-3 sm:p-5">
        <div
          className={`mx-auto w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg transition-all duration-300 ${widthClass}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
