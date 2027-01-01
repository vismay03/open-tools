import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Cpu, Lock, ShieldCheck, Zap } from "lucide-react";
import {
  TOOL_CATEGORIES,
  getPopularTools,
  getPublishedTools,
  getToolsByCategory,
} from "@workspace/tool-registry";

import { CategoryIcon } from "@/components/category-icon";
import { HomeSearch } from "@/components/home-search";
import { JsonLd } from "@/components/json-ld";
import { RecentFavoritesStrip } from "@/components/recent-favorites-strip";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_NAME,
  absoluteUrl,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: SITE_DEFAULT_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  keywords: [
    "json formatter",
    "pdf merge",
    "invoice generator",
    "color picker",
    "svg optimizer",
  ],
});

const QUICK_PICKS = [
  { label: "JSON Formatter", slug: "json-formatter" },
  { label: "Regex Tester", slug: "regex-tester" },
  { label: "SVG to PNG", slug: "svg-converter" },
  { label: "Diff Checker", slug: "text-diff" },
  { label: "Timestamp", slug: "timestamp-converter" },
];

export default function Home() {
  const popularTools = getPopularTools();
  const allTools = getPublishedTools();

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        description: SITE_DESCRIPTION,
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${absoluteUrl("/tools")}?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        name: "Popular Browser Tools",
        itemListElement: popularTools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: absoluteUrl(`/tools/${tool.slug}`),
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={homeJsonLd} />
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b">
          <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
          <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

          <div className="container relative mx-auto px-4 py-20 text-center md:py-24">
            <Badge
              variant="secondary"
              className="mb-5 border border-primary/20 bg-accent/70 px-3 py-1 text-xs font-medium text-accent-foreground"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {allTools.length} Browser-Only Utilities • Zero Server Uploads
            </Badge>

            <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
              Fast, private{" "}
              <span className="bg-gradient-to-r from-primary via-indigo-500 to-violet-500 bg-clip-text text-transparent">
                browser-native
              </span>{" "}
              tools for everyday work.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
              Format JSON, inspect JWTs, test regexes, convert SVGs, and compare
              text — executed locally in your browser tab.
            </p>

            <HomeSearch />

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-muted-foreground">Try:</span>
              {QUICK_PICKS.map((pick) => (
                <Link
                  key={pick.slug}
                  href={`/tools/${pick.slug}`}
                  className="rounded-full border bg-card/80 px-3 py-1 font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {pick.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-14">
          <RecentFavoritesStrip />

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Explore Categories
              </h2>
              <p className="text-sm text-muted-foreground">
                Organized toolkits powered by Web Crypto, Canvas, and Web APIs.
              </p>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {TOOL_CATEGORIES.map((category) => {
              const count = getToolsByCategory(category.slug).length;
              const accent = CATEGORY_ACCENTS[category.slug];

              return (
                <Link
                  key={category.slug}
                  href={`/categories/${category.slug}`}
                  className="group"
                >
                  <Card
                    className={`h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md ${accent.borderHover}`}
                  >
                    <CardContent className="flex items-start gap-4 p-5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                      >
                        <CategoryIcon
                          iconName={category.iconName}
                          className="h-5 w-5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold">{category.name}</h3>
                          <Badge variant="secondary" className="text-[11px]">
                            {count}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {category.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-14">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Popular Tools
              </h2>
              <p className="text-sm text-muted-foreground">
                Most-used developer essentials ready in one click.
              </p>
            </div>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              All {allTools.length} tools <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularTools.map((tool) => {
              const accent = CATEGORY_ACCENTS[tool.category];
              return (
                <Link
                  href={`/tools/${tool.slug}`}
                  key={tool.slug}
                  className="group"
                >
                  <Card
                    className={`h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md ${accent.borderHover}`}
                  >
                    <CardContent className="flex h-full flex-col justify-between p-5">
                      <div>
                        <div
                          className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                        >
                          <ToolIcon slug={tool.slug} className="h-5 w-5" />
                        </div>
                        <h3 className="font-semibold">{tool.name}</h3>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          {tool.description}
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary">
                        Open tool{" "}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-20">
          <div className="grid gap-4 rounded-2xl border bg-muted/30 p-6 md:grid-cols-3 md:p-8">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Private by Architecture</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Tokens, JSON payloads, and images stay inside your browser
                  memory with zero network uploads.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Instant Local Speed</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  No API round-trips or rate limits — press <kbd className="rounded border bg-background px-1 font-mono text-[10px]">⌘K</kbd> anytime to switch tools.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Native Web Standards</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Powered by Web Crypto, HTML5 Canvas, URL APIs, and Intl
                  formatters built into modern browsers.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
