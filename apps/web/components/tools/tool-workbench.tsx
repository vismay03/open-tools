"use client";

import { ApiDocGeneratorTool } from "@/components/tools/api-doc-generator-tool";
import { ApiResponseComparisonTool } from "@/components/tools/api-response-comparison-tool";
import { Base64Tool } from "@/components/tools/base64-tool";
import { BaseConverterTool } from "@/components/tools/base-converter-tool";
import {
  BreakEvenCalculatorTool,
  CommissionCalculatorTool,
  ConversionRateCalculatorTool,
  CtrCalculatorTool,
  MarkupCalculatorTool,
  ProfitMarginCalculatorTool,
  RevenueCalculatorTool,
  RoasCalculatorTool,
  RoiCalculatorTool,
  SalaryConverterTool,
} from "@/components/tools/business-calculators-tool";
import { BusinessDocBuilder } from "@/components/tools/business-doc-builder";
import { CodeSnapTool } from "@/components/tools/code-snap-tool";
import { ColorContrastTool } from "@/components/tools/color-contrast-tool";
import { CronParserTool } from "@/components/tools/cron-parser-tool";
import { CssDesignStudioTool } from "@/components/tools/css-design-studio-tool";
import { CsvJsonTool } from "@/components/tools/csv-json-tool";
import {
  ColorPickerTool,
  PaletteGeneratorTool,
} from "@/components/tools/design-color-tools";
import {
  BorderRadiusTool,
  GlassmorphismGeneratorTool,
  GradientGeneratorTool,
  ShadowGeneratorTool,
  TextShadowGeneratorTool,
} from "@/components/tools/design-css-generators";
import {
  SvgInspectorTool,
  SvgOptimizerTool,
  SvgViewerTool,
} from "@/components/tools/design-svg-tools";
import {
  FontPairingTool,
  FontPreviewTool,
  SpacingCalculatorTool,
  TypeScaleTool,
} from "@/components/tools/design-typography-spacing";
import { EnvironmentManagerTool } from "@/components/tools/environment-manager-tool";
import { FaviconGeneratorTool } from "@/components/tools/favicon-generator-tool";
import { HashGeneratorTool } from "@/components/tools/hash-generator-tool";
import { HttpRequestBuilderTool } from "@/components/tools/http-request-builder-tool";
import { ImageCompressorTool } from "@/components/tools/image-compressor-tool";
import { ImageEditorTool } from "@/components/tools/image-editor-tool";
import { ImagesToPdfTool } from "@/components/tools/images-to-pdf-tool";
import { JsonFormatterTool } from "@/components/tools/json-formatter-tool";
import { JsonToTypescriptTool } from "@/components/tools/json-to-typescript-tool";
import { JwtDecoderTool } from "@/components/tools/jwt-decoder-tool";
import { JwtInspectorTool } from "@/components/tools/jwt-inspector-tool";
import { LoremDummyTool } from "@/components/tools/lorem-dummy-tool";
import { MarkdownPreviewerTool } from "@/components/tools/markdown-previewer-tool";
import { OgCardMakerTool } from "@/components/tools/og-card-maker-tool";
import { OpenApiExplorerTool } from "@/components/tools/openapi-explorer-tool";
import { PdfInvoiceTool } from "@/components/tools/pdf-invoice-tool";
import { PdfMergeTool } from "@/components/tools/pdf-merge-tool";
import { PdfMetadataWatermarkTool } from "@/components/tools/pdf-metadata-watermark-tool";
import { PdfRotateReorderTool } from "@/components/tools/pdf-rotate-reorder-tool";
import { PdfSplitTool } from "@/components/tools/pdf-split-tool";
import { PiiRedactorTool } from "@/components/tools/pii-redactor-tool";
import { RegexTesterTool } from "@/components/tools/regex-tester-tool";
import { SvgConverterTool } from "@/components/tools/svg-converter-tool";
import { TextDiffTool } from "@/components/tools/text-diff-tool";
import { TextUtilitiesTool } from "@/components/tools/text-utilities-tool";
import { TimestampConverterTool } from "@/components/tools/timestamp-converter-tool";
import { UnitConverterTool } from "@/components/tools/unit-converter-tool";
import { UrlEncoderParserTool } from "@/components/tools/url-tools-tool";
import { UuidPasswordTool } from "@/components/tools/uuid-password-tool";
import { ZipArchiveTool } from "@/components/tools/zip-archive-tool";

