"use client";

import { useEffect, useState } from "react";
import { AppWindow, Download, Upload } from "lucide-react";

import {
  generateFaviconPackInBrowser,
  type GeneratedFaviconItem,
} from "@/lib/tools/social-favicon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

const HTML_SNIPPET = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`;

export function FaviconGeneratorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [paddingPct, setPaddingPct] = useState(8);
  const [borderRadiusPct, setBorderRadiusPct] = useState(20);
  const [transparentBg, setTransparentBg] = useState(true);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [icons, setIcons] = useState<GeneratedFaviconItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    let active = true;
    generateFaviconPackInBrowser(file, {
      paddingPct,
      borderRadiusPct,
      backgroundColor: transparentBg ? null : bgColor,
    })
      .then((res) => {
        if (active) {
          setIcons(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to generate icons"
          );
        }
      });
    return () => {
      active = false;
    };
  }, [file, paddingPct, borderRadiusPct, transparentBg, bgColor]);

  function downloadIcon(item: GeneratedFaviconItem) {
    const filename =
      item.size === 180
        ? "apple-touch-icon.png"
        : `favicon-${item.size}x${item.size}.png`;
    const url = URL.createObjectURL(item.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 py-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
            <Upload className="h-3.5 w-3.5" />
            Choose Logo / Image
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

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Padding ({paddingPct}%):</span>
            <input
              type="range"
              min={0}
              max={30}
              value={paddingPct}
              onChange={(e) => setPaddingPct(Number(e.target.value))}
            />
          </label>

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Radius ({borderRadiusPct}%):</span>
            <input
              type="range"
              min={0}
              max={50}
              value={borderRadiusPct}
              onChange={(e) => setBorderRadiusPct(Number(e.target.value))}
            />
          </label>

          <Button
            size="sm"
            variant={transparentBg ? "default" : "outline"}
            onClick={() => setTransparentBg((v) => !v)}
          >
            Transparent BG
          </Button>
          {!transparentBg && (
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              aria-label="Background color"
              className="h-7 w-10 cursor-pointer rounded border"
            />
          )}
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
            <AppWindow className="h-10 w-10 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">
              Upload any square logo or SVG to generate crisp PNG favicons
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Produces 16×16, 32×32, 48×48, 180×180, 192×192, and 512×512 PNGs
              in your browser.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {icons.map((item) => (
              <Card key={item.size} size="sm">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg border bg-muted/20 p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.dataUrl}
                        alt={`${item.size}px favicon`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        {item.size} × {item.size}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.size === 180
                          ? "apple-touch-icon.png"
                          : `favicon-${item.size}x${item.size}.png`}
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadIcon(item)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    PNG
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                HTML &lt;head&gt; Snippet
              </CardTitle>
              <CopyButton value={HTML_SNIPPET} label="Copy HTML" />
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                {HTML_SNIPPET}
              </pre>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
