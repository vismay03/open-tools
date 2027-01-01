import type { Metadata } from "next";

export const SITE_NAME = "OpenTools";
export const SITE_DEFAULT_TITLE =
  "OpenTools — Free Browser-Only Developer, PDF, Design & Business Tools";
export const SITE_DESCRIPTION =
  "68 fast, free, privacy-first online tools for developers, APIs, PDFs, design, images, text, and business finance. Everything runs 100% locally in your browser with zero server uploads.";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return normalizedPath === "/" ? base : `${base}${normalizedPath}`;
}

export interface BuildMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImagePath?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  ogImagePath,
}: BuildMetadataInput): Metadata {
  const imageUrl = ogImagePath ?? "/opengraph-image";

  return {
    title,
    description,
    keywords: Array.from(
      new Set([
        "browser tools",
        "client-side utilities",
        "privacy-first tools",
        "free online tools",
        ...keywords,
      ])
    ),
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
