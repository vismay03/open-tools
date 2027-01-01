import { computeLineDiff, type DiffSummary } from "@/lib/tools/text-diff";

export type JsonDiffKind = "added" | "removed" | "changed" | "type-changed";

export interface JsonDiffItem {
  path: string;
  kind: JsonDiffKind;
  leftValue?: unknown;
  rightValue?: unknown;
}

export interface ApiComparisonResult {
  mode: "json" | "text";
  identical: boolean;
  jsonDiffs?: JsonDiffItem[];
  textDiff?: DiffSummary;
  counts: {
    added: number;
    removed: number;
    changed: number;
  };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === "object" && !Array.isArray(val);
}

function typeLabel(val: unknown): string {
  if (val === null) return "null";
  if (Array.isArray(val)) return "array";
  return typeof val;
}

function normalizeJsonValue(
  val: unknown,
  ignoreKeys: Set<string>,
  sortArrays: boolean
): unknown {
  if (Array.isArray(val)) {
    const mapped = val.map((item) =>
      normalizeJsonValue(item, ignoreKeys, sortArrays)
    );
    if (sortArrays) {
      return mapped
        .slice()
        .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    }
    return mapped;
  }
  if (isPlainObject(val)) {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(val).sort()) {
      if (ignoreKeys.has(key)) continue;
      out[key] = normalizeJsonValue(val[key], ignoreKeys, sortArrays);
    }
    return out;
  }
  return val;
}

function collectJsonDiffs(
  left: unknown,
  right: unknown,
  path: string,
  diffs: JsonDiffItem[]
): void {
  if (Object.is(left, right)) return;

  const leftType = typeLabel(left);
  const rightType = typeLabel(right);

  if (leftType !== rightType) {
    diffs.push({
      path,
      kind: "type-changed",
      leftValue: left,
      rightValue: right,
    });
    return;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    const maxLen = Math.max(left.length, right.length);
    for (let i = 0; i < maxLen; i++) {
      const childPath = `${path}[${i}]`;
      if (i >= left.length) {
        diffs.push({ path: childPath, kind: "added", rightValue: right[i] });
      } else if (i >= right.length) {
        diffs.push({ path: childPath, kind: "removed", leftValue: left[i] });
      } else {
        collectJsonDiffs(left[i], right[i], childPath, diffs);
      }
    }
    return;
  }

  if (isPlainObject(left) && isPlainObject(right)) {
    const allKeys = Array.from(
      new Set([...Object.keys(left), ...Object.keys(right)])
    ).sort();

    for (const key of allKeys) {
      const childPath = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)
        ? `${path}.${key}`
        : `${path}[${JSON.stringify(key)}]`;

      const inLeft = Object.prototype.hasOwnProperty.call(left, key);
      const inRight = Object.prototype.hasOwnProperty.call(right, key);

      if (!inLeft && inRight) {
        diffs.push({ path: childPath, kind: "added", rightValue: right[key] });
      } else if (inLeft && !inRight) {
        diffs.push({ path: childPath, kind: "removed", leftValue: left[key] });
      } else {
        collectJsonDiffs(left[key], right[key], childPath, diffs);
      }
    }
    return;
  }

  if (left !== right) {
    diffs.push({
      path,
      kind: "changed",
      leftValue: left,
      rightValue: right,
    });
  }
}

export function compareApiResponses(
  leftRaw: string,
  rightRaw: string,
  options: { ignoreKeys?: string[]; sortArrays?: boolean } = {}
): ApiComparisonResult {
  try {
    const leftParsed: unknown = JSON.parse(leftRaw);
    const rightParsed: unknown = JSON.parse(rightRaw);

    const ignoreSet = new Set(
      (options.ignoreKeys ?? []).map((k) => k.trim()).filter(Boolean)
    );
    const leftNorm = normalizeJsonValue(
      leftParsed,
      ignoreSet,
      Boolean(options.sortArrays)
    );
    const rightNorm = normalizeJsonValue(
      rightParsed,
      ignoreSet,
      Boolean(options.sortArrays)
    );

    const jsonDiffs: JsonDiffItem[] = [];
    collectJsonDiffs(leftNorm, rightNorm, "$", jsonDiffs);

    const added = jsonDiffs.filter((d) => d.kind === "added").length;
    const removed = jsonDiffs.filter((d) => d.kind === "removed").length;
    const changed = jsonDiffs.filter(
      (d) => d.kind === "changed" || d.kind === "type-changed"
    ).length;

    return {
      mode: "json",
      identical: jsonDiffs.length === 0,
      jsonDiffs,
      counts: { added, removed, changed },
    };
  } catch {
    const textDiff = computeLineDiff(leftRaw, rightRaw);
    return {
      mode: "text",
      identical: textDiff.added === 0 && textDiff.removed === 0,
      textDiff,
      counts: {
        added: textDiff.added,
        removed: textDiff.removed,
        changed: 0,
      },
    };
  }
}

export const SAMPLE_API_LEFT = `{
  "status": "ok",
  "version": "1.0.0",
  "requestId": "req_001",
  "user": {
    "id": 42,
    "name": "Ada Lovelace",
    "roles": ["user", "beta"]
  },
  "limits": {
    "ratePerMin": 60
  }
}`;

export const SAMPLE_API_RIGHT = `{
  "status": "ok",
  "version": "1.1.0",
  "requestId": "req_999",
  "user": {
    "id": 42,
    "name": "Ada Lovelace",
    "roles": ["user", "admin"],
    "verified": true
  },
  "limits": {
    "ratePerMin": 120
  }
}`;
