import type { ReactNode } from "react";

type ContainerSize = "narrow" | "default" | "wide";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: ContainerSize;
}

const SIZE_CLASSES: Record<ContainerSize, string> = {
  narrow: "max-w-4xl",
  default: "max-w-7xl",
  wide: "max-w-[1400px]",
};

/**
 * Reusable centered page container with consistent horizontal padding.
 */
export function Container({
  children,
  className = "",
  size = "default",
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

