import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { TOOL_CATEGORIES, getToolsByCategory } from "@workspace/tool-registry";

import { CategoryIcon } from "@/components/category-icon";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CATEGORY_ACCENTS, ToolIcon } from "@/components/tool-icon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Categories",
  description: "Explore browser-only tools organized by category.",
};

export default function CategoriesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="container mx-auto flex-1 px-4 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="mt-2 text-muted-foreground">
            Explore our collection of client-side utilities by category.
          </p>
        </div>

        <div className="space-y-12">
          {TOOL_CATEGORIES.map((category) => {
            const categoryTools = getToolsByCategory(category.slug);
            const accent = CATEGORY_ACCENTS[category.slug];

            return (
              <section key={category.slug} id={category.slug} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${accent.iconBg}`}
                    >
                      <CategoryIcon
                        iconName={category.iconName}
                        className="h-5 w-5"
                      />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold">{category.name}</h2>
                      <p className="text-xs text-muted-foreground">
                        {category.description}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{categoryTools.length} tools</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryTools.map((tool) => (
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
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${accent.iconBg}`}
                            >
                              <ToolIcon slug={tool.slug} className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className="font-semibold">{tool.name}</h3>
                              <p className="mt-1 text-sm text-muted-foreground">
                                {tool.description}
                              </p>
                            </div>
                          </div>
                          <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
                            Open tool{" "}
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
