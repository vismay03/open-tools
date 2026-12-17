"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  FilePlus2,
  Trash2,
  Upload,
} from "lucide-react";

import { formatBytes } from "@/lib/tools/image-compressor";
import {
  downloadPdfBytes,
  inspectPdfBytes,
  mergePdfBytesList,
} from "@/lib/tools/pdf-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PdfQueueItem {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
}

export function PdfMergeTool() {
  const [files, setFiles] = useState<PdfQueueItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    setError(null);
    setBusy(true);
    try {
      const added: PdfQueueItem[] = [];
      for (const file of selected) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const info = await inspectPdfBytes(bytes);
        added.push({
          id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          name: file.name,
          size: file.size,
          pageCount: info.pageCount,
          bytes,
        });
      }
      setFiles((prev) => [...prev, ...added]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not read one of the selected PDF files."
      );
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  function moveItem(index: number, delta: -1 | 1) {
    setFiles((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const item = copy[index]!;
      copy[index] = copy[target]!;
      copy[target] = item;
      return copy;
    });
  }

  async function handleMerge() {
    if (files.length < 2) return;
    setError(null);
    setBusy(true);
    try {
      const merged = await mergePdfBytesList(files.map((f) => f.bytes));
      downloadPdfBytes(merged, "merged.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setBusy(false);
    }
  }

  const totalPages = files.reduce((sum, f) => sum + f.pageCount, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
              <Upload className="h-3.5 w-3.5" />
              Add PDF Files
              <input
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="sr-only"
                onChange={handleSelectFiles}
              />
            </label>
            {files.length > 0 && (
              <Badge variant="secondary">
                {files.length} files • {totalPages} total pages
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setFiles([])}
              disabled={files.length === 0 || busy}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
            <Button
              size="sm"
              onClick={handleMerge}
              disabled={files.length < 2 || busy}
            >
              <Download className="h-3.5 w-3.5" />
              {busy ? "Merging..." : "Merge & Download PDF"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {files.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FilePlus2 className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Add two or more PDF files to combine them in your browser
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Reorder files freely — your documents never leave your device.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Merge Order ({files.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {files.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/20 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">
                    {idx + 1}. {item.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {item.pageCount} {item.pageCount === 1 ? "page" : "pages"} •{" "}
                    {formatBytes(item.size)}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    size="icon-xs"
                    variant="outline"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="outline"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === files.length - 1}
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() =>
                      setFiles((prev) => prev.filter((f) => f.id !== item.id))
                    }
                    aria-label="Remove file"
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
