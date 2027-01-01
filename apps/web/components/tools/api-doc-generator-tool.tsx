"use client";

import { useMemo, useState } from "react";
import { Download, Upload } from "lucide-react";

import { markdownToHtml } from "@/lib/tools/markdown";
import {
  SAMPLE_OPENAPI_SPEC,
  generateApiDocsHtml,
  generateApiDocsMarkdown,
  parseOpenApiSpec,
} from "@/lib/tools/openapi-tools";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function ApiDocGeneratorTool() {
  const [specRaw, setSpecRaw] = useState(SAMPLE_OPENAPI_SPEC);
  const [viewMode, setViewMode] = useState<"preview" | "markdown">("preview");

  const parsed = useMemo(() => parseOpenApiSpec(specRaw), [specRaw]);
  const markdown = useMemo(() => generateApiDocsMarkdown(parsed), [parsed]);
  const fullHtml = useMemo(() => generateApiDocsHtml(parsed), [parsed]);
  const previewFragment = useMemo(() => markdownToHtml(markdown), [markdown]);

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setSpecRaw(reader.result);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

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
              variant={viewMode === "preview" ? "default" : "outline"}
              onClick={() => setViewMode("preview")}
            >
              HTML Preview
            </Button>
            <Button
              size="sm"
              variant={viewMode === "markdown" ? "default" : "outline"}
              onClick={() => setViewMode("markdown")}
            >
              Markdown Source
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyButton
              value={markdown}
              label="Copy Markdown"
              disabled={!parsed.ok}
            />
            <Button
              size="sm"
              variant="outline"
              disabled={!parsed.ok}
              onClick={() =>
                downloadFile(markdown, "api-docs.md", "text/markdown")
              }
            >
              <Download className="h-3.5 w-3.5" />
              .md
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!parsed.ok}
              onClick={() =>
                downloadFile(fullHtml, "api-docs.html", "text/html")
              }
            >
              <Download className="h-3.5 w-3.5" />
              .html
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              OpenAPI 3.x / Swagger JSON
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={specRaw}
              onChange={(e) => setSpecRaw(e.target.value)}
              spellCheck={false}
              className="min-h-[420px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              {viewMode === "preview"
                ? "Generated Documentation Preview"
                : "Generated Markdown"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!parsed.ok ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
                {parsed.error}
              </div>
            ) : viewMode === "markdown" ? (
              <textarea
                readOnly
                value={markdown}
                className="min-h-[420px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
              />
            ) : (
              <div
                className="min-h-[420px] max-h-[540px] overflow-auto rounded-lg border bg-background p-5 text-sm"
                dangerouslySetInnerHTML={{ __html: previewFragment }}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
