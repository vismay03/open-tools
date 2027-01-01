"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { AlertCircle, Plus, Send, Trash2 } from "lucide-react";

import {
  getDefaultEnvStore,
  getEnvStoreSnapshot,
  interpolateTemplate,
  subscribeEnvStore,
} from "@/lib/tools/env-manager";
import {
  buildCurlCommand,
  buildFetchSnippet,
  buildFinalRequestUrl,
  type HttpKeyValueRow,
  type HttpMethod,
} from "@/lib/tools/http-request-builder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

const METHODS: HttpMethod[] = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
];

interface ResponseSnapshot {
  status: number;
  statusText: string;
  durationMs: number;
  sizeBytes: number;
  headers: [string, string][];
  body: string;
}

export function HttpRequestBuilderTool() {
  const envStore = useSyncExternalStore(
    subscribeEnvStore,
    getEnvStoreSnapshot,
    getDefaultEnvStore
  );
  const activeEnv =
    envStore.environments.find((e) => e.id === envStore.activeId) ??
    envStore.environments[0]!;

  const [method, setMethod] = useState<HttpMethod>("GET");
  const [url, setUrl] = useState("{{baseUrl}}/posts/1");
  const [tab, setTab] = useState<"params" | "headers" | "body" | "code">("params");
  const [params, setParams] = useState<HttpKeyValueRow[]>([
    { enabled: false, key: "userId", value: "1" },
  ]);
  const [headers, setHeaders] = useState<HttpKeyValueRow[]>([
    { enabled: true, key: "Accept", value: "application/json" },
    { enabled: false, key: "Authorization", value: "Bearer {{apiToken}}" },
  ]);
  const [body, setBody] = useState(
    '{\n  "title": "Hello from ToolPlatform",\n  "body": "Browser-only HTTP request",\n  "userId": 1\n}'
  );
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<ResponseSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resolvedSpec = useMemo(() => {
    const vars = activeEnv?.variables ?? [];
    return {
      method,
      url: interpolateTemplate(url, vars).output,
      params: params.map((p) => ({
        ...p,
        key: interpolateTemplate(p.key, vars).output,
        value: interpolateTemplate(p.value, vars).output,
      })),
      headers: headers.map((h) => ({
        ...h,
        key: interpolateTemplate(h.key, vars).output,
        value: interpolateTemplate(h.value, vars).output,
      })),
      body: interpolateTemplate(body, vars).output,
    };
  }, [method, url, params, headers, body, activeEnv]);

  const finalUrl = useMemo(
    () => buildFinalRequestUrl(resolvedSpec.url, resolvedSpec.params),
    [resolvedSpec]
  );
  const curlSnippet = useMemo(
    () => buildCurlCommand(resolvedSpec),
    [resolvedSpec]
  );
  const fetchSnippet = useMemo(
    () => buildFetchSnippet(resolvedSpec),
    [resolvedSpec]
  );

  async function handleSend() {
    if (!finalUrl) return;
    setSending(true);
    setError(null);
    const start = performance.now();
    try {
      const init: RequestInit = { method };
      const hdrs: Record<string, string> = {};
      for (const h of resolvedSpec.headers) {
        if (h.enabled && h.key.trim()) {
          hdrs[h.key.trim()] = h.value;
        }
      }
      if (Object.keys(hdrs).length > 0) {
        init.headers = hdrs;
      }
      if (method !== "GET" && method !== "HEAD" && resolvedSpec.body.trim()) {
        init.body = resolvedSpec.body;
      }

      const res = await fetch(finalUrl, init);
      const rawText = await res.text();
      const durationMs = Math.round(performance.now() - start);

      let formattedBody = rawText;
      try {
        formattedBody = JSON.stringify(JSON.parse(rawText), null, 2);
      } catch {
        // Non-JSON response body
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        durationMs,
        sizeBytes: new TextEncoder().encode(rawText).length,
        headers: Array.from(res.headers.entries()),
        body: formattedBody,
      });
    } catch (err) {
      setResponse(null);
      setError(
        err instanceof Error
          ? `${err.message}. Note: browsers enforce CORS on cross-origin requests; if the target API doesn't send Access-Control-Allow-Origin, copy the generated cURL command below.`
          : "Request failed."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-3 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              Active Environment:{" "}
              <strong className="text-foreground">{activeEnv?.name}</strong>{" "}
              (supports <code className="font-mono">{"{{var}}"}</code>)
            </span>
            <span className="truncate font-mono text-[11px] text-muted-foreground">
              Resolved: {finalUrl || "—"}
            </span>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as HttpMethod)}
              aria-label="HTTP method"
              className="h-9 rounded-lg border bg-background px-3 font-mono text-xs font-semibold outline-none"
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/v1/resource"
              className="flex-1 font-mono text-xs"
            />
            <Button onClick={handleSend} disabled={sending || !finalUrl}>
              <Send className="h-3.5 w-3.5" />
              {sending ? "Sending..." : "Send Request"}
            </Button>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {(
              [
                { id: "params", label: `Query Params (${params.filter((p) => p.enabled).length})` },
                { id: "headers", label: `Headers (${headers.filter((h) => h.enabled).length})` },
                { id: "body", label: "Body" },
                { id: "code", label: "cURL / fetch()" },
              ] as const
            ).map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={tab === item.id ? "default" : "outline"}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {(tab === "params" || tab === "headers") && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              {tab === "params" ? "Query Parameters" : "HTTP Headers"}
            </CardTitle>
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                const setter = tab === "params" ? setParams : setHeaders;
                setter((prev) => [...prev, { enabled: true, key: "", value: "" }]);
              }}
            >
              <Plus className="h-3 w-3" />
              Add Row
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {(tab === "params" ? params : headers).map((row, idx) => {
              const setter = tab === "params" ? setParams : setHeaders;
              return (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) =>
                      setter((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, enabled: e.target.checked } : r
                        )
                      )
                    }
                    aria-label="Enable row"
                  />
                  <Input
                    value={row.key}
                    onChange={(e) =>
                      setter((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, key: e.target.value } : r
                        )
                      )
                    }
                    placeholder="Key"
                    className="h-8 font-mono text-xs"
                  />
                  <Input
                    value={row.value}
                    onChange={(e) =>
                      setter((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, value: e.target.value } : r
                        )
                      )
                    }
                    placeholder="Value"
                    className="h-8 font-mono text-xs"
                  />
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() =>
                      setter((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove row"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {tab === "body" && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Request Body</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              spellCheck={false}
              className="min-h-[200px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none"
            />
          </CardContent>
        </Card>
      )}

      {tab === "code" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">cURL Command</CardTitle>
              <CopyButton value={curlSnippet} label="Copy cURL" />
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                {curlSnippet}
              </pre>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                JavaScript fetch()
              </CardTitle>
              <CopyButton value={fetchSnippet} label="Copy JS" />
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                {fetchSnippet}
              </pre>
            </CardContent>
          </Card>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {response && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">Response</CardTitle>
              <Badge
                variant={response.status < 400 ? "secondary" : "destructive"}
              >
                {response.status} {response.statusText}
              </Badge>
              <Badge variant="outline">{response.durationMs} ms</Badge>
              <Badge variant="outline">{response.sizeBytes} B</Badge>
            </div>
            <CopyButton value={response.body} label="Copy Body" />
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="max-h-[360px] overflow-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
              {response.body}
            </pre>
            {response.headers.length > 0 && (
              <div className="rounded-lg border bg-muted/10 p-3 text-xs">
                <div className="mb-2 font-semibold text-muted-foreground">
                  Response Headers ({response.headers.length})
                </div>
                <div className="space-y-1 font-mono">
                  {response.headers.map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <span className="font-semibold">{k}:</span>
                      <span className="break-all text-muted-foreground">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
