"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  RotateCw,
  Trash2,
  Upload,
} from "lucide-react";

import {
  downloadPdfBytes,
  inspectPdfBytes,
  rotateAndReorderPdf,
  type PdfPageInfo,
} from "@/lib/tools/pdf-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EditablePage {
  id: string;
  sourceIndex: number;
  originalPageNumber: number;
  width: number;
  height: number;
  baseRotation: number;
  addedRotation: 0 | 90 | 180 | 270;
}

export function PdfRotateReorderTool() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pages, setPages] = useState<EditablePage[]>([]);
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
      setPages(
        info.pages.map((p: PdfPageInfo, idx: number) => ({
          id: `${idx}-${crypto.randomUUID()}`,
          sourceIndex: idx,
          originalPageNumber: p.pageNumber,
          width: p.width,
          height: p.height,
          baseRotation: p.rotation,
          addedRotation: 0,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load PDF.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  function rotatePage(id: string) {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              addedRotation: (((p.addedRotation + 90) % 360) as
                | 0
                | 90
                | 180
                | 270),
            }
          : p
      )
    );
  }

  function rotateAll() {
    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        addedRotation: (((p.addedRotation + 90) % 360) as 0 | 90 | 180 | 270),
      }))
    );
  }

  function movePage(index: number, delta: -1 | 1) {
    setPages((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const item = copy[index]!;
      copy[index] = copy[target]!;
      copy[target] = item;
      return copy;
    });
  }

  async function handleSave() {
    if (!bytes || !fileName || pages.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const out = await rotateAndReorderPdf(
        bytes,
        pages.map((p) => ({
          sourceIndex: p.sourceIndex,
          addedRotation: p.addedRotation,
        }))
      );
      const base = fileName.replace(/\.pdf$/i, "");
      downloadPdfBytes(out, `${base}-organized.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save PDF.");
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
                {fileName} • {pages.length} pages
              </Badge>
            )}
          </div>

          {pages.length > 0 && (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={rotateAll}>
                <RotateCw className="h-3.5 w-3.5" />
                Rotate All +90°
              </Button>
              <Button size="sm" onClick={handleSave} disabled={busy}>
                <Download className="h-3.5 w-3.5" />
                {busy ? "Saving..." : "Save & Download PDF"}
              </Button>
            </div>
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
            <RotateCw className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Select a PDF to rotate, reorder, or remove pages locally
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Changes are applied cleanly using pdf-lib inside your browser.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Pages ({pages.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pages.map((p, idx) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-3"
              >
                <div className="flex items-center gap-3">
                  <Badge variant="outline">#{idx + 1}</Badge>
                  <div>
                    <div className="text-sm font-medium">
                      Original Page {p.originalPageNumber}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {p.width} × {p.height} pt • Added rotation:{" "}
                      <span className="font-mono">{p.addedRotation}°</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => rotatePage(p.id)}
                  >
                    <RotateCw className="h-3 w-3" />
                    +90°
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="outline"
                    onClick={() => movePage(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move page up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="outline"
                    onClick={() => movePage(idx, 1)}
                    disabled={idx === pages.length - 1}
                    aria-label="Move page down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    disabled={pages.length <= 1}
                    onClick={() =>
                      setPages((prev) => prev.filter((item) => item.id !== p.id))
                    }
                    aria-label="Delete page"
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
