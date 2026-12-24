"use client";

import { Star } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { pushRecent, toggleSlug } from "@/lib/history";
import { useLocalStore } from "@/lib/local-store";
import { useShortcut } from "@/lib/shortcuts";
import { favoritesStore, recentStore } from "@/lib/user-data";

/**
 * Star a calculator, and record the visit in "recently used". Both lists
 * hold only calculator slugs and stay in this browser.
 */
export function FavoriteButton({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const favorites = useLocalStore(favoritesStore);
  const favorite = favorites.includes(slug);

  useEffect(() => {
    recentStore.write((prev) => pushRecent(prev, slug));
  }, [slug]);

  function toggle() {
    favoritesStore.write((prev) => toggleSlug(prev, slug));
  }

  useShortcut("toggle-favorite", toggle);

  return (
    <Button
      variant="secondary"
      size="sm"
      aria-pressed={favorite}
      title={`${favorite ? "Remove from" : "Add to"} favorites (F)`}
      onClick={toggle}
      className="shrink-0 self-start print:hidden"
    >
      <Star
        aria-hidden="true"
        className={cn("size-4", favorite && "fill-current text-primary")}
      />
      <span>{favorite ? "Favorited" : "Favorite"}</span>
      <span className="sr-only"> {title}</span>
    </Button>
  );
}
