import type { MetadataRoute } from "next";
import { TOOL_CATEGORIES, getPublishedTools } from "@workspace/tool-registry";

import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2027-01-01T00:00:00.000Z");

  const categoryUrls: MetadataRoute.Sitemap = TOOL_CATEGORIES.map(
    (category) => ({
      url: absoluteUrl(`/categories/${category.slug}`),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    })
  );

  const toolUrls: MetadataRoute.Sitemap = getPublishedTools().map((tool) => ({
    url: absoluteUrl(`/tools/${tool.slug}`),
    lastModified,
    changeFrequency: "monthly",
    priority: tool.popular ? 0.9 : 0.8,
  }));

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/tools"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: absoluteUrl("/categories"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: absoluteUrl("/about"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...categoryUrls,
    ...toolUrls,
  ];
}
