import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import {
  TOOL_CATEGORIES,
  getCategoryBySlug,
  getPublishedTools,
  getToolBySlug,
  getToolsByCategory,
} from "@workspace/tool-registry";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { ToolWorkbench } from "@/components/tools/tool-workbench";
import { Badge } from "@/components/ui/badge";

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
  return {
    title: tool.name,
    description: `${tool.description} — runs 100% locally in your browser.`,
  };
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

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <div className="container mx-auto flex flex-1 gap-8 px-4 py-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 space-y-5 rounded-2xl border bg-card/60 p-4">
            {TOOL_CATEGORIES.map((cat) => {
              const items = getToolsByCategory(cat.slug);
              return (
                <div key={cat.slug} className="space-y-1.5">
                  <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {cat.name}
                  </div>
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
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Tools
              </Link>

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
                      <Link href={`/tools?category=${category.slug}`}>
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

            <Badge
              variant="outline"
              className="self-start border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-700 dark:text-emerald-300 sm:self-center"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Runs locally in browser
            </Badge>
          </div>

          <ToolWorkbench slug={tool.slug} />
        </main>
      </div>

      <SiteFooter />
    </div>
  );
}
