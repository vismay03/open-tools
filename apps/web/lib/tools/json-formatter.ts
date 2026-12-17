export type JsonIndentOption = 2 | 4 | "tab";

export interface JsonFormatOptions {
  indent: JsonIndentOption;
  sortKeys: boolean;
  minify: boolean;
}

export interface JsonStats {
  bytes: number;
  lines: number;
  keys: number;
  depth: number;
  type: string;
}

export interface JsonFormatResult {
  ok: boolean;
  formatted: string;
  error?: {
    message: string;
    line?: number;
    column?: number;
  };
  stats?: JsonStats;
}

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(
      ([a], [b]) => a.localeCompare(b)
    );
    const sorted: Record<string, unknown> = {};
    for (const [k, v] of entries) {
      sorted[k] = sortObjectKeys(v);
    }
    return sorted;
  }
  return value;
}

function computeStats(value: unknown, formatted: string): JsonStats {
  let keys = 0;
  let maxDepth = 0;

  function walk(node: unknown, depth: number) {
    if (depth > maxDepth) {
      maxDepth = depth;
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item, depth + 1);
      }
    } else if (node !== null && typeof node === "object") {
      const entries = Object.entries(node as Record<string, unknown>);
      keys += entries.length;
      for (const [, v] of entries) {
        walk(v, depth + 1);
      }
    }
  }

  walk(value, 1);

  const rootType = Array.isArray(value)
    ? `Array (${value.length})`
    : value === null
      ? "null"
      : typeof value;

  return {
    bytes: new TextEncoder().encode(formatted).length,
    lines: formatted.length === 0 ? 0 : formatted.split("\n").length,
    keys,
    depth: maxDepth,
    type: rootType,
  };
}

function extractErrorLocation(
  input: string,
  message: string
): { line?: number; column?: number } {
  const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
  if (lineColMatch) {
    return {
      line: Number(lineColMatch[1]),
      column: Number(lineColMatch[2]),
    };
  }

  const posMatch = /position\s+(\d+)/i.exec(message);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const slice = input.slice(0, pos);
    const lines = slice.split("\n");
    return {
      line: lines.length,
      column: (lines[lines.length - 1]?.length ?? 0) + 1,
    };
  }

  return {};
}

export function formatJson(
  input: string,
  options: JsonFormatOptions
): JsonFormatResult {
  if (!input.trim()) {
    return { ok: true, formatted: "" };
  }

  try {
    const parsed: unknown = JSON.parse(input);
    const normalized = options.sortKeys ? sortObjectKeys(parsed) : parsed;
    const indentArg = options.minify
      ? undefined
      : options.indent === "tab"
        ? "\t"
        : options.indent;

    const formatted = JSON.stringify(normalized, null, indentArg);
    return {
      ok: true,
      formatted,
      stats: computeStats(normalized, formatted),
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Invalid JSON syntax";
    const location = extractErrorLocation(input, message);
    return {
      ok: false,
      formatted: "",
      error: {
        message,
        ...location,
      },
    };
  }
}

export const SAMPLE_JSON = `{
  "service": "tool-platform",
  "version": "1.0.0",
  "browserOnly": true,
  "features": ["json-formatter", "json-to-typescript", "jwt-decoder", "base64-encoder"],
  "maintainer": {
    "name": "Developer",
    "active": true
  },
  "limits": null
}`;
