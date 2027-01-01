import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublishedTools } from "@workspace/tool-registry";

import { JsonLd } from "@/components/json-ld";
import { RecentFavoritesStrip } from "@/components/recent-favorites-strip";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ToolsDirectory } from "@/components/tools-directory";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";

const totalTools = getPublishedTools().length;

export const metadata: Metadata = buildPageMetadata({
  title: `All ${totalTools} Browser Tools`,
  description: `Browse and search all ${totalTools} privacy-first developer, PDF, business, design, image, and text utilities that run 100% locally in your browser.`,
  path: "/tools",
  keywords: ["all online tools", "free web utilities", "developer directory"],
});

export default function ToolsPage() {
  const tools = getPublishedTools();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "All Browser Tools",
        url: absoluteUrl("/tools"),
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
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "All Tools", item: absoluteUrl("/tools") },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={jsonLd} />
      <SiteHeader />

      <main className="container mx-auto flex-1 px-4 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            All Tools ({tools.length})
          </h1>
          <p className="mt-2 text-muted-foreground">
            Every tool runs directly in your browser using client-side Web APIs.
          </p>
        </div>

        <RecentFavoritesStrip />

        <Suspense
          fallback={
            <div className="py-12 text-sm text-muted-foreground">
              Loading tools...
            </div>
          }
        >
          <ToolsDirectory />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
