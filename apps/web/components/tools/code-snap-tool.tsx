"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

import {
  CODE_SNAP_THEMES,
  SAMPLE_CODE_SNAP,
  buildCodeSnapSvg,
  renderCodeSnapToCanvas,
  type CodeSnapLanguage,
  type CodeSnapOptions,
} from "@/lib/tools/code-snap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const LANGUAGES: { id: CodeSnapLanguage; label: string }[] = [
  { id: "typescript", label: "TypeScript" },
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "json", label: "JSON" },
  { id: "bash", label: "Bash" },
  { id: "plain", label: "Plain Text" },
];

export function CodeSnapTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copiedImg, setCopiedImg] = useState(false);

  const [options, setOptions] = useState<CodeSnapOptions>({
    code: SAMPLE_CODE_SNAP,
    language: "typescript",
    filename: "hash.ts",
    themeId: "midnight",
    padding: 48,
    fontSize: 15,
    showLineNumbers: true,
    showWindowControls: true,
  });

  useEffect(() => {
    if (canvasRef.current) {
      renderCodeSnapToCanvas(canvasRef.current, options, 2);
    }
  }, [options]);

  const svgMarkup = useMemo(() => buildCodeSnapSvg(options), [options]);

  function handleDownloadPng() {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(options.filename || "code-snap").replace(/\.[^.]+$/, "")}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  function handleDownloadSvg() {
    const blob = new Blob([svgMarkup], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(options.filename || "code-snap").replace(/\.[^.]+$/, "")}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyPng() {
    if (!canvasRef.current || typeof ClipboardItem === "undefined") return;
    canvasRef.current.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setCopiedImg(true);
        setTimeout(() => setCopiedImg(false), 1600);
      } catch {
        // Clipboard image write may be blocked by browser permissions
      }
    }, "image/png");
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {CODE_SNAP_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOptions((o) => ({ ...o, themeId: t.id }))}
                title={t.name}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  options.themeId === t.id
                    ? "border-primary bg-accent text-accent-foreground"
                    : "bg-background hover:bg-muted"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border"
                  style={{
                    background: `linear-gradient(135deg, ${t.bgStart}, ${t.bgEnd})`,
                  }}
                />
                {t.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleCopyPng}>
              {copiedImg ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied PNG
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy PNG
                </>
              )}
            </Button>
            <Button size="sm" variant="outline" onClick={handleDownloadSvg}>
              <Download className="h-3.5 w-3.5" />
              SVG
            </Button>
            <Button size="sm" onClick={handleDownloadPng}>
              <Download className="h-3.5 w-3.5" />
              Download PNG (2x)
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 py-3 text-xs">
          <select
            value={options.language}
            onChange={(e) =>
              setOptions((o) => ({
                ...o,
                language: e.target.value as CodeSnapLanguage,
              }))
            }
            aria-label="Language"
            className="h-8 rounded-lg border bg-background px-2.5 text-xs outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>

          <Input
            value={options.filename}
            onChange={(e) =>
              setOptions((o) => ({ ...o, filename: e.target.value }))
            }
            placeholder="filename.ts"
            className="h-8 w-36 font-mono text-xs"
          />

          <div className="flex items-center gap-1">
            {[24, 48, 64, 80].map((p) => (
              <Button
                key={p}
                size="xs"
                variant={options.padding === p ? "default" : "outline"}
                onClick={() => setOptions((o) => ({ ...o, padding: p }))}
              >
                {p}px
              </Button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-muted-foreground">
            <span>Font ({options.fontSize}px):</span>
            <input
              type="range"
              min={12}
              max={22}
              value={options.fontSize}
              onChange={(e) =>
                setOptions((o) => ({ ...o, fontSize: Number(e.target.value) }))
              }
            />
          </label>

          <Button
            size="xs"
            variant={options.showLineNumbers ? "default" : "outline"}
            onClick={() =>
              setOptions((o) => ({
                ...o,
                showLineNumbers: !o.showLineNumbers,
              }))
            }
          >
            Line Numbers
          </Button>

          <Button
            size="xs"
            variant={options.showWindowControls ? "default" : "outline"}
            onClick={() =>
              setOptions((o) => ({
                ...o,
                showWindowControls: !o.showWindowControls,
              }))
            }
          >
            Window Dots
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Code Snippet</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={options.code}
              onChange={(e) =>
                setOptions((o) => ({ ...o, code: e.target.value }))
              }
              spellCheck={false}
              className="min-h-[340px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Code Snap Preview (2x Retina Canvas)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex min-h-[340px] items-center justify-center overflow-auto rounded-xl border bg-muted/20 p-4">
              <canvas
                ref={canvasRef}
                className="max-h-[480px] max-w-full rounded-lg shadow-sm"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
