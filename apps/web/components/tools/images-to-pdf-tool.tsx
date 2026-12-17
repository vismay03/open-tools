"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileImage,
  Trash2,
  Upload,
} from "lucide-react";

import { formatBytes } from "@/lib/tools/image-compressor";
import {
  downloadPdfBytes,
  imagesToPdfBytes,
  type ImagePdfPageSize,
} from "@/lib/tools/pdf-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ImageQueueItem {
  id: string;
  name: string;
  size: number;
  previewUrl: string;
  bytes: Uint8Array;
  mimeType: "image/png" | "image/jpeg";
}

async function normalizeImageForPdf(
  file: File
): Promise<{ bytes: Uint8Array; mimeType: "image/png" | "image/jpeg" }> {
  if (file.type === "image/png" || file.type === "image/jpeg") {
    return {
      bytes: new Uint8Array(await file.arrayBuffer()),
      mimeType: file.type,
    };
  }

  // Convert WebP / GIF / BMP to PNG via HTML5 Canvas
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not decode ${file.name}`));
      el.src = objectUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context is unavailable.");
    ctx.drawImage(img, 0, 0);
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PNG conversion failed"))),
        "image/png"
      );
    });
    return {
      bytes: new Uint8Array(await pngBlob.arrayBuffer()),
      mimeType: "image/png",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function ImagesToPdfTool() {
  const [items, setItems] = useState<ImageQueueItem[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>("a4");
  const [marginPt, setMarginPt] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectImages(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const added: ImageQueueItem[] = [];
      for (const file of selected) {
        const normalized = await normalizeImageForPdf(file);
        const previewUrl = URL.createObjectURL(file);
        added.push({
          id: `${file.name}-${crypto.randomUUID()}`,
          name: file.name,
          size: file.size,
          previewUrl,
          bytes: normalized.bytes,
          mimeType: normalized.mimeType,
        });
      }
      setItems((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load images.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  function moveItem(index: number, delta: -1 | 1) {
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const item = copy[index]!;
      copy[index] = copy[target]!;
      copy[target] = item;
      return copy;
    });
  }

  async function handleExportPdf() {
    if (items.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const pdfBytes = await imagesToPdfBytes(
        items.map((i) => ({ bytes: i.bytes, mimeType: i.mimeType })),
        { pageSize, marginPt }
      );
      downloadPdfBytes(pdfBytes, "images.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
              <Upload className="h-3.5 w-3.5" />
              Add Images
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={handleSelectImages}
              />
            </label>

            <div className="flex items-center gap-1">
              {(
                [
                  { label: "A4", value: "a4" },
                  { label: "US Letter", value: "letter" },
                  { label: "Fit Image", value: "fit" },
                ] as const
              ).map((opt) => (
                <Button
                  key={opt.value}
                  size="sm"
                  variant={pageSize === opt.value ? "default" : "outline"}
                  onClick={() => setPageSize(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {[0, 24, 48].map((m) => (
                <Button
                  key={m}
                  size="sm"
                  variant={marginPt === m ? "default" : "outline"}
                  onClick={() => setMarginPt(m)}
                >
                  {m === 0 ? "No margin" : `${m}pt`}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setItems([])}
              disabled={items.length === 0 || busy}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
            <Button
              size="sm"
              onClick={handleExportPdf}
              disabled={items.length === 0 || busy}
            >
              <Download className="h-3.5 w-3.5" />
              {busy ? "Building..." : "Create & Download PDF"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileImage className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Add PNG, JPEG, or WebP images to build a multi-page PDF locally
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Each image becomes a page in your selected order.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              Image Pages ({items.length})
            </CardTitle>
            <Badge variant="secondary">{pageSize.toUpperCase()}</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="h-12 w-12 shrink-0 rounded-lg border object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {idx + 1}. {item.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatBytes(item.size)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    size="icon-xs"
                    variant="outline"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move image up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="outline"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label="Move image down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() =>
                      setItems((prev) => prev.filter((i) => i.id !== item.id))
                    }
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
