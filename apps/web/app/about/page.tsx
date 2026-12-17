import Link from "next/link";
import type { Metadata } from "next";
import { Cpu, Lock, Zap } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About",
  description: "Learn how ToolPlatform runs all utilities 100% locally in your browser.",
};

const pillars = [
  {
    icon: Lock,
    title: "Zero Server Uploads",
    description:
      "JSON payloads, JWT tokens, Base64 strings, and images are processed strictly in browser memory. Nothing is transmitted to an external API.",
  },
  {
    icon: Zap,
    title: "Instant Execution",
    description:
      "Because computation happens directly in your browser tab, formatting, type generation, encoding, and canvas resizing happen instantaneously.",
  },
  {
    icon: Cpu,
    title: "Standard Web APIs",
    description:
      "Built on native browser primitives including Web Crypto (crypto.subtle & crypto.randomUUID), TextEncoder/TextDecoder, FileReader, and HTML5 Canvas.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="container mx-auto flex-1 px-4 py-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight">
            Built to run 100% in your browser
          </h1>
          <p className="mt-4 text-muted-foreground">
            ToolPlatform is a privacy-first suite of developer, image, text, and
            everyday utilities. Every tool is implemented as client-side JavaScript
            so sensitive tokens, schemas, and files stay on your machine.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title}>
                <CardContent className="p-6">
                  <Icon className="h-7 w-7 text-primary" />
                  <h2 className="mt-4 text-lg font-semibold">{pillar.title}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {pillar.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-10">
          <Link href="/tools" className={buttonVariants({ size: "lg" })}>
            Browse All Tools
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
