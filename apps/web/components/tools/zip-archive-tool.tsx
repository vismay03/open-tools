"use client";

import { useState } from "react";
import { Download, FileArchive, Trash2, Upload } from "lucide-react";

import { formatBytes } from "@/lib/tools/image-compressor";
import {
  createZipArchive,
  readZipEntries,
  type ZipEntryInfo,
  type ZipInputFile,
} from "@/lib/tools/zip-archive";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function triggerDownload(bytes: Uint8Array, filename: string, mime: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ZipArchiveTool() {
  const [mode, setMode] = useState<"create" | "extract">("create");
  const [filesToZip, setFilesToZip] = useState<ZipInputFile[]>([]);
  const [zipName, setZipName] = useState<string | null>(null);
  const [entries, setEntries] = useState<ZipEntryInfo[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAddFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;
    setError(null);
    const loaded: ZipInputFile[] = [];
    for (const file of selected) {
      loaded.push({
        name: file.name,
        bytes: new Uint8Array(await file.arrayBuffer()),
      });
    }
    setFilesToZip((prev) => [...prev, ...loaded]);
    e.target.value = "";
  }

  async function handleBuildZip() {
    if (filesToZip.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const zipBytes = await createZipArchive(filesToZip);
      triggerDownload(zipBytes, "archive.zip", "application/zip");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ZIP.");
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenZip(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const list = readZipEntries(bytes);
      setZipName(file.name);
      setEntries(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to open ZIP.");
      setEntries([]);
    }
    e.target.value = "";
  }

  async function handleExtractEntry(entry: ZipEntryInfo) {
    setError(null);
    try {
      const data = await entry.extract();
      const baseName = entry.name.split("/").pop() || entry.name;
      triggerDownload(data, baseName, "application/octet-stream");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract file.");
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={mode === "create" ? "default" : "outline"}
              onClick={() => setMode("create")}
            >
              Create ZIP
            </Button>
            <Button
              size="sm"
              variant={mode === "extract" ? "default" : "outline"}
              onClick={() => setMode("extract")}
            >
              Inspect &amp; Extract ZIP
            </Button>
          </div>

          {mode === "create" ? (
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
                <Upload className="h-3.5 w-3.5" />
                Add Files
                <input
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={handleAddFiles}
                />
              </label>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setFilesToZip([])}
                disabled={filesToZip.length === 0}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
              <Button
                size="sm"
                onClick={handleBuildZip}
                disabled={filesToZip.length === 0 || busy}
              >
                <Download className="h-3.5 w-3.5" />
                {busy ? "Zipping..." : "Download archive.zip"}
              </Button>
            </div>
          ) : (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
              <Upload className="h-3.5 w-3.5" />
              Open .zip File
              <input
                type="file"
                accept=".zip,application/zip"
                className="sr-only"
                onChange={handleOpenZip}
              />
            </label>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {mode === "create" ? (
        filesToZip.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <FileArchive className="h-10 w-10 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium">
                Add local files to bundle them into a ZIP archive in RAM
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Uses CompressionStream (&quot;deflate-raw&quot;) directly in
                your browser.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Files to Archive ({filesToZip.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {filesToZip.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between rounded-xl border bg-muted/20 p-3 text-xs"
                >
                  <div>
                    <div className="font-medium">{f.name}</div>
                    <div className="text-muted-foreground">
                      {formatBytes(f.bytes.length)}
                    </div>
                  </div>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    onClick={() =>
                      setFilesToZip((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove file"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )
      ) : entries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FileArchive className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Open a .zip archive to inspect contents and extract files locally
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              {zipName} ({entries.length} files)
            </CardTitle>
            <Badge variant="secondary">Client-side</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry.name}
                className="flex items-center justify-between gap-3 rounded-xl border bg-muted/20 p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-mono font-medium">
                    {entry.name}
                  </div>
                  <div className="text-muted-foreground">
                    {formatBytes(entry.uncompressedSize)} (compressed{" "}
                    {formatBytes(entry.compressedSize)})
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleExtractEntry(entry)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Extract
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
