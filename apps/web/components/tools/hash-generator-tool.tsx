"use client";

import { useEffect, useState } from "react";
import { Trash2, Upload } from "lucide-react";

import {
  computeHashesFromBuffer,
  computeHashesFromText,
  type HashDigestEntry,
} from "@/lib/tools/hash-generator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function HashGeneratorTool() {
  const [text, setText] = useState("ToolPlatform — browser-only hashing");
  const [uppercase, setUppercase] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBuffer, setFileBuffer] = useState<ArrayBuffer | null>(null);
  const [hashes, setHashes] = useState<HashDigestEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const promise = fileBuffer
      ? computeHashesFromBuffer(fileBuffer, uppercase)
      : computeHashesFromText(text, uppercase);

    promise
      .then((res) => {
        if (active) {
          setHashes(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Hashing failed");
        }
      });

    return () => {
      active = false;
    };
  }, [text, fileBuffer, uppercase]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    setFileName(file.name);
    setFileBuffer(buf);
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Hash Local File
              <input
                type="file"
                className="sr-only"
                onChange={handleFileSelect}
              />
            </label>
            {fileName && (
              <Badge variant="secondary">
                File: {fileName}
                <button
                  type="button"
                  className="ml-1.5 underline"
                  onClick={() => {
                    setFileName(null);
                    setFileBuffer(null);
                  }}
                >
                  clear
                </button>
              </Badge>
            )}
            <Button
              size="sm"
              variant={uppercase ? "default" : "outline"}
              onClick={() => setUppercase((v) => !v)}
            >
              Uppercase HEX
            </Button>
          </div>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setFileName(null);
              setFileBuffer(null);
              setText("");
            }}
            disabled={!text && !fileBuffer}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </Button>
        </CardContent>
      </Card>

      {!fileBuffer && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Input Text</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              placeholder="Enter text to compute SHA digests..."
              className="min-h-[140px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-3">
        {hashes.map((entry) => (
          <Card key={entry.algorithm} size="sm">
            <CardContent className="space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{entry.algorithm}</Badge>
                <div className="flex items-center gap-2">
                  <CopyButton value={entry.hex} label="Copy Hex" />
                  <CopyButton value={entry.base64} label="Copy Base64" />
                </div>
              </div>
              <div className="rounded-md border bg-muted/20 p-2.5 font-mono text-xs break-all">
                {entry.hex}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
