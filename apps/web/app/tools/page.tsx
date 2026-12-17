import { Suspense } from "react";
import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ToolsDirectory } from "@/components/tools-directory";

export const metadata: Metadata = {
  title: "All Browser Tools",
  description:
    "Browse all privacy-first developer, image, text, and everyday utilities that run locally in your browser.",
};

export default function ToolsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="container mx-auto flex-1 px-4 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">All Tools</h1>
          <p className="mt-2 text-muted-foreground">
            Every tool runs directly in your browser using client-side Web APIs.
          </p>
        </div>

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
