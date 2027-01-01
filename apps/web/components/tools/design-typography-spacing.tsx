"use client";

import { useMemo, useState } from "react";
import { Upload } from "lucide-react";

import {
  FONT_PAIRINGS,
  TYPE_SCALE_RATIOS,
  generateSpacingScale,
  generateTypeScale,
} from "@/lib/tools/design-css-tools";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function TypeScaleTool() {
  const [basePx, setBasePx] = useState(16);
  const [ratio, setRatio] = useState(1.25);

  const steps = useMemo(
    () => generateTypeScale(basePx, ratio),
    [basePx, ratio]
  );

  const cssVars = useMemo(
    () =>
      `:root {\n${steps
        .map((s) => `  --text-${s.token}: ${s.rem}rem; /* ${s.px}px */`)
        .join("\n")}\n}`,
    [steps]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Base (px):</span>
              <Input
                type="number"
                min={10}
                max={32}
                value={basePx}
                onChange={(e) => setBasePx(Number(e.target.value) || 16)}
                className="h-7 w-20 font-mono text-xs"
              />
            </label>

            <select
              value={ratio}
              onChange={(e) => setRatio(Number(e.target.value))}
              aria-label="Modular scale ratio"
              className="h-8 rounded-lg border bg-background px-2.5 text-xs outline-none"
            >
              {TYPE_SCALE_RATIOS.map((r) => (
                <option key={r.name} value={r.ratio}>
                  {r.name} ({r.ratio})
                </option>
              ))}
            </select>
          </div>
          <CopyButton value={cssVars} label="Copy CSS Tokens" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Modular Typographic Specimen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps
            .slice()
            .reverse()
            .map((s) => (
              <div
                key={s.token}
                className="flex flex-col gap-1 border-b pb-3 last:border-0"
              >
                <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <Badge variant="secondary">--text-{s.token}</Badge>
                  <span>{s.px}px</span>
                  <span>({s.rem}rem)</span>
                </div>
                <div
                  className="truncate font-semibold leading-tight"
                  style={{ fontSize: `${s.px}px` }}
                >
                  Design systems scale effortlessly in the browser
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function FontPairingTool() {
  const [selectedId, setSelectedId] = useState(FONT_PAIRINGS[0]!.id);
  const [headingText, setHeadingText] = useState(
    "Craft clean interfaces that run everywhere"
  );
  const [bodyText, setBodyText] = useState(
    "Strong typographic hierarchy separates headings from readable body copy. Test proportions, weights, and contrast right inside your browser."
  );

  const active = useMemo(
    () =>
      FONT_PAIRINGS.find((p) => p.id === selectedId) ?? FONT_PAIRINGS[0]!,
    [selectedId]
  );

  const cssSnippet = `h1, h2, h3 {\n  font-family: ${active.headingFont};\n  font-weight: ${active.headingWeight};\n}\nbody {\n  font-family: ${active.bodyFont};\n  font-weight: ${active.bodyWeight};\n}`;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap gap-2">
            {FONT_PAIRINGS.map((p) => (
              <Button
                key={p.id}
                size="sm"
                variant={selectedId === p.id ? "default" : "outline"}
                onClick={() => setSelectedId(p.id)}
              >
                {p.name}
              </Button>
            ))}
          </div>
          <CopyButton value={cssSnippet} label="Copy CSS" />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Specimen Copy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <Badge variant="secondary">{active.mood}</Badge>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Heading</span>
              <Input
                value={headingText}
                onChange={(e) => setHeadingText(e.target.value)}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Body Paragraph</span>
              <textarea
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="min-h-[120px] w-full rounded-lg border bg-muted/30 p-2.5 text-xs outline-none"
              />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Live Pairing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 rounded-xl border bg-background p-6">
            <h2
              className="text-3xl leading-tight tracking-tight"
              style={{
                fontFamily: active.headingFont,
                fontWeight: active.headingWeight,
              }}
            >
              {headingText}
            </h2>
            <p
              className="text-base leading-relaxed text-muted-foreground"
              style={{
                fontFamily: active.bodyFont,
                fontWeight: active.bodyWeight,
              }}
            >
              {bodyText}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function FontPreviewTool() {
  const [fontFamily, setFontFamily] = useState("sans-serif");
  const [fileName, setFileName] = useState<string | null>(null);
  const [sizePx, setSizePx] = useState(36);
  const [sample, setSample] = useState(
    "Sphinx of black quartz, judge my vow. 0123456789"
  );
  const [error, setError] = useState<string | null>(null);

  async function handleFontUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const familyName = `UploadedFont_${Date.now()}`;
      const face = new FontFace(familyName, buffer);
      await face.load();
      document.fonts.add(face);
      setFontFamily(`"${familyName}"`);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load local font file (.ttf, .otf, .woff, .woff2)."
      );
    }
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90">
              <Upload className="h-3.5 w-3.5" />
              Load Font File (.woff2/.ttf/.otf)
              <input
                type="file"
                accept=".woff,.woff2,.ttf,.otf"
                className="sr-only"
                onChange={handleFontUpload}
              />
            </label>
            {fileName && <Badge variant="secondary">{fileName}</Badge>}
          </div>

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Size ({sizePx}px):</span>
            <input
              type="range"
              min={14}
              max={72}
              value={sizePx}
              onChange={(e) => setSizePx(Number(e.target.value))}
            />
          </label>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Type Specimen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            placeholder="Type custom specimen text..."
          />
          <div
            className="min-h-[160px] rounded-xl border bg-muted/15 p-6 leading-snug break-words"
            style={{ fontFamily, fontSize: `${sizePx}px` }}
          >
            {sample}
          </div>
          <div
            className="rounded-xl border bg-muted/15 p-4 text-sm text-muted-foreground"
            style={{ fontFamily }}
          >
            ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789
            !@#$%^&amp;*()
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function SpacingCalculatorTool() {
  const [baseUnit, setBaseUnit] = useState(4);
  const [rootPx, setRootPx] = useState(16);
  const [pxInput, setPxInput] = useState(24);

  const scale = useMemo(
    () => generateSpacingScale(baseUnit, rootPx),
    [baseUnit, rootPx]
  );

  const remValue = useMemo(
    () => Number((pxInput / Math.max(1, rootPx)).toFixed(4)),
    [pxInput, rootPx]
  );

  const cssTokens = useMemo(
    () =>
      `:root {\n${scale
        .map((s) => `  --${s.token}: ${s.rem}rem; /* ${s.px}px */`)
        .join("\n")}\n}`,
    [scale]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              px ↔ rem Quick Converter
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="text-muted-foreground">Pixels (px)</span>
              <Input
                type="number"
                value={pxInput}
                onChange={(e) => setPxInput(Number(e.target.value) || 0)}
                className="font-mono"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-muted-foreground">Root Font (px)</span>
              <Input
                type="number"
                min={1}
                value={rootPx}
                onChange={(e) => setRootPx(Math.max(1, Number(e.target.value) || 16))}
                className="font-mono"
              />
            </label>
            <div className="space-y-1 text-xs">
              <span className="text-muted-foreground">Result (rem)</span>
              <div className="flex h-8 items-center rounded-lg border bg-muted/20 px-3 font-mono font-semibold">
                {remValue}rem
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              Base Grid Unit
            </CardTitle>
            <CopyButton value={cssTokens} label="Copy CSS Tokens" />
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            {[4, 8].map((unit) => (
              <Button
                key={unit}
                size="sm"
                variant={baseUnit === unit ? "default" : "outline"}
                onClick={() => setBaseUnit(unit)}
              >
                {unit}px grid
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Spacing Scale Tokens
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {scale.map((item) => (
            <div
              key={item.token}
              className="flex items-center gap-4 rounded-lg border bg-muted/15 px-3 py-2 text-xs"
            >
              <span className="w-24 font-mono font-medium">--{item.token}</span>
              <span className="w-16 font-mono text-muted-foreground">
                {item.px}px
              </span>
              <span className="w-20 font-mono text-muted-foreground">
                {item.rem}rem
              </span>
              <div
                className="h-3 rounded bg-primary/70"
                style={{ width: `${Math.min(item.px, 280)}px` }}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
