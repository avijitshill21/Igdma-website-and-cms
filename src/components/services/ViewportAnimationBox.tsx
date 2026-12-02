"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Pauses CSS keyframe animations inside child mockups whenever the card
 * scrolls outside the viewport, keeping mobile and desktop scrolling smooth.
 */
export function ViewportAnimationBox({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setInView(entries[0].isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-inview={inView ? "true" : "false"}
      className={`paused-when-offscreen ${className}`.trim()}
    >
      {children}
    </div>
  );
}
