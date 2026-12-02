"use client";

import { useState } from "react";
import { Container } from "@/components/layout/Container";
import type { HomepageContent } from "@/types/homepage";
import { SectionHeader } from "./SectionHeader";

interface FaqSectionProps {
  data: HomepageContent["faq"];
}

/**
 * Accessible FAQ accordion section for the IGDMA homepage.
 */
export function FaqSection({ data }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(
    data.items[0]?.id ?? null
  );

  function toggleItem(id: string) {
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-slate-200/80 bg-white py-16 sm:py-20 lg:py-24"
    >
      <Container size="narrow">
        <SectionHeader
          eyebrow={data.eyebrow}
          title={data.title}
          description={data.description}
          align="center"
        />

        <div className="mt-10 space-y-3">
          {data.items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-electric-500/40 bg-surface-subtle/60"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-heading text-base font-semibold text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500 sm:px-6 sm:py-5"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-sm transition-all duration-200 ${
                        isOpen
                          ? "rotate-45 border-electric-500 bg-electric-500 text-white"
                          : "border-slate-200 bg-surface-subtle text-navy-900"
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6 sm:text-base"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

