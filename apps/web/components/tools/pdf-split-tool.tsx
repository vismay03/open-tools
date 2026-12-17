"use client";

import { useState } from "react";
import { Download, Scissors, Upload } from "lucide-react";

import {
  downloadPdfBytes,
  extractPdfPages,
  inspectPdfBytes,
  parsePageRanges,
  splitPdfToSinglePages,
} from "@/lib/tools/pdf-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function PdfSplitTool() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeInput, setRangeInput] = useState("1");
  const [singlePages, setSinglePages] = useState<
    { pageNumber: number; bytes: Uint8Array }[]
  >([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSinglePages([]);
    setBusy(true);
    try {
      const raw = new Uint8Array(await file.arrayBuffer());
      const info = await inspectPdfBytes(raw);
      setFileName(file.name);
      setBytes(raw);
      setPageCount(info.pageCount);
      setRangeInput(info.pageCount > 1 ? `1-${info.pageCount}` : "1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load PDF.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  async function handleExtractRange() {
    if (!bytes || !fileName) return;
    setError(null);
    setBusy(true);
    try {
      const indices = parsePageRanges(rangeInput, pageCount);
      const extracted = await extractPdfPages(bytes, indices);
      const base = fileName.replace(/\.pdf$/i, "");
      downloadPdfBytes(extracted, `${base}-extracted.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract pages.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSplitAll() {
    if (!bytes) return;
    setError(null);
    setBusy(true);
    try {
      const split = await splitPdfToSinglePages(bytes);
      setSinglePages(split);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF.");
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
                onChange={handleFileSelect}
              />
            </label>
            {fileName && (
              <Badge variant="secondary">
                {fileName} • {pageCount} {pageCount === 1 ? "page" : "pages"}
              </Badge>
            )}
          </div>

          {bytes && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleSplitAll}
              disabled={busy}
            >
              <Scissors className="h-3.5 w-3.5" />
              Split into {pageCount} Individual PDFs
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
            <Scissors className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Select a PDF to extract page ranges or split into single pages
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Supports expressions like <code>1-3, 5, 8-10</code> locally in
              browser memory.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Extract Specific Pages
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder={`e.g. 1-${Math.min(3, pageCount)}`}
                className="font-mono text-xs"
              />
              <Button onClick={handleExtractRange} disabled={busy}>
                <Download className="h-3.5 w-3.5" />
                Extract &amp; Download PDF
              </Button>
            </div>

            {singlePages.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-medium text-muted-foreground">
                  Individual Pages Ready ({singlePages.length})
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {singlePages.map((p) => (
                    <Button
                      key={p.pageNumber}
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const base = (fileName ?? "document").replace(
                          /\.pdf$/i,
                          ""
                        );
                        downloadPdfBytes(
                          p.bytes,
                          `${base}-page-${p.pageNumber}.pdf`
                        );
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                      Page {p.pageNumber}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
