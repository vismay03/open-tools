import { markdownToHtml } from "@/lib/tools/markdown";

export interface OpenApiParameter {
  name: string;
  in: string;
  required: boolean;
  type: string;
  description: string;
}

export interface OpenApiResponseInfo {
  status: string;
  description: string;
  exampleJson?: string;
}

export interface OpenApiEndpoint {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  tags: string[];
  parameters: OpenApiParameter[];
  requestBodyExample?: string;
  responses: OpenApiResponseInfo[];
}

export interface ParsedOpenApiSpec {
  ok: boolean;
  title?: string;
  version?: string;
  description?: string;
  servers?: string[];
  tags?: string[];
  endpoints: OpenApiEndpoint[];
  error?: string;
}

const HTTP_METHODS = new Set([
  "get",
  "post",
  "put",
  "patch",
  "delete",
  "options",
  "head",
]);

function resolveRef(
  root: Record<string, unknown>,
  ref: string,
  seen: Set<string>
): Record<string, unknown> | null {
  if (!ref.startsWith("#/") || seen.has(ref)) return null;
  seen.add(ref);
  const parts = ref.slice(2).split("/");
  let cur: unknown = root;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return null;
    }
  }
  return cur && typeof cur === "object" ? (cur as Record<string, unknown>) : null;
}

function buildSampleFromSchema(
  schema: unknown,
  root: Record<string, unknown>,
  seen = new Set<string>(),
  depth = 0
): unknown {
  if (depth > 4 || !schema || typeof schema !== "object") return {};
  const obj = schema as Record<string, unknown>;

  if (typeof obj.$ref === "string") {
    const resolved = resolveRef(root, obj.$ref, new Set(seen));
    if (!resolved) return {};
    return buildSampleFromSchema(resolved, root, seen, depth + 1);
  }

  if (obj.example !== undefined) return obj.example;
  if (Array.isArray(obj.enum) && obj.enum.length > 0) return obj.enum[0];

  const type = obj.type;
  if (type === "string") {
    if (obj.format === "date-time") return "2027-01-01T12:00:00Z";
    if (obj.format === "email") return "user@example.com";
    if (obj.format === "uuid") return "550e8400-e29b-41d4-a716-446655440000";
    return "string";
  }
  if (type === "integer" || type === "number") return 0;
  if (type === "boolean") return true;
  if (type === "array") {
    return [buildSampleFromSchema(obj.items, root, seen, depth + 1)];
  }

  if (type === "object" || obj.properties) {
    const props = (obj.properties ?? {}) as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, propSchema] of Object.entries(props)) {
      out[k] = buildSampleFromSchema(propSchema, root, seen, depth + 1);
    }
    return out;
  }

  return {};
}

export function parseOpenApiSpec(raw: string): ParsedOpenApiSpec {
  if (!raw.trim()) {
    return { ok: false, endpoints: [], error: "Paste an OpenAPI 3.x or Swagger JSON specification." };
  }

  let root: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, endpoints: [], error: "OpenAPI spec must be a JSON object." };
    }
    root = parsed as Record<string, unknown>;
  } catch (err) {
    return {
      ok: false,
      endpoints: [],
      error:
        err instanceof Error
          ? `Invalid JSON: ${err.message}`
          : "Invalid OpenAPI JSON.",
    };
  }

  const info = (root.info ?? {}) as Record<string, unknown>;
  const serversRaw = Array.isArray(root.servers) ? root.servers : [];
  const servers = serversRaw
    .map((s) =>
      s && typeof s === "object" && typeof (s as { url?: unknown }).url === "string"
        ? (s as { url: string }).url
        : null
    )
    .filter((u): u is string => Boolean(u));

  const pathsObj = (root.paths ?? {}) as Record<string, unknown>;
  const endpoints: OpenApiEndpoint[] = [];
  const tagSet = new Set<string>();

  for (const [pathKey, pathItem] of Object.entries(pathsObj)) {
    if (!pathItem || typeof pathItem !== "object") continue;
    const pathRecord = pathItem as Record<string, unknown>;
    const sharedParams = Array.isArray(pathRecord.parameters)
      ? pathRecord.parameters
      : [];

    for (const [methodKey, opVal] of Object.entries(pathRecord)) {
      if (!HTTP_METHODS.has(methodKey.toLowerCase())) continue;
      if (!opVal || typeof opVal !== "object") continue;
      const op = opVal as Record<string, unknown>;

      const tags = Array.isArray(op.tags)
        ? op.tags.filter((t): t is string => typeof t === "string")
        : ["General"];
      tags.forEach((t) => tagSet.add(t));

      const rawParams = [
        ...sharedParams,
        ...(Array.isArray(op.parameters) ? op.parameters : []),
      ];
      const parameters: OpenApiParameter[] = rawParams
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
        .map((p) => {
          const schema = (p.schema ?? {}) as Record<string, unknown>;
          return {
            name: String(p.name ?? "param"),
            in: String(p.in ?? "query"),
            required: Boolean(p.required),
            type: String(schema.type ?? p.type ?? "string"),
            description: String(p.description ?? ""),
          };
        });

      let requestBodyExample: string | undefined;
      if (op.requestBody && typeof op.requestBody === "object") {
        const rb = op.requestBody as Record<string, unknown>;
        const content = (rb.content ?? {}) as Record<string, unknown>;
        const jsonMedia = (content["application/json"] ??
          Object.values(content)[0]) as Record<string, unknown> | undefined;
        if (jsonMedia?.schema) {
          requestBodyExample = JSON.stringify(
            buildSampleFromSchema(jsonMedia.schema, root),
            null,
            2
          );
        }
      }

      const responsesObj = (op.responses ?? {}) as Record<string, unknown>;
      const responses: OpenApiResponseInfo[] = Object.entries(responsesObj).map(
        ([status, resVal]) => {
          const resObj = (resVal ?? {}) as Record<string, unknown>;
          const content = (resObj.content ?? {}) as Record<string, unknown>;
          const jsonMedia = content["application/json"] as
            | Record<string, unknown>
            | undefined;
          return {
            status,
            description: String(resObj.description ?? ""),
            exampleJson: jsonMedia?.schema
              ? JSON.stringify(
                  buildSampleFromSchema(jsonMedia.schema, root),
                  null,
                  2
                )
              : undefined,
          };
        }
      );

      endpoints.push({
        id: `${methodKey.toUpperCase()} ${pathKey}`,
        method: methodKey.toUpperCase(),
        path: pathKey,
        summary: String(op.summary ?? `${methodKey.toUpperCase()} ${pathKey}`),
        description: String(op.description ?? ""),
        tags,
        parameters,
        requestBodyExample,
        responses,
      });
    }
  }

  return {
    ok: true,
    title: String(info.title ?? "API Reference"),
    version: String(info.version ?? "1.0.0"),
    description: String(info.description ?? ""),
    servers: servers.length > 0 ? servers : ["https://api.example.com"],
    tags: Array.from(tagSet),
    endpoints,
  };
}

