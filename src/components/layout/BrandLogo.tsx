import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

interface BrandLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  onClick?: () => void;
}

/**
 * Replaceable IGDMA brand mark and wordmark placeholder.
 * When `siteConfig.brand.logoAssetPath` is set via config/CMS, it renders the
 * official logo image automatically while keeping the wordmark fallback.
 */
export function BrandLogo({
  variant = "light",
  showTagline = false,
  onClick,
}: BrandLogoProps) {
  const isDarkSurface = variant === "dark";
  const textColor = isDarkSurface ? "text-white" : "text-navy-900";
  const taglineColor = isDarkSurface ? "text-slate-300" : "text-slate-600";

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={siteConfig.brand.fullName}
      className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-500"
    >
      {siteConfig.brand.logoAssetPath ? (
        <Image
          src={siteConfig.brand.logoAssetPath}
          alt={siteConfig.brand.name}
          width={52}
          height={36}
          className="h-8 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-9"
          priority
        />
      ) : (
        <span
          aria-hidden="true"
          className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white shadow-sm ring-1 ring-electric-500/40 transition-transform duration-300 group-hover:scale-105"
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7 22V10L16 5L25 10V22L16 27L7 22Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M12 18.5L15.2 15.3L17.8 17.5L21.5 13"
              stroke="#3B82F6"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="21.5" cy="13" r="1.6" fill="#0066FF" />
          </svg>
        </span>
      )}

      <span className="flex flex-col leading-none">
        <span
          className={`font-heading text-lg font-bold tracking-tight sm:text-xl ${textColor}`}
        >
          {siteConfig.brand.name}
          <span className="text-electric-500">.</span>
        </span>
        {showTagline ? (
          <span className={`mt-0.5 text-[11px] font-medium ${taglineColor}`}>
            {siteConfig.brand.tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

