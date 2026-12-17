"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import {
  TOOL_CATEGORIES,
  getPublishedTools,
  type ToolCategorySlug,
} from "@workspace/tool-registry";

import { CategoryIcon } from "@/components/category-icon";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ToolsDirectory() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);

  const allTools = useMemo(() => getPublishedTools(), []);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTools.filter((tool) => {
      const matchesCategory =
        selectedCategory === "all" || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = [
        tool.name,
        tool.description,
        tool.slug,
        ...tool.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allTools, query, selectedCategory]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<ToolCategorySlug, string>();
    for (const cat of TOOL_CATEGORIES) {
      map.set(cat.slug, cat.name);
    }
    return map;
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card/70 p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools by name or keyword..."
            className="h-9 pl-10"
            aria-label="Filter tools"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
            className="rounded-full"
          >
            All ({allTools.length})
          </Button>
          {TOOL_CATEGORIES.map((category) => (
            <Button
              key={category.slug}
              variant={selectedCategory === category.slug ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.slug)}
              className="rounded-full"
            >
              <CategoryIcon iconName={category.iconName} className="h-3.5 w-3.5" />
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      {filteredTools.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No tools matched your search criteria.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const accent = CATEGORY_ACCENTS[tool.category];
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group"
              >
                <Card
                  className={`h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md ${accent.borderHover}`}
                >
                  <CardContent className="flex h-full flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                        >
                          <ToolIcon slug={tool.slug} className="h-5 w-5" />
                        </span>
                        <Badge className={`border-0 ${accent.badge}`}>
                          {categoryNameMap.get(tool.category)}
                        </Badge>
                      </div>
                      <h2 className="mt-4 text-base font-semibold">
                        {tool.name}
                      </h2>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        {tool.description}
                      </p>
                    </div>
                    <div className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary">
                      Launch tool{" "}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
