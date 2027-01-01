import Link from "next/link";
import type { Metadata } from "next";
import { Cpu, Lock, Zap } from "lucide-react";

import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About ToolPlatform — Privacy-First Browser Architecture",
  description:
    "Learn how ToolPlatform runs all developer, PDF, design, image, and business utilities 100% locally in your browser with zero server uploads.",
  path: "/about",
  keywords: ["client-side privacy", "zero upload tools", "browser web apis"],
});

const pillars = [
  {
    icon: Lock,
    title: "Zero Server Uploads",
    description:
      "JSON payloads, JWT tokens, PDFs, Base64 strings, and images are processed strictly in browser memory. Nothing is transmitted to an external API.",
  },
  {
    icon: Zap,
    title: "Instant Execution",
    description:
      "Because computation happens directly in your browser tab, formatting, type generation, encoding, PDF merging, and canvas resizing happen instantaneously.",
  },
  {
    icon: Cpu,
    title: "Standard Web APIs",
    description:
      "Built on native browser primitives including Web Crypto (crypto.subtle & crypto.randomUUID), TextEncoder/TextDecoder, FileReader, CompressionStream, and HTML5 Canvas.",
  },
];

const faqs = [
  {
    q: "Are my files or sensitive tokens uploaded to a server?",
    a: "No. Every tool on ToolPlatform executes locally in your browser tab using JavaScript and native Web APIs. Your files, JSON payloads, and JWTs never leave your device.",
  },
  {
    q: "Do I need an account or subscription to use the tools?",
    a: "No sign-up, login, or paywall is required. Favorites and recently used tools are stored locally in your browser via localStorage.",
  },
  {
    q: "Can these tools work offline?",
    a: "Once a tool page is loaded in your browser, all processing logic runs completely client-side without requiring backend API requests.",
  },
];

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: "About ToolPlatform",
        url: absoluteUrl("/about"),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={jsonLd} />
      <SiteHeader />

      <main className="container mx-auto flex-1 px-4 py-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight">
            Built to run 100% in your browser
          </h1>
          <p className="mt-4 text-muted-foreground">
            ToolPlatform is a privacy-first suite of developer, PDF, business,
            design, image, text, and everyday utilities. Every tool is implemented
            as client-side JavaScript so sensitive tokens, schemas, and files
            stay on your machine.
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

        <section className="mt-14 max-w-3xl space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <Card key={faq.q}>
                <CardContent className="p-5">
                  <h3 className="font-semibold">{faq.q}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {faq.a}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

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
