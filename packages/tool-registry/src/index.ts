export type ToolCategorySlug =
  | "developer-tools"
  | "pdf-tools"
  | "image-tools"
  | "text-tools"
  | "other-utilities";

export interface ToolCategory {
  slug: ToolCategorySlug;
  name: string;
  description: string;
  iconName: "Code2" | "FileStack" | "Image" | "FileText" | "Wrench";
}

export interface ToolDefinition {
  slug: string;
  name: string;
  description: string;
  category: ToolCategorySlug;
  popular?: boolean;
  published: boolean;
  browserOnly: true;
  keywords: string[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    slug: "developer-tools",
    name: "Developer Tools",
    description: "Tools for developers",
    iconName: "Code2",
  },
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    description: "Merge, split, rotate, and build PDFs locally",
    iconName: "FileStack",
  },
  {
    slug: "image-tools",
    name: "Image Tools",
    description: "Edit and optimize images",
    iconName: "Image",
  },
  {
    slug: "text-tools",
    name: "Text Tools",
    description: "Format and transform text",
    iconName: "FileText",
  },
  {
    slug: "other-utilities",
    name: "Other Utilities",
    description: "Useful everyday tools",
    iconName: "Wrench",
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    description: "Format and validate JSON",
    category: "developer-tools",
    popular: true,
    published: true,
    browserOnly: true,
    keywords: ["json", "format", "pretty", "minify", "validate", "lint"],
  },
  {
    slug: "json-to-typescript",
    name: "JSON to TypeScript",
    description: "Convert JSON into TypeScript types",
    category: "developer-tools",
    popular: true,
    published: true,
    browserOnly: true,
    keywords: ["json", "typescript", "interface", "type", "codegen"],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    description: "Decode JWT tokens easily",
    category: "developer-tools",
    popular: true,
    published: true,
    browserOnly: true,
    keywords: ["jwt", "token", "decode", "auth", "claims", "hmac"],
  },
  {
    slug: "base64-encoder",
    name: "Base64 Encoder",
    description: "Encode and decode Base64",
    category: "developer-tools",
    popular: true,
    published: true,
    browserOnly: true,
    keywords: ["base64", "encode", "decode", "utf8", "file", "data url"],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    description: "Test regular expressions, capture groups, and replacements",
    category: "developer-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["regex", "regexp", "pattern", "match", "replace", "groups"],
  },
  {
    slug: "url-encoder-parser",
    name: "URL Encoder & Parser",
    description: "Parse URL components, edit query params, and encode strings",
    category: "developer-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["url", "uri", "encode", "decode", "query", "params", "search"],
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    description: "Compute SHA-1, SHA-256, SHA-384, and SHA-512 hashes locally",
    category: "developer-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["hash", "sha256", "sha512", "sha1", "checksum", "digest", "crypto"],
  },
  {
    slug: "cron-parser",
    name: "Cron Expression Parser",
    description: "Explain cron schedules in plain English and preview next run times",
    category: "developer-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["cron", "schedule", "crontab", "interval", "next run", "timer"],
  },
  {
    slug: "csv-json-converter",
    name: "CSV ↔ JSON Converter",
    description: "Convert between CSV spreadsheets and JSON arrays in your browser",
    category: "developer-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["csv", "json", "tsv", "spreadsheet", "table", "convert"],
  },
  {
    slug: "pdf-merge",
    name: "Merge PDFs",
    description: "Combine multiple PDF documents in any order locally",
    category: "pdf-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["pdf", "merge", "combine", "join", "document"],
  },
  {
    slug: "pdf-split",
    name: "Split & Extract PDF",
    description: "Extract page ranges or split a PDF into individual pages",
    category: "pdf-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["pdf", "split", "extract", "pages", "range"],
  },
  {
    slug: "pdf-rotate-reorder",
    name: "Rotate & Reorder PDF",
    description: "Rotate, reorder, or remove pages from a PDF document",
    category: "pdf-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["pdf", "rotate", "reorder", "delete pages", "organize"],
  },
  {
    slug: "images-to-pdf",
    name: "Images to PDF",
    description: "Convert PNG, JPEG, and WebP images into a multi-page PDF",
    category: "pdf-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["pdf", "image", "png", "jpeg", "webp", "convert"],
  },
  {
    slug: "pdf-metadata-watermark",
    name: "PDF Metadata & Watermark",
    description: "Inspect or edit PDF metadata and stamp diagonal text watermarks",
    category: "pdf-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["pdf", "metadata", "title", "author", "watermark", "stamp"],
  },
  {
    slug: "image-compressor",
    name: "Image Compressor & Resizer",
    description: "Compress, resize, and convert images locally",
    category: "image-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["image", "compress", "resize", "webp", "png", "jpeg", "canvas"],
  },
  {
    slug: "image-editor",
    name: "Image Rotate, Flip & Filters",
    description: "Rotate, flip, grayscale, and adjust image brightness/contrast locally",
    category: "image-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["image", "rotate", "flip", "filter", "brightness", "contrast", "grayscale"],
  },
  {
    slug: "svg-converter",
    name: "SVG to PNG Converter",
    description: "Preview SVG code and export scaled PNG, WebP, or JPEG images",
    category: "image-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["svg", "png", "webp", "convert", "rasterize", "vector", "canvas"],
  },
  {
    slug: "color-contrast-checker",
    name: "Color & Contrast Checker",
    description: "Convert HEX/RGB/HSL colors and check WCAG contrast ratios",
    category: "image-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["color", "hex", "rgb", "hsl", "wcag", "contrast", "accessibility"],
  },
  {
    slug: "text-utilities",
    name: "Text Case & Word Counter",
    description: "Count words, characters, and transform text cases",
    category: "text-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["text", "word count", "character count", "case", "camelCase", "snake_case"],
  },
  {
    slug: "text-diff",
    name: "Text Diff Checker",
    description: "Compare two texts side-by-side or inline to spot differences",
    category: "text-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["diff", "compare", "text", "lines", "merge", "changes"],
  },
  {
    slug: "markdown-previewer",
    name: "Markdown Previewer",
    description: "Write Markdown with live HTML preview and clean HTML export",
    category: "text-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["markdown", "md", "html", "preview", "editor", "export"],
  },
  {
    slug: "lorem-dummy-generator",
    name: "Lorem & Mock Data Generator",
    description: "Generate placeholder paragraphs or structured JSON/CSV mock datasets",
    category: "text-tools",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["lorem", "ipsum", "placeholder", "mock", "dummy", "fake data", "json"],
  },
  {
    slug: "uuid-password-generator",
    name: "UUID & Password Generator",
    description: "Generate cryptographically secure UUIDs and passwords",
    category: "other-utilities",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["uuid", "guid", "password", "crypto", "random", "security"],
  },
  {
    slug: "timestamp-converter",
    name: "Timestamp & Timezone Converter",
    description: "Convert Unix timestamps, ISO dates, and global timezones",
    category: "other-utilities",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["timestamp", "unix", "epoch", "date", "iso", "timezone", "utc"],
  },
  {
    slug: "base-converter",
    name: "Number Base Converter",
    description: "Convert BigInt values across Binary, Octal, Decimal, and Hexadecimal",
    category: "other-utilities",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["binary", "hex", "octal", "decimal", "radix", "bitwise", "base"],
  },
  {
    slug: "unit-converter",
    name: "Unit & Data Size Converter",
    description: "Convert bytes/KiB/MB/GB, length, weight, temperature, and speed",
    category: "other-utilities",
    popular: false,
    published: true,
    browserOnly: true,
    keywords: ["unit", "bytes", "mb", "gb", "kib", "temperature", "length", "weight"],
  },
];

export function getPublishedTools(): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.published);
}

export function getPopularTools(): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.published && tool.popular);
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.published && tool.slug === slug);
}

export function getToolsByCategory(category: ToolCategorySlug): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.published && tool.category === category);
}

export function getCategoryBySlug(slug: string): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((cat) => cat.slug === slug);
}

export function searchTools(query: string): ToolDefinition[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return getPublishedTools();
  }

  return getPublishedTools().filter((tool) => {
    const haystack = [
      tool.name,
      tool.description,
      tool.slug,
      tool.category,
      ...tool.keywords,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}