export function generateApiDocsMarkdown(spec: ParsedOpenApiSpec): string {
  if (!spec.ok) return "";
  const lines: string[] = [];
  lines.push(`# ${spec.title ?? "API Reference"} (v${spec.version ?? "1.0.0"})`);
  if (spec.description) {
    lines.push("", spec.description);
  }
  if (spec.servers && spec.servers.length > 0) {
    lines.push("", "## Base URLs", ...spec.servers.map((s) => `- \`${s}\``));
  }

  lines.push("", "## Endpoints");
  for (const ep of spec.endpoints) {
    lines.push("", `### \`${ep.method}\` ${ep.path}`);
    if (ep.summary) lines.push("", `**${ep.summary}**`);
    if (ep.description) lines.push("", ep.description);

    if (ep.parameters.length > 0) {
      lines.push("", "**Parameters**", "");
      for (const p of ep.parameters) {
        lines.push(
          `- \`${p.name}\` (${p.in}, \`${p.type}\`${p.required ? ", required" : ""})${p.description ? ` — ${p.description}` : ""}`
        );
      }
    }

    if (ep.requestBodyExample) {
      lines.push("", "**Request Body (`application/json`)**", "", "```json", ep.requestBodyExample, "```");
    }

    if (ep.responses.length > 0) {
      lines.push("", "**Responses**", "");
      for (const r of ep.responses) {
        lines.push(`- **${r.status}**: ${r.description}`);
      }
    }
  }

  return lines.join("\n");
}

export function generateApiDocsHtml(spec: ParsedOpenApiSpec): string {
  const md = generateApiDocsMarkdown(spec);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${spec.title ?? "API Documentation"}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 860px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; color: #0f172a; }
    code, pre { font-family: ui-monospace, monospace; background: #f1f5f9; border-radius: 6px; }
    pre { padding: 1rem; overflow-x: auto; }
    h1, h2, h3 { margin-top: 1.5rem; }
  </style>
</head>
<body>
${markdownToHtml(md)}
</body>
</html>`;
}

export const SAMPLE_OPENAPI_SPEC = `{
  "openapi": "3.0.3",
  "info": {
    "title": "Orders & Users API",
    "version": "1.2.0",
    "description": "Sample OpenAPI 3.0 specification running locally in OpenAPI Explorer."
  },
  "servers": [
    { "url": "https://api.example.com/v1" }
  ],
  "paths": {
    "/users": {
      "get": {
        "tags": ["Users"],
        "summary": "List users",
        "description": "Returns paginated users.",
        "parameters": [
          { "name": "limit", "in": "query", "required": false, "schema": { "type": "integer" }, "description": "Max items to return" }
        ],
        "responses": {
          "200": {
            "description": "User list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "array",
                  "items": { "$ref": "#/components/schemas/User" }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": ["Users"],
        "summary": "Create user",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateUserInput" }
            }
          }
        },
        "responses": {
          "201": { "description": "User created" }
        }
      }
    },
    "/orders/{orderId}": {
      "get": {
        "tags": ["Orders"],
        "summary": "Get order by ID",
        "parameters": [
          { "name": "orderId", "in": "path", "required": true, "schema": { "type": "string" }, "description": "Order UUID" }
        ],
        "responses": {
          "200": { "description": "Order details" },
          "404": { "description": "Order not found" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "User": {
        "type": "object",
        "properties": {
          "id": { "type": "string", "format": "uuid" },
          "name": { "type": "string", "example": "Ada Lovelace" },
          "email": { "type": "string", "format": "email" }
        }
      },
      "CreateUserInput": {
        "type": "object",
        "properties": {
          "name": { "type": "string", "example": "Grace Hopper" },
          "email": { "type": "string", "format": "email" }
        }
      }
    }
  }
}`;
