interface ServiceVisualProps {
  id: string;
  isDark: boolean;
}

/**
 * Domain-specific animated workspace visuals for each of IGDMA's eight services.
 * Purely illustrative interface mockups with GPU-friendly CSS transitions.
 */
export function ServiceVisual({ id, isDark }: ServiceVisualProps) {
  const frameBg = isDark
    ? "border-navy-800 bg-navy-950/85"
    : "border-slate-200/90 bg-white";
  const subBg = isDark ? "bg-navy-900/90" : "bg-surface-subtle";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const strongText = isDark ? "text-white" : "text-navy-900";

  switch (id) {
    case "seo":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          {/* Search Bar & Query Preview */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-electric-500/25 bg-electric-500/5 px-2.5 py-1.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-electric-500" />
              <span className={`font-mono text-[10px] font-medium ${strongText}`}>
                search / organic-growth
              </span>
            </div>
            <span className="rounded bg-electric-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-electric-400">
              Indexed
            </span>
          </div>

          {/* Animated Search Analytics Curve + Keyword Rows */}
          <div className="mt-3 grid grid-cols-12 items-end gap-2.5">
            <div className={`col-span-7 rounded-xl p-2 ${subBg}`}>
              <svg viewBox="0 0 150 56" className="h-12 w-full" fill="none">
                <path
                  d="M6 48H144"
                  stroke={isDark ? "#1E3A5F" : "#E2E8F0"}
                  strokeWidth="1"
                />
                <path
                  d="M8 44C28 42 40 34 58 31C76 28 90 18 110 15C124 13 134 8 144 6"
                  stroke="#0066FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="animate-draw-line"
                />
                <circle cx="144" cy="6" r="3" fill="#3B82F6" />
              </svg>
            </div>
            <div className="col-span-5 space-y-1.5">
              <div className={`rounded-lg px-2 py-1.5 ${subBg}`}>
                <div className="h-1.5 w-10/12 rounded-full bg-electric-500/60" />
                <div className="mt-1 h-1 w-7/12 rounded-full bg-slate-400/40" />
              </div>
              <div className={`rounded-lg px-2 py-1.5 ${subBg}`}>
                <div className="h-1.5 w-8/12 rounded-full bg-electric-400/50" />
                <div className="mt-1 h-1 w-5/12 rounded-full bg-slate-400/40" />
              </div>
            </div>
          </div>
        </div>
      );

    case "social-media-marketing":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
              Content Calendar
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-electric-500/10 px-2 py-0.5 text-[9px] font-semibold text-electric-600">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-electric-500" />
              Scheduled
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {["Mon", "Tue", "Wed", "Thu"].map((day, idx) => (
              <div
                key={day}
                className={`rounded-lg border p-1.5 text-center transition-all duration-300 ${
                  idx === 1
                    ? "border-electric-500/60 bg-electric-500/10 group-hover:-translate-y-0.5"
                    : idx === 2
                      ? "border-slate-200/80 bg-white group-hover:border-electric-500/40"
                      : "border-transparent bg-slate-200/50"
                }`}
              >
                <span className="block text-[9px] font-semibold text-slate-500">
                  {day}
                </span>
                <span
                  className={`mx-auto mt-1 block h-2 w-full rounded ${
                    idx === 1 || idx === 2 ? "bg-electric-500/70" : "bg-slate-300"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      );

    case "paid-advertising":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
              Ad Targeting
            </span>
            <span className="rounded bg-navy-900 px-1.5 py-0.5 text-[9px] font-semibold text-white">
              Multi-Channel
            </span>
          </div>

          <div className="mt-3 flex h-12 items-end gap-2">
            {[45, 72, 58, 92, 76, 100].map((height, idx) => (
              <div
                key={idx}
                style={{
                  height: `${height}%`,
                  animationDelay: `${idx * 180}ms`,
                }}
                className={`animate-bar-grow flex-1 rounded-t-md ${
                  idx >= 3 ? "bg-electric-500" : "bg-navy-900/25"
                }`}
              />
            ))}
          </div>
        </div>
      );

    case "website-design-development":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="grid grid-cols-12 items-end gap-2.5">
            {/* Desktop Viewport */}
            <div className={`col-span-8 rounded-xl border border-navy-800 p-2 ${subBg}`}>
              <div className="flex items-center gap-1 pb-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-electric-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
              </div>
              <div className="space-y-1.5">
                <div className="h-5 rounded-md bg-electric-500/25 transition-all duration-500 group-hover:bg-electric-500/40" />
                <div className="grid grid-cols-3 gap-1">
                  <div className="h-6 rounded bg-navy-800" />
                  <div className="h-6 rounded bg-navy-800" />
                  <div className="h-6 rounded bg-electric-500/30" />
                </div>
              </div>
            </div>

            {/* Responsive Mobile Preview */}
            <div className="col-span-4 rounded-xl border border-electric-500/50 bg-navy-900 p-1.5 transition-transform duration-300 group-hover:-translate-y-1">
              <div className="mx-auto mb-1 h-1 w-5 rounded-full bg-slate-600" />
              <div className="h-4 rounded bg-electric-500/40" />
              <div className="mt-1 h-7 rounded bg-navy-800" />
            </div>
          </div>
        </div>
      );

    case "content-marketing":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="flex items-center justify-between">
            <span className="rounded bg-electric-500/10 px-2 py-0.5 text-[9px] font-semibold text-electric-600">
              Editorial Layout
            </span>
            <span className={`text-[10px] font-medium ${mutedText}`}>
              Brief &rarr; Publish
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-12 gap-2">
            <div className={`col-span-8 space-y-1.5 rounded-xl p-2 ${subBg}`}>
              <div className="h-2 w-4/5 rounded-full bg-navy-900/75" />
              <div className="h-1.5 w-full rounded-full bg-slate-300" />
              <div className="h-1.5 w-11/12 rounded-full bg-slate-300" />
              <div className="h-1.5 w-3/5 rounded-full bg-electric-500/50" />
            </div>
            <div className={`col-span-4 flex flex-col justify-between rounded-xl p-2 ${subBg}`}>
              <div className="h-6 rounded-md bg-electric-500/20" />
              <div className="mt-1.5 h-2 w-full rounded-full bg-navy-900/20" />
            </div>
          </div>
        </div>
      );

    case "branding":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 font-heading text-sm font-bold text-white transition-transform duration-300 group-hover:scale-105">
                Aa
              </span>
              <div>
                <div className="h-2 w-14 rounded-full bg-navy-900/80" />
                <div className="mt-1 h-1.5 w-10 rounded-full bg-slate-300" />
              </div>
            </div>

            {/* Brand Swatches */}
            <div className="flex items-center -space-x-1 transition-all duration-300 group-hover:space-x-1">
              <span className="h-5 w-5 rounded-full border-2 border-white bg-navy-900" />
              <span className="h-5 w-5 rounded-full border-2 border-white bg-electric-500" />
              <span className="h-5 w-5 rounded-full border-2 border-white bg-slate-200" />
            </div>
          </div>

          <div className={`mt-2.5 flex items-center justify-between rounded-xl px-2.5 py-2 ${subBg}`}>
            <span className={`text-[10px] font-semibold ${strongText}`}>
              Identity Guidelines
            </span>
            <span className="text-[10px] font-medium text-electric-600">
              Logo &bull; Type &bull; Grid
            </span>
          </div>
        </div>
      );

    case "marketing-strategy":
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
              Customer Journey Map
            </span>
            <span className="rounded bg-electric-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-electric-400">
              Roadmap
            </span>
          </div>

          <div className="relative mt-3 flex items-center justify-between gap-1.5">
            <svg
              viewBox="0 0 220 12"
              className="pointer-events-none absolute left-3 right-3 top-1/2 h-3 w-[calc(100%-24px)] -translate-y-1/2"
              fill="none"
            >
              <line
                x1="0"
                y1="6"
                x2="220"
                y2="6"
                stroke="#3B82F6"
                strokeWidth="2"
                className="animate-flow-dash"
              />
            </svg>
            {["Audit", "Position", "Launch", "Scale"].map((node, idx) => (
              <span
                key={node}
                className={`relative z-10 rounded-lg border px-2 py-1.5 font-heading text-[10px] font-semibold ${
                  idx === 3
                    ? "border-electric-500 bg-electric-500 text-white"
                    : "border-navy-800 bg-navy-900 text-slate-200"
                }`}
              >
                {node}
              </span>
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div
          aria-hidden="true"
          className={`relative overflow-hidden rounded-2xl border p-3.5 ${frameBg}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${mutedText}`}>
              Automation Flow
            </span>
            <span className="h-2 w-2 animate-pulse rounded-full bg-electric-500" />
          </div>

          <div className="mt-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <span className="rounded-md bg-navy-900 px-2 py-1 text-[9px] font-semibold text-white">
                Trigger
              </span>
              <span className="h-0.5 flex-1 bg-electric-500/40" />
              <span className="rounded-md bg-electric-500 px-2 py-1 text-[9px] font-semibold text-white">
                Newsletter
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-3/4 rounded-full bg-electric-500 transition-all duration-500 group-hover:w-full" />
            </div>
          </div>
        </div>
      );
  }
}
