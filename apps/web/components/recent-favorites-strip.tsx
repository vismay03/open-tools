"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { History, Star } from "lucide-react";
import { getToolBySlug } from "@workspace/tool-registry";

import {
  getFavoritesSnapshot,
  getRecentsSnapshot,
  getServerEmptyList,
  recordRecentTool,
  subscribePreferences,
  toggleFavoriteTool,
} from "@/lib/local-preferences";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { Button } from "@/components/ui/button";

export function FavoriteButton({ slug }: { slug: string }) {
  const favorites = useSyncExternalStore(
    subscribePreferences,
    getFavoritesSnapshot,
    getServerEmptyList
  );
  const isFavorite = favorites.includes(slug);

  return (
    <Button
      type="button"
      size="sm"
      variant={isFavorite ? "default" : "outline"}
      onClick={() => toggleFavoriteTool(slug)}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
    >
      <Star className={`h-3.5 w-3.5 ${isFavorite ? "fill-current" : ""}`} />
      {isFavorite ? "Saved" : "Favorite"}
    </Button>
  );
}

export function RecentToolTracker({ slug }: { slug: string }) {
  useEffect(() => {
    recordRecentTool(slug);
  }, [slug]);

  return null;
}

export function RecentFavoritesStrip() {
  const favorites = useSyncExternalStore(
    subscribePreferences,
    getFavoritesSnapshot,
    getServerEmptyList
  );
  const recents = useSyncExternalStore(
    subscribePreferences,
    getRecentsSnapshot,
    getServerEmptyList
  );

  const favTools = favorites
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const recentTools = recents
    .filter((slug) => !favorites.includes(slug))
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  if (favTools.length === 0 && recentTools.length === 0) {
    return null;
  }

  return (
    <div className="mb-8 space-y-4 rounded-2xl border bg-card/60 p-4">
      {favTools.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            Pinned Favorites
          </div>
          <div className="flex flex-wrap gap-2">
            {favTools.map((tool) => {
              const accent = CATEGORY_ACCENTS[tool.category];
              return (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/40"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md ring-1 ${accent.iconBg}`}
                  >
                    <ToolIcon slug={tool.slug} className="h-3 w-3" />
                  </span>
                  {tool.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {recentTools.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <History className="h-3.5 w-3.5" />
            Recently Used
          </div>
          <div className="flex flex-wrap gap-2">
            {recentTools.map((tool) => {
              const accent = CATEGORY_ACCENTS[tool.category];
              return (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/40"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md ring-1 ${accent.iconBg}`}
                  >
                    <ToolIcon slug={tool.slug} className="h-3 w-3" />
                  </span>
                  {tool.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
