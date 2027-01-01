export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

export interface HttpKeyValueRow {
  enabled: boolean;
  key: string;
  value: string;
}

export interface HttpRequestSpec {
  method: HttpMethod;
  url: string;
  params: HttpKeyValueRow[];
  headers: HttpKeyValueRow[];
  body: string;
}

export function buildFinalRequestUrl(
  rawUrl: string,
  params: HttpKeyValueRow[]
): string {
  const base = rawUrl.trim();
  if (!base) return "";

  const activeParams = params.filter((p) => p.enabled && p.key.trim() !== "");
  if (activeParams.length === 0) return base;

  try {
    const parsed = new URL(base);
    for (const p of activeParams) {
      parsed.searchParams.append(p.key.trim(), p.value);
    }
    return parsed.toString();
  } catch {
    const query = activeParams
      .map(
        (p) =>
          `${encodeURIComponent(p.key.trim())}=${encodeURIComponent(p.value)}`
      )
      .join("&");
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}${query}`;
  }
}

function escapeSingleQuotedShell(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

export function buildCurlCommand(spec: HttpRequestSpec): string {
  const finalUrl = buildFinalRequestUrl(spec.url, spec.params);
  const parts: string[] = [`curl -X ${spec.method}`];
  parts.push(escapeSingleQuotedShell(finalUrl || "https://example.com"));

  for (const h of spec.headers) {
    if (!h.enabled || !h.key.trim()) continue;
    parts.push(`-H ${escapeSingleQuotedShell(`${h.key.trim()}: ${h.value}`)}`);
  }

  const hasBody =
    spec.method !== "GET" &&
    spec.method !== "HEAD" &&
    spec.body.trim().length > 0;
  if (hasBody) {
    parts.push(`-d ${escapeSingleQuotedShell(spec.body)}`);
  }

  return parts.join(" \\\n  ");
}

export function buildFetchSnippet(spec: HttpRequestSpec): string {
  const finalUrl = buildFinalRequestUrl(spec.url, spec.params);
  const headersObj: Record<string, string> = {};
  for (const h of spec.headers) {
    if (h.enabled && h.key.trim()) {
      headersObj[h.key.trim()] = h.value;
    }
  }

  const hasBody =
    spec.method !== "GET" &&
    spec.method !== "HEAD" &&
    spec.body.trim().length > 0;

  const init: Record<string, unknown> = { method: spec.method };
  if (Object.keys(headersObj).length > 0) {
    init.headers = headersObj;
  }
  if (hasBody) {
    init.body = spec.body;
  }

  return `const response = await fetch(${JSON.stringify(finalUrl)}, ${JSON.stringify(init, null, 2)});\nconst data = await response.json();`;
}
