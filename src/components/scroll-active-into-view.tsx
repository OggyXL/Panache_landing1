"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Horizontally scrolls the child marked aria-current into view on mount,
 * without moving the page vertically.
 */
export function ScrollActiveIntoView({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    const active = container?.querySelector<HTMLElement>("[aria-current]");
    if (!container || !active) return;
    container.scrollLeft =
      active.offsetLeft - container.clientWidth / 2 + active.offsetWidth / 2;
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
