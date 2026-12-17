"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";

import {
  SAMPLE_SVG,
  parseSvgDimensions,
  rasterizeSvgInBrowser,
  type RasterFormat,
} from "@/lib/tools/svg-converter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function SvgConverterTool() {
  const [svgMarkup, setSvgMarkup] = useState(SAMPLE_SVG);
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [format, setFormat] = useState<RasterFormat>("image/png");
  const [transparentBg, setTransparentBg] = useState(true);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    rasterizeSvgInBrowser(svgMarkup, {
      width,
      height,
      format,
      quality: 0.92,
      backgroundColor: transparentBg ? null : bgColor,
    })
      .then((res) => {
        if (active) {
          setPreviewUrl(res.dataUrl);
          setOutputBlob(res.blob);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setPreviewUrl(null);
          setOutputBlob(null);
          setError(err instanceof Error ? err.message : "Failed to render SVG");
        }
      });

    return () => {
      active = false;
    };
  }, [svgMarkup, width, height, format, transparentBg, bgColor]);

  function handleSvgUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSvgMarkup(reader.result);
        const dims = parseSvgDimensions(reader.result);
        setWidth(dims.width);
        setHeight(dims.height);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleDownload() {
    if (!outputBlob) return;
    const ext =
      format === "image/png"
        ? "png"
        : format === "image/webp"
          ? "webp"
          : "jpg";
    const url = URL.createObjectURL(outputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `converted-${width}x${height}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Load .svg
              <input
                type="file"
                accept=".svg,image/svg+xml"
                className="sr-only"
                onChange={handleSvgUpload}
              />
            </label>

            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span>W:</span>
              <Input
                type="number"
                min={1}
                max={4096}
                value={width}
                onChange={(e) => setWidth(Math.max(1, Number(e.target.value) || 1))}
                className="h-7 w-20 text-xs"
              />
              <span>H:</span>
              <Input
                type="number"
                min={1}
                max={4096}
                value={height}
                onChange={(e) => setHeight(Math.max(1, Number(e.target.value) || 1))}
                className="h-7 w-20 text-xs"
              />
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  { label: "PNG", value: "image/png" },
                  { label: "WebP", value: "image/webp" },
                  { label: "JPEG", value: "image/jpeg" },
                ] as const
              ).map((opt) => (
                <Button
                  key={opt.value}
                  size="sm"
                  variant={format === opt.value ? "default" : "outline"}
                  onClick={() => setFormat(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>

            <Button
              size="sm"
              variant={transparentBg ? "default" : "outline"}
              onClick={() => setTransparentBg((v) => !v)}
            >
              Transparent BG
            </Button>

            {!transparentBg && (
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                aria-label="Background color"
                className="h-7 w-10 cursor-pointer rounded border bg-transparent"
              />
            )}
          </div>

          <Button size="sm" onClick={handleDownload} disabled={!outputBlob}>
            <Download className="h-3.5 w-3.5" />
            Download Image
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">SVG Markup</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={svgMarkup}
              onChange={(e) => setSvgMarkup(e.target.value)}
              spellCheck={false}
              className="min-h-[340px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Raster Preview ({width} × {height}px)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
                {error}
              </div>
            ) : (
              previewUrl && (
                <div className="flex min-h-[340px] items-center justify-center rounded-lg border bg-muted/20 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Rasterized SVG preview"
                    className="max-h-[300px] max-w-full rounded object-contain"
                  />
                </div>
              )
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
