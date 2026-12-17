"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2, XCircle } from "lucide-react";

import {
  evaluateContrast,
  generateTintShadeScale,
  hexToRgb,
  normalizeHex,
  rgbToHsl,
} from "@/lib/tools/color-contrast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function ColorContrastTool() {
  const [fgInput, setFgInput] = useState("#0f172a");
  const [bgInput, setBgInput] = useState("#f8fafc");

  const fgHex = normalizeHex(fgInput) ?? "#0f172a";
  const bgHex = normalizeHex(bgInput) ?? "#f8fafc";

  const fgRgb = useMemo(() => hexToRgb(fgHex)!, [fgHex]);
  const fgHsl = useMemo(() => rgbToHsl(fgRgb), [fgRgb]);
  const contrast = useMemo(
    () => evaluateContrast(fgHex, bgHex),
    [fgHex, bgHex]
  );
  const scale = useMemo(() => generateTintShadeScale(fgHex), [fgHex]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Foreground &amp; Background Colors
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Foreground (Text)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fgHex}
                    onChange={(e) => setFgInput(e.target.value)}
                    aria-label="Foreground color picker"
                    className="h-9 w-12 cursor-pointer rounded border bg-transparent"
                  />
                  <Input
                    value={fgInput}
                    onChange={(e) => setFgInput(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">
                  Background
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgHex}
                    onChange={(e) => setBgInput(e.target.value)}
                    aria-label="Background color picker"
                    className="h-9 w-12 cursor-pointer rounded border bg-transparent"
                  />
                  <Input
                    value={bgInput}
                    onChange={(e) => setBgInput(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setFgInput(bgHex);
                setBgInput(fgHex);
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap Colors
            </Button>

            <div className="space-y-2 rounded-lg border bg-muted/20 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono">HEX: {fgHex}</span>
                <CopyButton value={fgHex} label="Copy" />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono">
                  RGB: rgb({fgRgb.r}, {fgRgb.g}, {fgRgb.b})
                </span>
                <CopyButton
                  value={`rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`}
                  label="Copy"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono">
                  HSL: hsl({fgHsl.h}, {fgHsl.s}%, {fgHsl.l}%)
                </span>
                <CopyButton
                  value={`hsl(${fgHsl.h}, ${fgHsl.s}%, ${fgHsl.l}%)`}
                  label="Copy"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              WCAG 2.1 Contrast Ratio
            </CardTitle>
            {contrast && (
              <Badge variant="secondary" className="text-sm font-bold">
                {contrast.ratio}:1
              </Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              className="rounded-xl border p-6"
              style={{ backgroundColor: bgHex, color: fgHex }}
            >
              <div className="text-xl font-bold">
                Large Text Sample (20px Bold)
              </div>
              <p className="mt-2 text-sm">
                Normal body text preview: The quick brown fox jumps over the
                lazy dog.
              </p>
            </div>

            {contrast && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: "AA Normal (≥ 4.5:1)", pass: contrast.aaNormal },
                  { label: "AA Large (≥ 3.0:1)", pass: contrast.aaLarge },
                  { label: "AAA Normal (≥ 7.0:1)", pass: contrast.aaaNormal },
                  { label: "AAA Large (≥ 4.5:1)", pass: contrast.aaaLarge },
                ].map((check) => (
                  <div
                    key={check.label}
                    className="flex items-center justify-between rounded-lg border p-2.5"
                  >
                    <span>{check.label}</span>
                    {check.pass ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Foreground Shades &amp; Tints
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {scale.map((shade, idx) => (
              <button
                key={`${shade}-${idx}`}
                type="button"
                onClick={() => setFgInput(shade)}
                className="group space-y-1 text-center"
              >
                <div
                  className="h-12 w-full rounded-lg border transition-transform group-hover:scale-105"
                  style={{ backgroundColor: shade }}
                />
                <span className="font-mono text-[11px] text-muted-foreground">
                  {shade}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
