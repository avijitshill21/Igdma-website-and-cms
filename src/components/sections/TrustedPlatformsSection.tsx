import { Container } from "@/components/layout/Container";
import type { HomepageContent, PlatformMarkId } from "@/types/homepage";

interface TrustedPlatformsSectionProps {
  data: HomepageContent["trustedPlatforms"];
}

function PlatformMark({ id }: { id: PlatformMarkId }) {
  switch (id) {
    case "google":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.61H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l4.01-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
          />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#1877F2"
            d="M24 12a12 12 0 1 0-13.87 11.85v-8.38H7.08V12h3.05V9.36c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <defs>
            <linearGradient id="ig-brand" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5" />
              <stop offset="50%" stopColor="#FF543E" />
              <stop offset="100%" stopColor="#C837AB" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig-brand)" />
          <circle
            cx="12"
            cy="12"
            r="4.2"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cx="17.4" cy="6.6" r="1.2" fill="#fff" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#FF0000"
            d="M23.5 6.19a3.01 3.01 0 0 0-2.12-2.13C19.51 3.55 12 3.55 12 3.55s-7.51 0-9.38.51A3.01 3.01 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.01 3.01 0 0 0 2.12 2.13c1.87.51 9.38.51 9.38.51s7.51 0 9.38-.51a3.01 3.01 0 0 0 2.12-2.13C24 15.93 24 12 24 12s0-3.93-.5-5.81Z"
          />
          <path fill="#fff" d="M9.6 15.57V8.43L15.82 12 9.6 15.57Z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#0A66C2"
            d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z"
          />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#090D16"
            d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2.88-2.89c.28 0 .54.04.8.11V9.4a6.33 6.33 0 0 0-.8-.05A6.34 6.34 0 1 0 15.83 15.7V8.76a8.18 8.18 0 0 0 4.76 1.52V6.84c-.34 0-.67-.05-1-.15Z"
          />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#090D16"
            d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"
          />
        </svg>
      );
    case "shopify":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
          <path
            fill="#95BF47"
            d="M19.33 5.53a.45.45 0 0 0-.42-.38c-.18 0-3.28-.06-3.28-.06s-2.18-2.12-2.42-2.36a.74.74 0 0 0-.44-.17l-1.08 21.44 8.6-2.12S19.38 5.71 19.33 5.53Z"
          />
          <path
            fill="#5E8E3E"
            d="M12.77 2.56c-.18-.01-.37.04-.54.15-.23-.74-.64-1.41-1.36-1.41h-.17C10.35.91 9.91.7 9.5.7c-2.25 0-3.33 2.81-3.67 4.24l-2.4.74c-.74.23-.76.26-.85.97C2.5 7.23 1 19.37 1 19.37L11.69 24l1.08-21.44Z"
          />
        </svg>
      );
  }
}

/**
 * Auto-scrolling marquee strip of non-clickable official platform brand marks.
 * Pauses on hover and respects `prefers-reduced-motion`.
 */
export function TrustedPlatformsSection({
  data,
}: TrustedPlatformsSectionProps) {
  return (
    <section
      aria-label="Digital marketing platforms"
      className="border-b border-slate-200/80 bg-white py-8 sm:py-10"
    >
      <Container>
        <p className="text-center font-heading text-xs font-semibold uppercase tracking-widest text-slate-500">
          {data.label}
        </p>
      </Container>

      <div className="marquee-wrapper relative mt-6 overflow-hidden">
        {/* Edge fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-28"
        />

        <div className="animate-marquee items-center">
          {/* Primary accessible track */}
          <ul className="flex shrink-0 items-center gap-4 px-2 sm:gap-6 sm:px-3">
            {data.platforms.map((platform) => (
              <li
                key={platform.id}
                aria-label={platform.ariaLabel}
                className="inline-flex select-none items-center gap-2.5 rounded-xl border border-slate-200/90 bg-surface-subtle px-5 py-3 shadow-2xs"
              >
                <PlatformMark id={platform.id} />
                <span className="font-heading text-sm font-semibold text-navy-900">
                  {platform.name}
                </span>
              </li>
            ))}
          </ul>

          {/* Duplicated visual track for seamless infinite loop */}
          <ul
            aria-hidden="true"
            className="flex shrink-0 items-center gap-4 px-2 sm:gap-6 sm:px-3"
          >
            {data.platforms.map((platform) => (
              <li
                key={`dup-${platform.id}`}
                className="inline-flex select-none items-center gap-2.5 rounded-xl border border-slate-200/90 bg-surface-subtle px-5 py-3 shadow-2xs"
              >
                <PlatformMark id={platform.id} />
                <span className="font-heading text-sm font-semibold text-navy-900">
                  {platform.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

