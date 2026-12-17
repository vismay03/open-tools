import {
  Binary,
  Braces,
  Calculator,
  CalendarClock,
  CaseSensitive,
  Clock,
  Contrast,
  FileBadge2,
  FileCode2,
  FileImage,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitCompareArrows,
  ImageDown,
  KeyRound,
  Link2,
  ListPlus,
  Regex,
  RotateCw,
  Scale,
  Scissors,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import type { ToolCategorySlug } from "@workspace/tool-registry";

export const CATEGORY_ACCENTS: Record<
  ToolCategorySlug,
  { badge: string; iconBg: string; borderHover: string }
> = {
  "developer-tools": {
    badge:
      "bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300",
    iconBg:
      "bg-indigo-500/10 text-indigo-600 ring-indigo-500/20 dark:bg-indigo-400/15 dark:text-indigo-300",
    borderHover: "hover:border-indigo-500/40",
  },
  "pdf-tools": {
    badge:
      "bg-rose-500/10 text-rose-600 dark:bg-rose-400/15 dark:text-rose-300",
    iconBg:
      "bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300",
    borderHover: "hover:border-rose-500/40",
  },
  "image-tools": {
    badge:
      "bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300",
    iconBg:
      "bg-violet-500/10 text-violet-600 ring-violet-500/20 dark:bg-violet-400/15 dark:text-violet-300",
    borderHover: "hover:border-violet-500/40",
  },
  "text-tools": {
    badge:
      "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300",
    iconBg:
      "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:bg-emerald-400/15 dark:text-emerald-300",
    borderHover: "hover:border-emerald-500/40",
  },
  "other-utilities": {
    badge:
      "bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
    iconBg:
      "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:bg-amber-400/15 dark:text-amber-300",
    borderHover: "hover:border-amber-500/40",
  },
};

export function ToolIcon({
  slug,
  className = "h-5 w-5",
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case "json-formatter":
      return <Braces className={className} />;
    case "json-to-typescript":
      return <FileCode2 className={className} />;
    case "jwt-decoder":
      return <KeyRound className={className} />;
    case "base64-encoder":
      return <Binary className={className} />;
    case "regex-tester":
      return <Regex className={className} />;
    case "url-encoder-parser":
      return <Link2 className={className} />;
    case "hash-generator":
      return <Fingerprint className={className} />;
    case "cron-parser":
      return <CalendarClock className={className} />;
    case "csv-json-converter":
      return <FileSpreadsheet className={className} />;
    case "pdf-merge":
      return <FilePlus2 className={className} />;
    case "pdf-split":
      return <Scissors className={className} />;
    case "pdf-rotate-reorder":
      return <RotateCw className={className} />;
    case "images-to-pdf":
      return <FileImage className={className} />;
    case "pdf-metadata-watermark":
      return <FileBadge2 className={className} />;
    case "image-compressor":
      return <ImageDown className={className} />;
    case "image-editor":
      return <SlidersHorizontal className={className} />;
    case "svg-converter":
      return <Shapes className={className} />;
    case "color-contrast-checker":
      return <Contrast className={className} />;
    case "text-utilities":
      return <CaseSensitive className={className} />;
    case "text-diff":
      return <GitCompareArrows className={className} />;
    case "markdown-previewer":
      return <FileText className={className} />;
    case "lorem-dummy-generator":
      return <ListPlus className={className} />;
    case "uuid-password-generator":
      return <ShieldCheck className={className} />;
    case "timestamp-converter":
      return <Clock className={className} />;
    case "base-converter":
      return <Calculator className={className} />;
    case "unit-converter":
      return <Scale className={className} />;
    default:
      return <Wrench className={className} />;
  }
}
