import { Bookmark, Calculator } from "lucide-react";
import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site";
import { CategoryMenu } from "./category-menu";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur">
      <Container className="flex h-16 items-center gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-semibold"
          aria-label={`${siteConfig.name} home`}
        >
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-fg">
            <Calculator className="size-4" aria-hidden="true" />
          </span>
          <span className="hidden min-[400px]:inline">{siteConfig.name}</span>
        </Link>
        <CategoryMenu />
        <div className="ml-auto flex flex-1 items-center justify-end gap-1 sm:gap-2">
          <SearchBox className="max-w-xs" autoFocusShortcut />
          <Link
            href="/saved"
            aria-label="Your calculators and history"
            title="Your calculators and history (H)"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg"
          >
            <Bookmark className="size-5" aria-hidden="true" />
          </Link>
          <ThemeToggle />
        </div>
      </Container>
    </header>
  );
}
