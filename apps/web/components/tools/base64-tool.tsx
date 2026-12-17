"use client";

import { useMemo, useState } from "react";
import { AlertCircle, ArrowLeftRight, Trash2, Upload } from "lucide-react";

import { decodeBase64, encodeBase64, fileToDataUrl } from "@/lib/tools/base64";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState("Hello from ToolPlatform! 🚀");
  const [fileError, setFileError] = useState<string | null>(null);

  const result = useMemo(() => {
    if (mode === "encode") {
      return encodeBase64(input, urlSafe);
    }
    return decodeBase64(input);
  }, [input, mode, urlSafe]);

  function handleSwap() {
    if (!result.ok) return;
    setInput(result.output);
    setMode((prev) => (prev === "encode" ? "decode" : "encode"));
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const base64Part = dataUrl.split(",")[1] ?? dataUrl;
      setMode("decode");
      setInput(base64Part);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Failed to read file");
    }
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={mode === "encode" ? "default" : "outline"}
              onClick={() => setMode("encode")}
            >
              Encode
            </Button>
            <Button
              size="sm"
              variant={mode === "decode" ? "default" : "outline"}
              onClick={() => setMode("decode")}
            >
              Decode
            </Button>
            {mode === "encode" && (
              <Button
                size="sm"
                variant={urlSafe ? "default" : "outline"}
                onClick={() => setUrlSafe((v) => !v)}
              >
                URL-safe (-_)
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={handleSwap}
              disabled={!result.ok || !result.output}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              File to Base64
              <input
                type="file"
                className="sr-only"
                onChange={handleFileSelect}
              />
            </label>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setInput("")}
              disabled={!input}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {fileError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {fileError}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              {mode === "encode" ? "Plain Text (UTF-8)" : "Base64 Input"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder={
                mode === "encode"
                  ? "Enter text to encode as Base64..."
                  : "Paste Base64 or Base64URL string to decode..."
              }
              className="min-h-[300px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              {mode === "encode" ? "Base64 Output" : "Decoded Text (UTF-8)"}
            </CardTitle>
            <CopyButton value={result.output} disabled={!result.ok} />
          </CardHeader>
          <CardContent className="space-y-3">
            {!result.ok && result.error ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <div className="font-medium">Decode Error</div>
                  <p className="mt-1 font-mono text-xs">{result.error}</p>
                </div>
              </div>
            ) : (
              <textarea
                readOnly
                value={result.output}
                spellCheck={false}
                placeholder="Result appears here..."
                className="min-h-[300px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
              />
            )}

            {result.ok && result.byteLength !== undefined && (
              <div className="text-xs text-muted-foreground">
                UTF-8 byte length: {result.byteLength} B
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
