"use client";

import { useMemo, useState } from "react";

import {
  generateColorHarmonies,
  generateFullColorScale,
  hexToRgb,
  hsvToRgb,
  normalizeHex,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
} from "@/lib/tools/color-contrast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function ColorPickerTool() {
  const [hex, setHex] = useState("#6366f1");

  const validHex = normalizeHex(hex) ?? "#6366f1";
  const rgb = useMemo(() => hexToRgb(validHex)!, [validHex]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const hsv = useMemo(() => rgbToHsv(rgb), [rgb]);

  const hexStr = validHex;
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const hsvStr = `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Pick a Color</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <input
              type="color"
              value={validHex}
              onChange={(e) => setHex(e.target.value)}
              aria-label="Color picker"
              className="h-16 w-24 cursor-pointer rounded-xl border bg-transparent"
            />
            <div className="flex-1 space-y-2">
              <label className="block text-xs text-muted-foreground">
                HEX Value
              </label>
              <Input
                value={hex}
                onChange={(e) => setHex(e.target.value)}
                className="font-mono text-sm"
                placeholder="#6366f1"
              />
            </div>
          </div>

          <div
            className="h-28 w-full rounded-xl border shadow-inner"
            style={{ backgroundColor: validHex }}
          />

          <div className="space-y-2 pt-1 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>Hue (HSV)</span>
                <span className="font-mono">{hsv.h}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={hsv.h}
                onChange={(e) =>
                  setHex(
                    rgbToHex(
                      hsvToRgb({ h: Number(e.target.value), s: hsv.s, v: hsv.v })
                    )
                  )
                }
                className="w-full"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>Saturation (HSV)</span>
                <span className="font-mono">{hsv.s}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={hsv.s}
                onChange={(e) =>
                  setHex(
                    rgbToHex(
                      hsvToRgb({ h: hsv.h, s: Number(e.target.value), v: hsv.v })
                    )
                  )
                }
                className="w-full"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>Value / Brightness (HSV)</span>
                <span className="font-mono">{hsv.v}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={hsv.v}
                onChange={(e) =>
                  setHex(
                    rgbToHex(
                      hsvToRgb({ h: hsv.h, s: hsv.s, v: Number(e.target.value) })
                    )
                  )
                }
                className="w-full"
              />
            </label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Color Formats (HEX, RGB, HSL, HSV)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { label: "HEX", value: hexStr },
            { label: "RGB", value: rgbStr },
            { label: "HSL", value: hslStr },
            { label: "HSV", value: hsvStr },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-2 rounded-xl border bg-muted/20 p-3"
            >
              <div>
                <div className="text-[11px] font-medium text-muted-foreground">
                  {row.label}
                </div>
                <div className="font-mono text-sm font-semibold">
                  {row.value}
                </div>
              </div>
              <CopyButton value={row.value} label="Copy" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function PaletteGeneratorTool() {
  const [baseColor, setBaseColor] = useState("#6366f1");
  const validHex = normalizeHex(baseColor) ?? "#6366f1";

  const harmonies = useMemo(
    () => generateColorHarmonies(validHex),
    [validHex]
  );
  const scale = useMemo(() => generateFullColorScale(validHex), [validHex]);

  const cssTokens = useMemo(
    () =>
      scale.map((s) => `  --color-brand-${s.stop}: ${s.hex};`).join("\n"),
    [scale]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={validHex}
              onChange={(e) => setBaseColor(e.target.value)}
              aria-label="Base palette color"
              className="h-9 w-12 cursor-pointer rounded border"
            />
            <Input
              value={baseColor}
              onChange={(e) => setBaseColor(e.target.value)}
              className="w-32 font-mono text-xs"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const rand =
                  "#" +
                  Math.floor(Math.random() * 0xffffff)
                    .toString(16)
                    .padStart(6, "0");
                setBaseColor(rand);
              }}
            >
              Random Color
            </Button>
          </div>
          <CopyButton
            value={`:root {\n${cssTokens}\n}`}
            label="Copy CSS Scale"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            Full Shade &amp; Tint Scale (50 – 950)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-11">
            {scale.map((item) => (
              <div key={item.stop} className="space-y-1.5 text-center">
                <div
                  className="h-14 w-full rounded-lg border"
                  style={{ backgroundColor: item.hex }}
                />
                <div className="text-[11px] font-semibold">{item.stop}</div>
                <div className="font-mono text-[10px] text-muted-foreground">
                  {item.hex}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Color Harmonies</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              { title: "Complementary", colors: harmonies.complementary },
              { title: "Analogous", colors: harmonies.analogous },
              { title: "Triadic", colors: harmonies.triadic },
              {
                title: "Split-Complementary",
                colors: harmonies.splitComplementary,
              },
              { title: "Tetradic", colors: harmonies.tetradic },
            ] as const
          ).map((group) => (
            <div key={group.title} className="space-y-2 rounded-xl border p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">{group.title}</span>
                <Badge variant="secondary">{group.colors.length}</Badge>
              </div>
              <div className="flex gap-1.5">
                {group.colors.map((c, idx) => (
                  <button
                    key={`${c}-${idx}`}
                    type="button"
                    onClick={() => setBaseColor(c)}
                    className="flex-1 space-y-1 text-center"
                    title={`Use ${c}`}
                  >
                    <div
                      className="h-12 w-full rounded-lg border"
                      style={{ backgroundColor: c }}
                    />
                    <span className="block font-mono text-[10px] text-muted-foreground">
                      {c}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
