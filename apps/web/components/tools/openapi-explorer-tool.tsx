"use client";

import { useMemo, useState } from "react";
import { Search, Upload } from "lucide-react";

import { buildCurlCommand } from "@/lib/tools/http-request-builder";
import {
  SAMPLE_OPENAPI_SPEC,
  parseOpenApiSpec,
} from "@/lib/tools/openapi-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function OpenApiExplorerTool() {
  const [specRaw, setSpecRaw] = useState(SAMPLE_OPENAPI_SPEC);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [showRaw, setShowRaw] = useState(false);

  const parsed = useMemo(() => parseOpenApiSpec(specRaw), [specRaw]);

  const filteredEndpoints = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parsed.endpoints.filter((ep) => {
      if (selectedTag !== "all" && !ep.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return `${ep.method} ${ep.path} ${ep.summary} ${ep.description}`
        .toLowerCase()
        .includes(q);
    });
  }, [parsed.endpoints, search, selectedTag]);

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSpecRaw(reader.result);
        setSelectedTag("all");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const baseServer = parsed.servers?.[0] ?? "https://api.example.com";

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
              <Upload className="h-3.5 w-3.5" />
              Load OpenAPI .json
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={handleUpload}
              />
            </label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowRaw((v) => !v)}
            >
              {showRaw ? "Hide Spec Editor" : "Edit OpenAPI JSON"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSpecRaw(SAMPLE_OPENAPI_SPEC)}
            >
              Sample Spec
            </Button>
          </div>

          {parsed.ok && (
            <Badge variant="secondary">
              {parsed.title} v{parsed.version} • {parsed.endpoints.length}{" "}
              endpoints
            </Badge>
          )}
        </CardContent>
      </Card>

      {showRaw && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              OpenAPI JSON Source
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={specRaw}
              onChange={(e) => setSpecRaw(e.target.value)}
              spellCheck={false}
              className="min-h-[260px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none"
            />
          </CardContent>
        </Card>
      )}

      {!parsed.ok ? (
        <Card>
          <CardContent className="p-4 text-xs text-destructive">
            {parsed.error}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter endpoints..."
                className="h-9 pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant={selectedTag === "all" ? "default" : "outline"}
                onClick={() => setSelectedTag("all")}
              >
                All
              </Button>
              {parsed.tags?.map((tag) => (
                <Button
                  key={tag}
                  size="sm"
                  variant={selectedTag === tag ? "default" : "outline"}
                  onClick={() => setSelectedTag(tag)}
                >
                  {tag}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredEndpoints.map((ep) => {
              const curl = buildCurlCommand({
                method: (ep.method as "GET") || "GET",
                url: `${baseServer.replace(/\/$/, "")}${ep.path}`,
                params: [],
                headers: [{ enabled: true, key: "Accept", value: "application/json" }],
                body: ep.requestBodyExample ?? "",
              });

              return (
                <Card key={ep.id}>
                  <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{ep.method}</Badge>
                      <code className="font-mono text-sm font-semibold">
                        {ep.path}
                      </code>
                      <span className="text-xs text-muted-foreground">
                        {ep.summary}
                      </span>
                    </div>
                    <CopyButton value={curl} label="Copy cURL" />
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    {ep.description && (
                      <p className="text-muted-foreground">{ep.description}</p>
                    )}

                    {ep.parameters.length > 0 && (
                      <div className="space-y-1">
                        <div className="font-semibold text-muted-foreground">
                          Parameters
                        </div>
                        <div className="grid gap-1.5">
                          {ep.parameters.map((p, idx) => (
                            <div
                              key={`${p.name}-${idx}`}
                              className="flex flex-wrap items-center justify-between gap-2 rounded border bg-muted/15 px-2.5 py-1.5"
                            >
                              <div>
                                <span className="font-mono font-semibold">
                                  {p.name}
                                </span>{" "}
                                <span className="text-muted-foreground">
                                  ({p.in}, {p.type}
                                  {p.required ? ", required" : ""})
                                </span>
                              </div>
                              {p.description && (
                                <span className="text-muted-foreground">
                                  {p.description}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {ep.requestBodyExample && (
                      <div className="space-y-1">
                        <div className="font-semibold text-muted-foreground">
                          Sample Request Body
                        </div>
                        <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-2.5 font-mono">
                          {ep.requestBodyExample}
                        </pre>
                      </div>
                    )}

                    {ep.responses.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {ep.responses.map((r) => (
                          <Badge key={r.status} variant="outline">
                            {r.status}: {r.description || "Response"}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
