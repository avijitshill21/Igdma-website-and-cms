interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
}

/**
 * Reusable section heading block enforcing consistent typography, spacing,
 * and contrast across light and deep-navy homepage sections.
 */
export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
}: SectionHeaderProps) {
  const isCentered = align === "center";
  const isDark = theme === "dark";

  return (
    <div className={isCentered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p
        className={`font-heading text-xs font-semibold uppercase tracking-widest ${
          isDark ? "text-electric-400" : "text-electric-600"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-2.5 font-heading text-2xl font-bold tracking-tight sm:text-3xl lg:text-[2.15rem] lg:leading-tight ${
          isDark ? "text-white" : "text-navy-900"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-3.5 text-sm leading-relaxed sm:text-base ${
            isDark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

