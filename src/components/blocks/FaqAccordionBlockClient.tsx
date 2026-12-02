"use client";

import { useState } from "react";

export function FaqAccordionBlockClient({
  items,
  isDark,
}: {
  items: { question: string; answer: string }[];
  isDark: boolean;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (items.length === 0) {
    return (
      <p className={`mt-6 text-sm ${isDark ? "text-slate-300" : "text-slate-500"}`}>
        No FAQ items added yet.
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={`${item.question}-${idx}`}
            className={`rounded-2xl border transition-colors ${
              isDark
                ? "border-navy-800 bg-navy-900 text-white"
                : isOpen
                  ? "border-electric-500/40 bg-surface-subtle"
                  : "border-slate-200 bg-white"
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-base font-semibold"
            >
              <span>{item.question}</span>
              <span
                aria-hidden="true"
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs ${
                  isOpen
                    ? "bg-electric-500 text-white"
                    : isDark
                      ? "bg-navy-800 text-slate-300"
                      : "bg-slate-100 text-navy-900"
                }`}
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen ? (
              <p
                className={`px-5 pb-4 text-sm leading-relaxed ${
                  isDark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {item.answer}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
