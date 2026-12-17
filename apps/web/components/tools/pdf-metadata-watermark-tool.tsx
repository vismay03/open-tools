"use client";

import { useState } from "react";
import { Download, FileBadge2, Upload } from "lucide-react";

import {
  downloadPdfBytes,
  inspectPdfBytes,
  updatePdfMetadataAndWatermark,
  type PdfMetadataInfo,
} from "@/lib/tools/pdf-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function PdfMetadataWatermarkTool() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [metadata, setMetadata] = useState<PdfMetadataInfo>({
    title: "",
    author: "",
    subject: "",
    keywords: "",
    creator: "",
    producer: "",
  });
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [enableWatermark, setEnableWatermark] = useState(false);
  const [opacity, setOpacity] = useState(0.25);
  const [fontSize, setFontSize] = useState(48);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectPdf(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const raw = new Uint8Array(await file.arrayBuffer());
      const info = await inspectPdfBytes(raw);
      setFileName(file.name);
      setBytes(raw);
      setPageCount(info.pageCount);
      setMetadata(info.metadata);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to inspect PDF.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function handleSave() {
    if (!bytes || !fileName) return;
    setError(null);
    setBusy(true);
    try {
      const out = await updatePdfMetadataAndWatermark(
        bytes,
        metadata,
        enableWatermark
          ? { text: watermarkText, opacity, fontSize }
          : undefined
      );
      const base = fileName.replace(/\.pdf$/i, "");
      downloadPdfBytes(out, `${base}-updated.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update PDF.");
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
              Choose PDF
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={handleSelectPdf}
              />
            </label>
            {fileName && (
              <Badge variant="secondary">
                {fileName} • {pageCount} {pageCount === 1 ? "page" : "pages"}
              </Badge>
            )}
          </div>

          {bytes && (
            <Button size="sm" onClick={handleSave} disabled={busy}>
              <Download className="h-3.5 w-3.5" />
              {busy ? "Saving..." : "Save & Download PDF"}
            </Button>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {!bytes ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileBadge2 className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Select a PDF to inspect/edit metadata or stamp a watermark locally
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Edit Title, Author, Subject, Keywords, or add diagonal page
              watermarks.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                PDF Document Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {(
                [
                  { key: "title", label: "Title" },
                  { key: "author", label: "Author" },
                  { key: "subject", label: "Subject" },
                  { key: "keywords", label: "Keywords (comma-separated)" },
                  { key: "creator", label: "Creator" },
                ] as const
              ).map((field) => (
                <label key={field.key} className="block space-y-1">
                  <span className="text-muted-foreground">{field.label}</span>
                  <Input
                    value={metadata[field.key]}
                    onChange={(e) =>
                      setMetadata((m) => ({
                        ...m,
                        [field.key]: e.target.value,
                      }))
                    }
                    className="text-xs"
                  />
                </label>
              ))}
              {metadata.producer && (
                <div className="text-muted-foreground">
                  Producer: <span className="font-mono">{metadata.producer}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-medium">
                Diagonal Text Watermark
              </CardTitle>
              <Button
                size="sm"
                variant={enableWatermark ? "default" : "outline"}
                onClick={() => setEnableWatermark((v) => !v)}
              >
                {enableWatermark ? "Enabled" : "Disabled"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="text-muted-foreground">Watermark Text</span>
                <Input
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  disabled={!enableWatermark}
                  placeholder="CONFIDENTIAL"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-muted-foreground">
                  <span>Opacity</span>
                  <span className="font-mono">{Math.round(opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.8}
                  step={0.05}
                  value={opacity}
                  disabled={!enableWatermark}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-muted-foreground">
                  <span>Font Size</span>
                  <span className="font-mono">{fontSize}pt</span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={96}
                  step={2}
                  value={fontSize}
                  disabled={!enableWatermark}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full"
                />
              </label>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
