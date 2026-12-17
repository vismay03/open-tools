"use client";

import { useEffect, useState } from "react";
import { Download, Image as ImageIcon, Upload } from "lucide-react";

import {
  compressImageInBrowser,
  formatBytes,
  type CompressedImageResult,
  type OutputImageFormat,
} from "@/lib/tools/image-compressor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<OutputImageFormat>("image/webp");
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [maxHeight, setMaxHeight] = useState(1920);
  const [result, setResult] = useState<CompressedImageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!file) {
      setResult(null);
      return;
    }

    let cancelled = false;
    setProcessing(true);
    setError(null);

    compressImageInBrowser(file, {
      format,
      quality,
      maxWidth,
      maxHeight,
    })
      .then((res) => {
        if (!cancelled) {
          setResult(res);
          setProcessing(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to process image"
          );
          setProcessing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file, format, quality, maxWidth, maxHeight]);

  function handleDownload() {
    if (!result || !file) return;
    const ext =
      format === "image/webp"
        ? "webp"
        : format === "image/jpeg"
          ? "jpg"
          : "png";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}-optimized.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const savingsPct =
    result && result.originalSize > 0
      ? Math.round(
          ((result.originalSize - result.compressedSize) / result.originalSize) *
            100
        )
      : 0;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 py-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
            <Upload className="h-3.5 w-3.5" />
            Choose Image
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                if (selected) setFile(selected);
              }}
            />
          </label>

          <div className="flex items-center gap-1">
            {(
              [
                { label: "WebP", value: "image/webp" },
                { label: "JPEG", value: "image/jpeg" },
                { label: "PNG", value: "image/png" },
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

          {format !== "image/png" && (
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Quality ({Math.round(quality * 100)}%):</span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </label>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Max W:</span>
            <Input
              type="number"
              min={0}
              value={maxWidth}
              onChange={(e) => setMaxWidth(Number(e.target.value) || 0)}
              className="h-7 w-20 text-xs"
            />
            <span>Max H:</span>
            <Input
              type="number"
              min={0}
              value={maxHeight}
              onChange={(e) => setMaxHeight(Number(e.target.value) || 0)}
              className="h-7 w-20 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!file ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ImageIcon className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Select a PNG, JPEG, or WebP image to compress or resize locally
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Rendered with HTML5 Canvas inside your browser — files never leave
              your device.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-sm font-medium">{file.name}</CardTitle>
              {result && (
                <>
                  <Badge variant="secondary">
                    {formatBytes(result.originalSize)} →{" "}
                    {formatBytes(result.compressedSize)}
                  </Badge>
                  <Badge variant={savingsPct > 0 ? "default" : "outline"}>
                    {savingsPct >= 0
                      ? `${savingsPct}% smaller`
                      : `${Math.abs(savingsPct)}% larger`}
                  </Badge>
                  <Badge variant="outline">
                    {result.width} × {result.height}px
                  </Badge>
                </>
              )}
            </div>
            <Button
              size="sm"
              onClick={handleDownload}
              disabled={!result || processing}
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
          </CardHeader>
          <CardContent>
            {processing ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                Processing image in browser...
              </div>
            ) : (
              result && (
                <div className="flex justify-center rounded-lg border bg-muted/20 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={result.dataUrl}
                    alt="Compressed preview"
                    className="max-h-[420px] rounded object-contain"
                  />
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
