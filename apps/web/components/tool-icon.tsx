import {
  ALargeSmall,
  AppWindow,
  BadgeDollarSign,
  BarChart3,
  Binary,
  Blend,
  Braces,
  Briefcase,
  Calculator,
  CalendarClock,
  Camera,
  CaseSensitive,
  ClipboardCheck,
  Clock,
  Contrast,
  DollarSign,
  Droplet,
  Eye,
  EyeOff,
  FileArchive,
  FileBadge2,
  FileCheck2,
  FileCode2,
  FileImage,
  FilePlus2,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitCompareArrows,
  Globe,
  ImageDown,
  KeyRound,
  Layers,
  LayoutTemplate,
  Link2,
  ListPlus,
  Megaphone,
  MousePointerClick,
  PackageCheck,
  Palette,
  Pipette,
  Receipt,
  Regex,
  RotateCw,
  Ruler,
  Scale,
  Scissors,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  SquareRoundCorner,
  SwatchBook,
  Target,
  Terminal,
  TrendingUp,
  Type,
  Variable,
  Wallet,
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
  "api-tools": {
    badge:
      "bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-300",
    iconBg:
      "bg-cyan-500/10 text-cyan-700 ring-cyan-500/20 dark:bg-cyan-400/15 dark:text-cyan-300",
    borderHover: "hover:border-cyan-500/40",
  },
  "pdf-tools": {
    badge:
      "bg-rose-500/10 text-rose-600 dark:bg-rose-400/15 dark:text-rose-300",
    iconBg:
      "bg-rose-500/10 text-rose-600 ring-rose-500/20 dark:bg-rose-400/15 dark:text-rose-300",
    borderHover: "hover:border-rose-500/40",
  },
  "business-tools": {
    badge:
      "bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
    iconBg:
      "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:bg-sky-400/15 dark:text-sky-300",
    borderHover: "hover:border-sky-500/40",
  },
  "design-tools": {
    badge:
      "bg-fuchsia-500/10 text-fuchsia-700 dark:bg-fuchsia-400/15 dark:text-fuchsia-300",
    iconBg:
      "bg-fuchsia-500/10 text-fuchsia-700 ring-fuchsia-500/20 dark:bg-fuchsia-400/15 dark:text-fuchsia-300",
    borderHover: "hover:border-fuchsia-500/40",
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
    case "css-design-studio":
      return <Palette className={className} />;
    case "code-snap":
      return <Camera className={className} />;
    case "http-request-builder":
      return <Globe className={className} />;
    case "api-response-comparison":
      return <GitCompareArrows className={className} />;
    case "jwt-inspector":
      return <KeyRound className={className} />;
    case "openapi-explorer":
      return <Terminal className={className} />;
    case "environment-manager":
      return <Variable className={className} />;
    case "api-doc-generator":
      return <FileText className={className} />;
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
    case "pdf-invoice-generator":
      return <Receipt className={className} />;
    case "receipt-generator":
      return <ClipboardCheck className={className} />;
    case "quote-generator":
      return <FileCheck2 className={className} />;
    case "simple-bill-generator":
      return <Wallet className={className} />;
    case "expense-report-generator":
      return <Briefcase className={className} />;
    case "packing-slip-generator":
      return <PackageCheck className={className} />;
    case "profit-margin-calculator":
      return <Calculator className={className} />;
    case "markup-calculator":
      return <BadgeDollarSign className={className} />;
    case "break-even-calculator":
      return <BarChart3 className={className} />;
    case "revenue-calculator":
      return <TrendingUp className={className} />;
    case "commission-calculator":
      return <DollarSign className={className} />;
    case "salary-converter":
      return <Clock className={className} />;
    case "roi-calculator":
      return <TrendingUp className={className} />;
    case "roas-calculator":
      return <Megaphone className={className} />;
    case "conversion-rate-calculator":
      return <Target className={className} />;
    case "ctr-calculator":
      return <MousePointerClick className={className} />;
    case "image-compressor":
      return <ImageDown className={className} />;
    case "image-editor":
      return <SlidersHorizontal className={className} />;
    case "svg-converter":
      return <Shapes className={className} />;
    case "color-contrast-checker":
      return <Contrast className={className} />;
    case "color-picker":
      return <Pipette className={className} />;
    case "palette-generator":
      return <SwatchBook className={className} />;
    case "gradient-generator":
      return <Blend className={className} />;
    case "shadow-generator":
      return <Layers className={className} />;
    case "border-radius-generator":
      return <SquareRoundCorner className={className} />;
    case "type-scale-generator":
      return <ALargeSmall className={className} />;
    case "font-pairing":
      return <Type className={className} />;
    case "font-preview":
      return <CaseSensitive className={className} />;
    case "svg-viewer":
      return <Eye className={className} />;
    case "svg-optimizer":
      return <Sparkles className={className} />;
    case "svg-inspector":
      return <FileSearch className={className} />;
    case "spacing-calculator":
      return <Ruler className={className} />;
    case "text-shadow-generator":
      return <Type className={className} />;
    case "glassmorphism-generator":
      return <Droplet className={className} />;
    case "favicon-generator":
      return <AppWindow className={className} />;
    case "og-card-maker":
      return <LayoutTemplate className={className} />;
    case "text-utilities":
      return <CaseSensitive className={className} />;
    case "text-diff":
      return <GitCompareArrows className={className} />;
    case "markdown-previewer":
      return <FileText className={className} />;
    case "lorem-dummy-generator":
      return <ListPlus className={className} />;
    case "pii-redactor":
      return <EyeOff className={className} />;
    case "uuid-password-generator":
      return <ShieldCheck className={className} />;
    case "timestamp-converter":
      return <Clock className={className} />;
    case "base-converter":
      return <Calculator className={className} />;
    case "unit-converter":
      return <Scale className={className} />;
    case "zip-archive-tool":
      return <FileArchive className={className} />;
    default:
      return <Wrench className={className} />;
  }
}
