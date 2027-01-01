import {
  parseSvgDimensions,
  sanitizeSvgForRaster,
} from "@/lib/tools/svg-converter";

export interface SvgOptimizeOptions {
  stripComments: boolean;
  stripMetadata: boolean;
  stripEditorAttrs: boolean;
  collapseWhitespace: boolean;
}

export interface SvgOptimizeResult {
  ok: boolean;
  optimized: string;
  originalBytes: number;
  optimizedBytes: number;
  savingsPercent: number;
  error?: string;
}

export function optimizeSvgMarkup(
  svgMarkup: string,
  options: SvgOptimizeOptions
): SvgOptimizeResult {
  const trimmed = svgMarkup.trim();
  if (!trimmed) {
    return {
      ok: true,
      optimized: "",
      originalBytes: 0,
      optimizedBytes: 0,
      savingsPercent: 0,
    };
  }

  if (!/<svg[\s>]/i.test(trimmed)) {
    return {
      ok: false,
      optimized: "",
      originalBytes: new TextEncoder().encode(svgMarkup).length,
      optimizedBytes: 0,
      savingsPercent: 0,
      error: "Input does not contain an <svg> root element.",
    };
  }

  let out = trimmed;
  // Strip XML declaration and DOCTYPE
  out = out.replace(/<\?xml[\s\S]*?\?>/gi, "");
  out = out.replace(/<!DOCTYPE[\s\S]*?>/gi, "");

  if (options.stripComments) {
    out = out.replace(/<!--[\s\S]*?-->/g, "");
  }

  if (options.stripMetadata) {
    out = out.replace(/<metadata[\s\S]*?>[\s\S]*?<\/metadata>/gi, "");
    out = out.replace(/<title[\s\S]*?>[\s\S]*?<\/title>/gi, "");
    out = out.replace(/<desc[\s\S]*?>[\s\S]*?<\/desc>/gi, "");
  }

  if (options.stripEditorAttrs) {
    out = out.replace(
      /\s(?:xmlns:(?:inkscape|sodipodi|sketch|serif|dc|cc|rdf)|(?:inkscape|sodipodi|sketch):[a-zA-Z0-9_-]+|data-name)\s*=\s*(?:"[^"]*"|'[^']*')/gi,
      ""
    );
    out = out.replace(/<sodipodi:namedview[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/gi, "");
  }

  if (options.collapseWhitespace) {
    out = out.replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
  }

  const originalBytes = new TextEncoder().encode(svgMarkup).length;
  const optimizedBytes = new TextEncoder().encode(out).length;
  const savingsPercent =
    originalBytes > 0
      ? Math.round(((originalBytes - optimizedBytes) / originalBytes) * 100)
      : 0;

  return {
    ok: true,
    optimized: out,
    originalBytes,
    optimizedBytes,
    savingsPercent,
  };
}

export interface SvgSafetyIssue {
  severity: "high" | "medium";
  message: string;
}

export interface SvgInspectionReport {
  ok: boolean;
  bytes: number;
  width: number;
  height: number;
  viewBox: string | null;
  totalElements: number;
  elementCounts: { tag: string; count: number }[];
  safetyIssues: SvgSafetyIssue[];
  safePreviewSvg: string;
  error?: string;
}

export function inspectSvgMarkup(svgMarkup: string): SvgInspectionReport {
  const trimmed = svgMarkup.trim();
  if (!/<svg[\s>]/i.test(trimmed)) {
    return {
      ok: false,
      bytes: 0,
      width: 0,
      height: 0,
      viewBox: null,
      totalElements: 0,
      elementCounts: [],
      safetyIssues: [],
      safePreviewSvg: "",
      error: "Input does not contain an <svg> root element.",
    };
  }

  const dims = parseSvgDimensions(trimmed);
  const viewBoxMatch = /\bviewBox\s*=\s*["']([^"']+)["']/i.exec(trimmed);
  const counts = new Map<string, number>();
  let totalElements = 0;

  const tagRegex = /<([a-zA-Z][a-zA-Z0-9:_-]*)(?=[\s/>])/g;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(trimmed)) !== null) {
    const tag = match[1]!.toLowerCase();
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
    totalElements++;
  }

  const safetyIssues: SvgSafetyIssue[] = [];
  if (/<script[\s>]/i.test(trimmed)) {
    safetyIssues.push({
      severity: "high",
      message: "Contains <script> element(s) that execute JavaScript.",
    });
  }
  if (/\son[a-z]+\s*=/i.test(trimmed)) {
    safetyIssues.push({
      severity: "high",
      message: "Contains inline event handler attribute(s) (e.g. onload/onclick).",
    });
  }
  if (/javascript:/i.test(trimmed)) {
    safetyIssues.push({
      severity: "high",
      message: "Contains javascript: URI reference.",
    });
  }
  if (/<foreignObject[\s>]/i.test(trimmed)) {
    safetyIssues.push({
      severity: "medium",
      message: "Contains <foreignObject> which can embed arbitrary HTML.",
    });
  }
  if (/https?:\/\//i.test(trimmed.replace(/xmlns(?::[a-z]+)?="[^"]+"/gi, ""))) {
    safetyIssues.push({
      severity: "medium",
      message: "Contains external http(s) URL reference(s).",
    });
  }

  const elementCounts = Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  return {
    ok: true,
    bytes: new TextEncoder().encode(trimmed).length,
    width: dims.width,
    height: dims.height,
    viewBox: viewBoxMatch?.[1] ?? null,
    totalElements,
    elementCounts,
    safetyIssues,
    safePreviewSvg: sanitizeSvgForRaster(trimmed),
  };
}
