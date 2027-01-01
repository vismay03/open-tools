import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  TOOL_CATEGORIES,
  getCategoryBySlug,
  getToolsByCategory,
} from "@workspace/tool-registry";

import { CategoryIcon } from "@/components/category-icon";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return TOOL_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }

  const tools = getToolsByCategory(category.slug);
  return buildPageMetadata({
    title: `${category.name} (${tools.length} Free Browser Tools)`,
    description: `${category.description}. Explore ${tools.length} privacy-first ${category.name.toLowerCase()} running 100% locally in your browser.`,
    path: `/categories/${category.slug}`,
    keywords: [category.name.toLowerCase(), ...tools.slice(0, 8).map((t) => t.name.toLowerCase())],
  });
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const tools = getToolsByCategory(category.slug);
  const accent = CATEGORY_ACCENTS[category.slug];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: category.name,
        description: category.description,
        url: absoluteUrl(`/categories/${category.slug}`),
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: tools.length,
          itemListElement: tools.map((tool, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: tool.name,
            url: absoluteUrl(`/tools/${tool.slug}`),
          })),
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
          {
            "@type": "ListItem",
            position: 3,
            name: category.name,
            item: absoluteUrl(`/categories/${category.slug}`),
          },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={jsonLd} />
      <SiteHeader />

      <main className="container mx-auto flex-1 px-4 py-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-foreground">
            Categories
          </Link>
          <span>/</span>
          <span className="font-medium text-foreground">{category.name}</span>
        </nav>

        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${accent.iconBg}`}
            >
              <CategoryIcon iconName={category.iconName} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">
                  {category.name}
                </h1>
                <Badge variant="secondary">{tools.length} tools</Badge>
              </div>
              <p className="mt-1 text-muted-foreground">
                {category.description} — 100% browser-side execution with zero
                uploads.
              </p>
            </div>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            All Categories
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group"
            >
              <Card
                className={`h-full transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md ${accent.borderHover}`}
              >
                <CardContent className="flex h-full flex-col justify-between p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                    >
                      <ToolIcon slug={tool.slug} className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-semibold">{tool.name}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
                    Launch tool{" "}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <section className="mt-14 border-t pt-8">
          <h2 className="mb-4 text-lg font-semibold">Other Categories</h2>
          <div className="flex flex-wrap gap-2">
            {TOOL_CATEGORIES.filter((c) => c.slug !== category.slug).map(
              (other) => (
                <Link
                  key={other.slug}
                  href={`/categories/${other.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <CategoryIcon
                    iconName={other.iconName}
                    className="h-3.5 w-3.5"
                  />
                  {other.name}
                </Link>
              )
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
