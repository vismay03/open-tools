export interface ParsedUrlParam {
  key: string;
  value: string;
}

export interface ParsedUrlResult {
  ok: boolean;
  protocol?: string;
  origin?: string;
  hostname?: string;
  port?: string;
  pathname?: string;
  search?: string;
  hash?: string;
  params: ParsedUrlParam[];
  error?: string;
}

export function parseUrlDetails(rawUrl: string): ParsedUrlResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, params: [] };
  }

  try {
    const parsed = new URL(trimmed);
    const params: ParsedUrlParam[] = [];
    parsed.searchParams.forEach((value, key) => {
      params.push({ key, value });
    });

    return {
      ok: true,
      protocol: parsed.protocol,
      origin: parsed.origin,
      hostname: parsed.hostname,
      port: parsed.port || "(default)",
      pathname: parsed.pathname,
      search: parsed.search,
      hash: parsed.hash,
      params,
    };
  } catch (err) {
    return {
      ok: false,
      params: [],
      error:
        err instanceof Error
          ? err.message
          : "Enter a full URL including protocol (e.g. https://...)",
    };
  }
}

export function rebuildUrlWithParams(
  rawUrl: string,
  params: ParsedUrlParam[]
): string {
  try {
    const parsed = new URL(rawUrl.trim());
    parsed.search = "";
    for (const param of params) {
      if (param.key !== "") {
        parsed.searchParams.append(param.key, param.value);
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function encodeUrlText(
  input: string,
  mode: "component" | "full"
): { ok: boolean; output: string; error?: string } {
  try {
    return {
      ok: true,
      output: mode === "component" ? encodeURIComponent(input) : encodeURI(input),
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Failed to encode URL",
    };
  }
}

export function decodeUrlText(
  input: string,
  mode: "component" | "full"
): { ok: boolean; output: string; error?: string } {
  try {
    const normalized = mode === "component" ? input.replace(/\+/g, " ") : input;
    return {
      ok: true,
      output:
        mode === "component"
          ? decodeURIComponent(normalized)
          : decodeURI(normalized),
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Malformed URI sequence",
    };
  }
}
