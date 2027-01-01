"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { getPublishedTools, searchTools } from "@workspace/tool-registry";

import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { Button } from "@/components/ui/button";

export function HomeSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const totalCount = useMemo(() => getPublishedTools().length, []);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query).slice(0, 6);
  }, [query]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/tools");
      return;
    }
    if (matches.length === 1 && matches[0]) {
      router.push(`/tools/${matches[0].slug}`);
      return;
    }
    router.push(`/tools?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="relative mx-auto mt-8 max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 rounded-2xl border bg-card/90 p-1.5 shadow-lg shadow-primary/5 ring-1 ring-foreground/5 backdrop-blur transition-shadow focus-within:ring-2 focus-within:ring-primary/40"
      >
        <div className="relative flex flex-1 items-center">
          <Search className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            className="h-10 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
            placeholder={`Search ${totalCount} browser tools (JSON, PDF, ZIP, CSS, PII)...`}
            aria-label="Search tools"
          />
        </div>
        <Button type="submit" size="lg" className="rounded-xl px-5">
          Search
        </Button>
      </form>

      {focused && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border bg-popover text-left shadow-xl">
          {matches.length === 0 ? (
            <div className="px-4 py-4 text-sm text-muted-foreground">
              No matching tools found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="divide-y">
              {matches.map((tool) => {
                const accent = CATEGORY_ACCENTS[tool.category];
                return (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-muted/70"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${accent.iconBg}`}
                        >
                          <ToolIcon slug={tool.slug} className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="text-sm font-medium">{tool.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {tool.description}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
