import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, ShieldCheck } from "lucide-react";
import {
  TOOL_CATEGORIES,
  getCategoryBySlug,
  getPublishedTools,
  getToolBySlug,
  getToolsByCategory,
} from "@workspace/tool-registry";

import { JsonLd } from "@/components/json-ld";
import {
  FavoriteButton,
  RecentToolTracker,
} from "@/components/recent-favorites-strip";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { ToolWorkbench } from "@/components/tools/tool-workbench";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return getPublishedTools().map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }

  const category = getCategoryBySlug(tool.category);
  const categoryLabel = category?.name ?? "Browser Utility";

  return buildPageMetadata({
    title: `${tool.name} — Free Online ${categoryLabel}`,
    description: `${tool.description}. Free browser-only ${tool.name.toLowerCase()} running 100% locally on your device with zero uploads.`,
    path: `/tools/${tool.slug}`,
    keywords: [tool.name.toLowerCase(), categoryLabel.toLowerCase(), ...tool.keywords],
    ogImagePath: `/tools/${tool.slug}/opengraph-image`,
  });
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const category = getCategoryBySlug(tool.category);
  const accent = CATEGORY_ACCENTS[tool.category];
  const relatedTools = getToolsByCategory(tool.category)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: tool.name,
        description: tool.description,
        url: absoluteUrl(`/tools/${tool.slug}`),
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (Web Browser)",
        isAccessibleForFree: true,
        browserRequirements: "Requires JavaScript enabled in a modern browser",
        keywords: tool.keywords.join(", "),
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Categories",
            item: absoluteUrl("/categories"),
          },
          ...(category
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: category.name,
                  item: absoluteUrl(`/categories/${category.slug}`),
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: category ? 4 : 3,
            name: tool.name,
            item: absoluteUrl(`/tools/${tool.slug}`),
          },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={jsonLd} />
      <SiteHeader />

      <div className="container mx-auto flex flex-1 gap-8 px-4 py-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] space-y-5 overflow-y-auto rounded-2xl border bg-card/60 p-4">
            {TOOL_CATEGORIES.map((cat) => {
              const items = getToolsByCategory(cat.slug);
              return (
                <div key={cat.slug} className="space-y-1.5">
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="block px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    {cat.name}
                  </Link>
                  <ul className="space-y-0.5">
                    {items.map((item) => {
                      const isActive = item.slug === tool.slug;
                      return (
                        <li key={item.slug}>
                          <Link
                            href={`/tools/${item.slug}`}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                            }`}
                          >
                            <ToolIcon
                              slug={item.slug}
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span className="truncate">{item.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border bg-card/70 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
              >
                <Link href="/" className="hover:text-foreground">
                  Home
                </Link>
                <span>/</span>
                {category && (
                  <>
                    <Link
                      href={`/categories/${category.slug}`}
                      className="hover:text-foreground"
                    >
                      {category.name}
                    </Link>
                    <span>/</span>
                  </>
                )}
                <span className="font-medium text-foreground">{tool.name}</span>
              </nav>

              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                >
                  <ToolIcon slug={tool.slug} className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight md:text-2xl">
                      {tool.name}
                    </h1>
                    {category && (
                      <Link href={`/categories/${category.slug}`}>
                        <Badge className={`border-0 ${accent.badge}`}>
                          {category.name}
                        </Badge>
                      </Link>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              <FavoriteButton slug={tool.slug} />
              <Badge
                variant="outline"
                className="border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:text-emerald-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Runs locally in browser
              </Badge>
            </div>
          </div>

          <RecentToolTracker slug={tool.slug} />
          <ToolWorkbench slug={tool.slug} />

          <section className="mt-10 space-y-6 border-t pt-8">
            <div className="rounded-2xl border bg-muted/20 p-5">
              <h2 className="text-base font-semibold">
                About {tool.name} (100% Browser-Only)
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {tool.name} runs completely client-side inside your browser tab
                using modern Web APIs. Your files, text, and inputs are never
                uploaded to external servers, require no sign-up, and have no
                usage limits.
              </p>
            </div>

            {relatedTools.length > 0 && category && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold">
                    More {category.name}
                  </h2>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    View all {category.name} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedTools.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/tools/${rel.slug}`}
                      className="group"
                    >
                      <Card
                        className={`h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-sm ${accent.borderHover}`}
                      >
                        <CardContent className="flex items-start gap-3 p-4">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${accent.iconBg}`}
                          >
                            <ToolIcon slug={rel.slug} className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold">
                              {rel.name}
                            </h3>
                            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                              {rel.description}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
