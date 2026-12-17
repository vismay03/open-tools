"use client";

import { Base64Tool } from "@/components/tools/base64-tool";
import { BaseConverterTool } from "@/components/tools/base-converter-tool";
import { ColorContrastTool } from "@/components/tools/color-contrast-tool";
import { CronParserTool } from "@/components/tools/cron-parser-tool";
import { CsvJsonTool } from "@/components/tools/csv-json-tool";
import { HashGeneratorTool } from "@/components/tools/hash-generator-tool";
import { ImageCompressorTool } from "@/components/tools/image-compressor-tool";
import { ImageEditorTool } from "@/components/tools/image-editor-tool";
import { ImagesToPdfTool } from "@/components/tools/images-to-pdf-tool";
import { JsonFormatterTool } from "@/components/tools/json-formatter-tool";
import { JsonToTypescriptTool } from "@/components/tools/json-to-typescript-tool";
import { JwtDecoderTool } from "@/components/tools/jwt-decoder-tool";
import { LoremDummyTool } from "@/components/tools/lorem-dummy-tool";
import { MarkdownPreviewerTool } from "@/components/tools/markdown-previewer-tool";
import { PdfMergeTool } from "@/components/tools/pdf-merge-tool";
import { PdfMetadataWatermarkTool } from "@/components/tools/pdf-metadata-watermark-tool";
import { PdfRotateReorderTool } from "@/components/tools/pdf-rotate-reorder-tool";
import { PdfSplitTool } from "@/components/tools/pdf-split-tool";
import { RegexTesterTool } from "@/components/tools/regex-tester-tool";
import { SvgConverterTool } from "@/components/tools/svg-converter-tool";
import { TextDiffTool } from "@/components/tools/text-diff-tool";
import { TextUtilitiesTool } from "@/components/tools/text-utilities-tool";
import { TimestampConverterTool } from "@/components/tools/timestamp-converter-tool";
import { UnitConverterTool } from "@/components/tools/unit-converter-tool";
import { UrlEncoderParserTool } from "@/components/tools/url-tools-tool";
import { UuidPasswordTool } from "@/components/tools/uuid-password-tool";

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
    case "image-compressor":
      return <ImageCompressorTool />;
    case "image-editor":
      return <ImageEditorTool />;
    case "svg-converter":
      return <SvgConverterTool />;
    case "color-contrast-checker":
      return <ColorContrastTool />;
    case "text-utilities":
      return <TextUtilitiesTool />;
    case "text-diff":
      return <TextDiffTool />;
    case "markdown-previewer":
      return <MarkdownPreviewerTool />;
    case "lorem-dummy-generator":
      return <LoremDummyTool />;
    case "uuid-password-generator":
      return <UuidPasswordTool />;
    case "timestamp-converter":
      return <TimestampConverterTool />;
    case "base-converter":
      return <BaseConverterTool />;
    case "unit-converter":
      return <UnitConverterTool />;
    default:
      return null;
  }
}
