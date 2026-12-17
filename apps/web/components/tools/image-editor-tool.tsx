"use client";

import { useEffect, useState } from "react";
import {
  Download,
  FlipHorizontal2,
  FlipVertical2,
  Image as ImageIcon,
  RotateCcw,
  RotateCw,
  Upload,
} from "lucide-react";

import {
  transformImageInBrowser,
  type ImageTransformOptions,
} from "@/lib/tools/image-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DEFAULT_OPTIONS: ImageTransformOptions = {
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  format: "image/png",
};

export function ImageEditorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [options, setOptions] = useState<ImageTransformOptions>(DEFAULT_OPTIONS);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let active = true;
    transformImageInBrowser(file, options)
      .then((res) => {
        if (active) {
          setPreviewUrl(res.dataUrl);
          setOutputBlob(res.blob);
          setDims({ width: res.width, height: res.height });
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to transform image"
          );
        }
      });

    return () => {
      active = false;
    };
  }, [file, options]);

  function handleDownload() {
    if (!outputBlob || !file) return;
    const ext =
      options.format === "image/png"
        ? "png"
        : options.format === "image/webp"
          ? "webp"
          : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const url = URL.createObjectURL(outputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}-edited.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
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

            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setOptions((o) => ({
                  ...o,
                  rotation: (((o.rotation + 270) % 360) as 0 | 90 | 180 | 270),
                }))
              }
              disabled={!file}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              -90°
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setOptions((o) => ({
                  ...o,
                  rotation: (((o.rotation + 90) % 360) as 0 | 90 | 180 | 270),
                }))
              }
              disabled={!file}
            >
              <RotateCw className="h-3.5 w-3.5" />
              +90°
            </Button>
            <Button
              size="sm"
              variant={options.flipHorizontal ? "default" : "outline"}
              onClick={() =>
                setOptions((o) => ({ ...o, flipHorizontal: !o.flipHorizontal }))
              }
              disabled={!file}
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              Flip H
            </Button>
            <Button
              size="sm"
              variant={options.flipVertical ? "default" : "outline"}
              onClick={() =>
                setOptions((o) => ({ ...o, flipVertical: !o.flipVertical }))
              }
              disabled={!file}
            >
              <FlipVertical2 className="h-3.5 w-3.5" />
              Flip V
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setOptions(DEFAULT_OPTIONS)}
              disabled={!file}
            >
              Reset
            </Button>
          </div>

          <Button size="sm" onClick={handleDownload} disabled={!outputBlob}>
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {!file ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ImageIcon className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Select an image to rotate, flip, or apply Canvas filters locally
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              100% browser-based Canvas editing — no server upload.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Adjustments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              {[
                {
                  key: "brightness" as const,
                  label: "Brightness",
                  min: 30,
                  max: 200,
                  unit: "%",
                },
                {
                  key: "contrast" as const,
                  label: "Contrast",
                  min: 30,
                  max: 200,
                  unit: "%",
                },
                {
                  key: "saturate" as const,
                  label: "Saturation",
                  min: 0,
                  max: 200,
                  unit: "%",
                },
                {
                  key: "grayscale" as const,
                  label: "Grayscale",
                  min: 0,
                  max: 100,
                  unit: "%",
                },
              ].map((slider) => (
                <label key={slider.key} className="block space-y-1.5">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{slider.label}</span>
                    <span className="font-mono">
                      {options[slider.key]}
                      {slider.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    value={options[slider.key]}
                    onChange={(e) =>
                      setOptions((o) => ({
                        ...o,
                        [slider.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full"
                  />
                </label>
              ))}

              <div className="space-y-1.5 pt-2">
                <span className="text-muted-foreground">Output Format</span>
                <div className="flex gap-1.5">
                  {(
                    [
                      { label: "PNG", val: "image/png" },
                      { label: "WebP", val: "image/webp" },
                      { label: "JPEG", val: "image/jpeg" },
                    ] as const
                  ).map((f) => (
                    <Button
                      key={f.val}
                      size="xs"
                      variant={options.format === f.val ? "default" : "outline"}
                      onClick={() => setOptions((o) => ({ ...o, format: f.val }))}
                    >
                      {f.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-medium">{file.name}</CardTitle>
              {dims && (
                <Badge variant="secondary">
                  {dims.width} × {dims.height}px
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              {previewUrl && (
                <div className="flex min-h-[340px] items-center justify-center rounded-lg border bg-muted/20 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Edited preview"
                    className="max-h-[420px] rounded object-contain"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
