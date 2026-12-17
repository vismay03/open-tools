"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Trash2, Upload } from "lucide-react";

import {
  SAMPLE_JSON,
  formatJson,
  type JsonIndentOption,
} from "@/lib/tools/json-formatter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function JsonFormatterTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState<JsonIndentOption>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [minify, setMinify] = useState(false);

  const result = useMemo(
    () => formatJson(input, { indent, sortKeys, minify }),
    [input, indent, sortKeys, minify]
  );

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setInput(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleDownload() {
    if (!result.ok || !result.formatted) return;
    const blob = new Blob([result.formatted], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = minify ? "formatted.min.json" : "formatted.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Indent:
            </span>
            {([2, 4, "tab"] as const).map((opt) => (
              <Button
                key={String(opt)}
                size="sm"
                variant={!minify && indent === opt ? "default" : "outline"}
                onClick={() => {
                  setMinify(false);
                  setIndent(opt);
                }}
              >
                {opt === "tab" ? "Tab" : `${opt} spaces`}
              </Button>
            ))}
            <Button
              size="sm"
              variant={minify ? "default" : "outline"}
              onClick={() => setMinify((prev) => !prev)}
            >
              Minify
            </Button>
            <Button
              size="sm"
              variant={sortKeys ? "default" : "outline"}
              onClick={() => setSortKeys((prev) => !prev)}
            >
              Sort keys
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Load .json
              <input
                type="file"
                accept=".json,application/json,text/plain"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setInput(SAMPLE_JSON)}
            >
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setInput("")}
              disabled={!input}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">Input JSON</CardTitle>
            {input.trim() && (
              result.ok ? (
                <Badge variant="secondary">
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  Valid JSON
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <AlertCircle className="h-3 w-3" />
                  Invalid JSON
                </Badge>
              )
            )}
          </CardHeader>
          <CardContent>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="Paste raw JSON here..."
              className="min-h-[380px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">Formatted Output</CardTitle>
            <div className="flex items-center gap-2">
              <CopyButton value={result.formatted} disabled={!result.ok} />
              <Button
                size="sm"
                variant="outline"
                onClick={handleDownload}
                disabled={!result.ok || !result.formatted}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {!result.ok && result.error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <div className="font-medium">JSON Parse Error</div>
                <p className="mt-1 font-mono text-xs">{result.error.message}</p>
                {result.error.line !== undefined && (
                  <p className="mt-1 text-xs">
                    Line {result.error.line}, Column {result.error.column}
                  </p>
                )}
              </div>
            ) : (
              <textarea
                readOnly
                value={result.formatted}
                spellCheck={false}
                placeholder="Formatted JSON appears here..."
                className="min-h-[380px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
              />
            )}

            {result.ok && result.stats && (
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span>Type: {result.stats.type}</span>
                <span>Keys: {result.stats.keys}</span>
                <span>Depth: {result.stats.depth}</span>
                <span>Lines: {result.stats.lines}</span>
                <span>Size: {result.stats.bytes} B</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