export function ToolWorkbench({ slug }: { slug: string }) {
  switch (slug) {
    case "json-formatter":
      return <JsonFormatterTool />;
    case "json-to-typescript":
      return <JsonToTypescriptTool />;
    case "jwt-decoder":
      return <JwtDecoderTool />;
    case "base64-encoder":
      return <Base64Tool />;
    case "regex-tester":
      return <RegexTesterTool />;
    case "url-encoder-parser":
      return <UrlEncoderParserTool />;
    case "hash-generator":
      return <HashGeneratorTool />;
    case "cron-parser":
      return <CronParserTool />;
    case "csv-json-converter":
      return <CsvJsonTool />;
    case "css-design-studio":
      return <CssDesignStudioTool />;
    case "code-snap":
      return <CodeSnapTool />;
    case "http-request-builder":
      return <HttpRequestBuilderTool />;
    case "api-response-comparison":
      return <ApiResponseComparisonTool />;
    case "jwt-inspector":
      return <JwtInspectorTool />;
    case "openapi-explorer":
      return <OpenApiExplorerTool />;
    case "environment-manager":
      return <EnvironmentManagerTool />;
    case "api-doc-generator":
      return <ApiDocGeneratorTool />;
    case "pdf-merge":
      return <PdfMergeTool />;
    case "pdf-split":
      return <PdfSplitTool />;
    case "pdf-rotate-reorder":
      return <PdfRotateReorderTool />;
    case "images-to-pdf":
      return <ImagesToPdfTool />;
    case "pdf-metadata-watermark":
      return <PdfMetadataWatermarkTool />;
    case "pdf-invoice-generator":
      return <PdfInvoiceTool />;
    case "receipt-generator":
      return <BusinessDocBuilder kind="receipt" />;
    case "quote-generator":
      return <BusinessDocBuilder kind="quote" />;
    case "simple-bill-generator":
      return <BusinessDocBuilder kind="bill" />;
    case "expense-report-generator":
      return <BusinessDocBuilder kind="expense" />;
    case "packing-slip-generator":
      return <BusinessDocBuilder kind="packing-slip" />;
    case "profit-margin-calculator":
      return <ProfitMarginCalculatorTool />;
    case "markup-calculator":
      return <MarkupCalculatorTool />;
    case "break-even-calculator":
      return <BreakEvenCalculatorTool />;
    case "revenue-calculator":
      return <RevenueCalculatorTool />;
    case "commission-calculator":
      return <CommissionCalculatorTool />;
    case "salary-converter":
      return <SalaryConverterTool />;
    case "roi-calculator":
      return <RoiCalculatorTool />;
    case "roas-calculator":
      return <RoasCalculatorTool />;
    case "conversion-rate-calculator":
      return <ConversionRateCalculatorTool />;
    case "ctr-calculator":
      return <CtrCalculatorTool />;
    case "image-compressor":
      return <ImageCompressorTool />;
    case "image-editor":
      return <ImageEditorTool />;
    case "svg-converter":
      return <SvgConverterTool />;
    case "color-contrast-checker":
      return <ColorContrastTool />;
    case "color-picker":
      return <ColorPickerTool />;
    case "palette-generator":
      return <PaletteGeneratorTool />;
    case "gradient-generator":
      return <GradientGeneratorTool />;
    case "shadow-generator":
      return <ShadowGeneratorTool />;
    case "border-radius-generator":
      return <BorderRadiusTool />;
    case "type-scale-generator":
      return <TypeScaleTool />;
    case "font-pairing":
      return <FontPairingTool />;
    case "font-preview":
      return <FontPreviewTool />;
    case "svg-viewer":
      return <SvgViewerTool />;
    case "svg-optimizer":
      return <SvgOptimizerTool />;
    case "svg-inspector":
      return <SvgInspectorTool />;
    case "spacing-calculator":
      return <SpacingCalculatorTool />;
    case "text-shadow-generator":
      return <TextShadowGeneratorTool />;
    case "glassmorphism-generator":
      return <GlassmorphismGeneratorTool />;
    case "favicon-generator":
      return <FaviconGeneratorTool />;
    case "og-card-maker":
      return <OgCardMakerTool />;
    case "text-utilities":
      return <TextUtilitiesTool />;
    case "text-diff":
      return <TextDiffTool />;
    case "markdown-previewer":
      return <MarkdownPreviewerTool />;
    case "lorem-dummy-generator":
      return <LoremDummyTool />;
    case "pii-redactor":
      return <PiiRedactorTool />;
    case "uuid-password-generator":
      return <UuidPasswordTool />;
    case "timestamp-converter":
      return <TimestampConverterTool />;
    case "base-converter":
      return <BaseConverterTool />;
    case "unit-converter":
      return <UnitConverterTool />;
    case "zip-archive-tool":
      return <ZipArchiveTool />;
    default:
      return null;
  }
}
