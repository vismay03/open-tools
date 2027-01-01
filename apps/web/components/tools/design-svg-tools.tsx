"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Trash2, Upload } from "lucide-react";

import { SAMPLE_SVG, sanitizeSvgForRaster } from "@/lib/tools/svg-converter";
import { inspectSvgMarkup, optimizeSvgMarkup } from "@/lib/tools/svg-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

function svgToDataUri(safeSvg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`;
}

export function SvgViewerTool() {
  const [svg, setSvg] = useState(SAMPLE_SVG);
  const [backdrop, setBackdrop] = useState<"muted" | "light" | "dark">("muted");
  const [zoomPct, setZoomPct] = useState(100);

  const preview = useMemo(() => {
    try {
      const safe = sanitizeSvgForRaster(svg);
      return { ok: true as const, dataUri: svgToDataUri(safe) };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Invalid SVG",
      };
    }
  }, [svg]);

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setSvg(reader.result);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const bgClass =
    backdrop === "dark"
      ? "bg-zinc-900"
      : backdrop === "light"
        ? "bg-white"
        : "bg-muted/30";

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Load .svg
              <input
                type="file"
                accept=".svg,image/svg+xml"
                className="sr-only"
                onChange={handleUpload}
              />
            </label>
            {(["muted", "light", "dark"] as const).map((b) => (
              <Button
                key={b}
                size="sm"
                variant={backdrop === b ? "default" : "outline"}
                onClick={() => setBackdrop(b)}
              >
                {b}
              </Button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Zoom ({zoomPct}%):</span>
            <input
              type="range"
              min={25}
              max={250}
              value={zoomPct}
              onChange={(e) => setZoomPct(Number(e.target.value))}
            />
          </label>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">SVG Markup</CardTitle>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSvg("")}
              disabled={!svg}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </CardHeader>
          <CardContent>
            <textarea
              value={svg}
              onChange={(e) => setSvg(e.target.value)}
              spellCheck={false}
              className="min-h-[340px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Safe Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {!preview.ok ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
                {preview.error}
              </div>
            ) : (
              <div
                className={`flex min-h-[340px] items-center justify-center overflow-auto rounded-lg border p-6 ${bgClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.dataUri}
                  alt="SVG preview"
                  style={{ transform: `scale(${zoomPct / 100})` }}
                  className="max-h-[280px] transition-transform"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function SvgOptimizerTool() {
  const [svg, setSvg] = useState(
    `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Generated by Editor -->\n${SAMPLE_SVG}`
  );
  const [stripComments, setStripComments] = useState(true);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [stripEditorAttrs, setStripEditorAttrs] = useState(true);
  const [collapseWhitespace, setCollapseWhitespace] = useState(true);

  const result = useMemo(
    () =>
      optimizeSvgMarkup(svg, {
        stripComments,
        stripMetadata,
        stripEditorAttrs,
        collapseWhitespace,
      }),
    [svg, stripComments, stripMetadata, stripEditorAttrs, collapseWhitespace]
  );

  function handleDownload() {
    if (!result.ok || !result.optimized) return;
    const blob = new Blob([result.optimized], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized.svg";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-2 py-4">
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={stripComments ? "default" : "outline"}
              onClick={() => setStripComments((v) => !v)}
            >
              Strip Comments
            </Button>
            <Button
              size="sm"
              variant={stripMetadata ? "default" : "outline"}
              onClick={() => setStripMetadata((v) => !v)}
            >
              Strip Metadata
            </Button>
            <Button
              size="sm"
              variant={stripEditorAttrs ? "default" : "outline"}
              onClick={() => setStripEditorAttrs((v) => !v)}
            >
              Strip Editor Attrs
            </Button>
            <Button
              size="sm"
              variant={collapseWhitespace ? "default" : "outline"}
              onClick={() => setCollapseWhitespace((v) => !v)}
            >
              Minify Whitespace
            </Button>
          </div>

          {result.ok && (
            <Badge variant="secondary">
              {result.originalBytes} B → {result.optimizedBytes} B (
              {result.savingsPercent}% saved)
            </Badge>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Input SVG</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={svg}
              onChange={(e) => setSvg(e.target.value)}
              spellCheck={false}
              className="min-h-[300px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">Optimized SVG</CardTitle>
            <div className="flex gap-2">
              <CopyButton value={result.optimized} disabled={!result.ok} />
              <Button
                size="sm"
                variant="outline"
                onClick={handleDownload}
                disabled={!result.ok || !result.optimized}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {!result.ok && result.error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
                {result.error}
              </div>
            ) : (
              <textarea
                readOnly
                value={result.optimized}
                spellCheck={false}
                className="min-h-[300px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs outline-none"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function SvgInspectorTool() {
  const [svg, setSvg] = useState(SAMPLE_SVG);
  const report = useMemo(() => inspectSvgMarkup(svg), [svg]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">SVG Source</CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            value={svg}
            onChange={(e) => setSvg(e.target.value)}
            spellCheck={false}
            className="min-h-[360px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none"
          />
        </CardContent>
      </Card>

      <div className="space-y-4">
        {!report.ok ? (
          <Card>
            <CardContent className="p-4 text-xs text-destructive">
              {report.error}
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Dimensions &amp; Metadata
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <div className="text-muted-foreground">Dimensions</div>
                  <div className="font-mono font-semibold">
                    {report.width} × {report.height}px
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <div className="text-muted-foreground">viewBox</div>
                  <div className="font-mono font-semibold">
                    {report.viewBox ?? "(none)"}
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <div className="text-muted-foreground">Total Elements</div>
                  <div className="font-mono font-semibold">
                    {report.totalElements}
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/20 p-2.5">
                  <div className="text-muted-foreground">Size</div>
                  <div className="font-mono font-semibold">{report.bytes} B</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Safety Audit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {report.safetyIssues.length === 0 ? (
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>No scripts, event handlers, or unsafe URIs detected.</span>
                  </div>
                ) : (
                  report.safetyIssues.map((issue, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-2.5 text-destructive"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{issue.message}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Element Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {report.elementCounts.map((el) => (
                  <Badge key={el.tag} variant="secondary" className="font-mono">
                    &lt;{el.tag}&gt; × {el.count}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
