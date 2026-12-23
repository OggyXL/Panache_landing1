"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { categories, categoryHref } from "@/calculators/categories";
import { CategoryIcon } from "@/components/category-icon";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/cn";

/**
 * Category navigation: a "Categories" menu on desktop and a hamburger menu
 * on mobile, sharing one panel that drops down below the header.
 */
export function CategoryMenu() {
  const panelId = useId();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Close the menu after navigating to another page.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const toggleProps = {
    "aria-expanded": open,
    "aria-controls": panelId,
    onClick: () => setOpen((o) => !o),
  };

  return (
    <div ref={rootRef} className="contents">
      <button
        type="button"
        {...toggleProps}
        className="hidden items-center gap-1 rounded-lg px-3 py-2 text-sm text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg md:inline-flex"
      >
        Categories
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <button
        type="button"
        {...toggleProps}
        aria-label={open ? "Close menu" : "Open menu"}
        className="order-last inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg md:hidden"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-surface shadow-lg"
      >
        <Container className="py-5">
          <nav aria-label="Category menu">
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category) => {
                const href = categoryHref(category.slug);
                const current =
                  pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={category.slug}>
                    <Link
                      href={href}
                      aria-current={current ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-surface-muted",
                        current && "bg-primary-soft font-medium text-primary",
                      )}
                    >
                      <CategoryIcon
                        name={category.icon}
                        className="size-4 shrink-0"
                      />
                      {category.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </Container>
      </div>
    </div>
  );
}
