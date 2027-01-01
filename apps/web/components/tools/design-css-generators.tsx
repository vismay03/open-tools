"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import {
  buildBorderRadiusCss,
  buildBorderRadiusValue,
  buildFullGradientCss,
  buildFullGradientValue,
  buildGlassmorphismCss,
  buildLayeredBoxShadowCss,
  buildLayeredBoxShadowValue,
  buildTextShadowCss,
  buildTextShadowValue,
  type BorderRadiusConfig,
  type BoxShadowLayer,
  type FullGradientConfig,
  type GlassmorphismConfig,
  type TextShadowLayer,
} from "@/lib/tools/design-css-tools";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function GradientGeneratorTool() {
  const [cfg, setCfg] = useState<FullGradientConfig>({
    kind: "linear",
    angle: 135,
    stops: [
      { color: "#6366f1", position: 0 },
      { color: "#a855f7", position: 50 },
      { color: "#ec4899", position: 100 },
    ],
  });

  const css = useMemo(() => buildFullGradientCss(cfg), [cfg]);
  const bgValue = useMemo(() => buildFullGradientValue(cfg), [cfg]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">
            Gradient Controls
          </CardTitle>
          <Button
            size="xs"
            variant="outline"
            onClick={() =>
              setCfg((c) => ({
                ...c,
                stops: [...c.stops, { color: "#38bdf8", position: 75 }],
              }))
            }
          >
            <Plus className="h-3 w-3" />
            Add Stop
          </Button>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="flex gap-1.5">
            {(["linear", "radial", "conic"] as const).map((kind) => (
              <Button
                key={kind}
                size="sm"
                variant={cfg.kind === kind ? "default" : "outline"}
                onClick={() => setCfg((c) => ({ ...c, kind }))}
              >
                {kind}
              </Button>
            ))}
          </div>

          {cfg.kind !== "radial" && (
            <label className="block space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>Angle</span>
                <span className="font-mono">{cfg.angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={cfg.angle}
                onChange={(e) =>
                  setCfg((c) => ({ ...c, angle: Number(e.target.value) }))
                }
                className="w-full"
              />
            </label>
          )}

          <div className="space-y-2">
            {cfg.stops.map((stop, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-lg border bg-muted/15 p-2"
              >
                <input
                  type="color"
                  value={stop.color}
                  onChange={(e) =>
                    setCfg((c) => ({
                      ...c,
                      stops: c.stops.map((s, i) =>
                        i === idx ? { ...s, color: e.target.value } : s
                      ),
                    }))
                  }
                  className="h-7 w-10 cursor-pointer rounded border"
                />
                <Input
                  value={stop.color}
                  onChange={(e) =>
                    setCfg((c) => ({
                      ...c,
                      stops: c.stops.map((s, i) =>
                        i === idx ? { ...s, color: e.target.value } : s
                      ),
                    }))
                  }
                  className="w-24 font-mono text-xs"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.position}
                  onChange={(e) =>
                    setCfg((c) => ({
                      ...c,
                      stops: c.stops.map((s, i) =>
                        i === idx
                          ? { ...s, position: Number(e.target.value) }
                          : s
                      ),
                    }))
                  }
                  className="flex-1"
                />
                <span className="w-9 text-right font-mono">{stop.position}%</span>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  disabled={cfg.stops.length <= 2}
                  onClick={() =>
                    setCfg((c) => ({
                      ...c,
                      stops: c.stops.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Remove stop"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="h-56 w-full rounded-xl border"
              style={{ background: bgValue }}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">CSS</CardTitle>
            <CopyButton value={css} label="Copy CSS" />
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
              {css}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ShadowGeneratorTool() {
  const [layers, setLayers] = useState<BoxShadowLayer[]>([
    {
      offsetX: 0,
      offsetY: 12,
      blur: 32,
      spread: -8,
      color: "#312e81",
      opacity: 0.28,
      inset: false,
    },
    {
      offsetX: 0,
      offsetY: 4,
      blur: 10,
      spread: -2,
      color: "#000000",
      opacity: 0.12,
      inset: false,
    },
  ]);

  const css = useMemo(() => buildLayeredBoxShadowCss(layers), [layers]);
  const shadowValue = useMemo(
    () => buildLayeredBoxShadowValue(layers),
    [layers]
  );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">
            Shadow Layers ({layers.length})
          </CardTitle>
          <Button
            size="xs"
            variant="outline"
            onClick={() =>
              setLayers((prev) => [
                ...prev,
                {
                  offsetX: 0,
                  offsetY: 8,
                  blur: 20,
                  spread: 0,
                  color: "#000000",
                  opacity: 0.18,
                  inset: false,
                },
              ])
            }
          >
            <Plus className="h-3 w-3" />
            Add Layer
          </Button>
        </CardHeader>
        <CardContent className="max-h-[460px] space-y-3 overflow-auto text-xs">
          {layers.map((layer, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border bg-muted/15 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">Layer #{idx + 1}</span>
                <div className="flex items-center gap-2">
                  <Button
                    size="xs"
                    variant={layer.inset ? "default" : "outline"}
                    onClick={() =>
                      setLayers((prev) =>
                        prev.map((l, i) =>
                          i === idx ? { ...l, inset: !l.inset } : l
                        )
                      )
                    }
                  >
                    Inset
                  </Button>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    disabled={layers.length <= 1}
                    onClick={() =>
                      setLayers((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Delete shadow layer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {(
                [
                  { key: "offsetX", label: "X", min: -50, max: 50 },
                  { key: "offsetY", label: "Y", min: -50, max: 50 },
                  { key: "blur", label: "Blur", min: 0, max: 100 },
                  { key: "spread", label: "Spread", min: -30, max: 40 },
                ] as const
              ).map((s) => (
                <label key={s.key} className="flex items-center gap-2">
                  <span className="w-12 text-muted-foreground">{s.label}</span>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={layer[s.key]}
                    onChange={(e) =>
                      setLayers((prev) =>
                        prev.map((l, i) =>
                          i === idx
                            ? { ...l, [s.key]: Number(e.target.value) }
                            : l
                        )
                      )
                    }
                    className="flex-1"
                  />
                  <span className="w-10 text-right font-mono">
                    {layer[s.key]}px
                  </span>
                </label>
              ))}

              <div className="flex items-center gap-3 pt-1">
                <input
                  type="color"
                  value={layer.color}
                  onChange={(e) =>
                    setLayers((prev) =>
                      prev.map((l, i) =>
                        i === idx ? { ...l, color: e.target.value } : l
                      )
                    )
                  }
                  className="h-7 w-9 cursor-pointer rounded border"
                />
                <input
                  type="range"
                  min={0.02}
                  max={1}
                  step={0.02}
                  value={layer.opacity}
                  onChange={(e) =>
                    setLayers((prev) =>
                      prev.map((l, i) =>
                        i === idx
                          ? { ...l, opacity: Number(e.target.value) }
                          : l
                      )
                    )
                  }
                  className="flex-1"
                />
                <span className="w-10 text-right font-mono">
                  {Math.round(layer.opacity * 100)}%
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-60 items-center justify-center rounded-xl border bg-muted/20 p-6">
              <div
                className="flex h-32 w-56 items-center justify-center rounded-2xl border bg-card text-xs font-medium"
                style={{ boxShadow: shadowValue }}
              >
                Layered Box Shadow
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">CSS</CardTitle>
            <CopyButton value={css} label="Copy CSS" />
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
              {css}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function BorderRadiusTool() {
  const [cfg, setCfg] = useState<BorderRadiusConfig>({
    topLeft: 24,
    topRight: 24,
    bottomRight: 8,
    bottomLeft: 24,
    unit: "px",
  });
  const [linked, setLinked] = useState(false);

  const css = useMemo(() => buildBorderRadiusCss(cfg), [cfg]);
  const radiusVal = useMemo(() => buildBorderRadiusValue(cfg), [cfg]);

  function updateCorner(
    key: "topLeft" | "topRight" | "bottomRight" | "bottomLeft",
    val: number
  ) {
    setCfg((prev) =>
      linked
        ? {
            ...prev,
            topLeft: val,
            topRight: val,
            bottomRight: val,
            bottomLeft: val,
          }
        : { ...prev, [key]: val }
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">Corners</CardTitle>
          <div className="flex gap-1.5">
            <Button
              size="xs"
              variant={linked ? "default" : "outline"}
              onClick={() => setLinked((v) => !v)}
            >
              Link all
            </Button>
            <Button
              size="xs"
              variant={cfg.unit === "px" ? "default" : "outline"}
              onClick={() => setCfg((c) => ({ ...c, unit: "px" }))}
            >
              px
            </Button>
            <Button
              size="xs"
              variant={cfg.unit === "%" ? "default" : "outline"}
              onClick={() => setCfg((c) => ({ ...c, unit: "%" }))}
            >
              %
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {(
            [
              { key: "topLeft", label: "Top Left" },
              { key: "topRight", label: "Top Right" },
              { key: "bottomRight", label: "Bottom Right" },
              { key: "bottomLeft", label: "Bottom Left" },
            ] as const
          ).map((item) => (
            <label key={item.key} className="block space-y-1">
              <div className="flex justify-between text-muted-foreground">
                <span>{item.label}</span>
                <span className="font-mono">
                  {cfg[item.key]}
                  {cfg.unit}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={cfg.unit === "%" ? 50 : 120}
                value={cfg[item.key]}
                onChange={(e) =>
                  updateCorner(item.key, Number(e.target.value))
                }
                className="w-full"
              />
            </label>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-52 items-center justify-center rounded-xl border bg-muted/20 p-6">
              <div
                className="flex h-36 w-52 items-center justify-center border-2 border-primary bg-primary/15 text-xs font-semibold"
                style={{ borderRadius: radiusVal }}
              >
                {radiusVal}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">CSS</CardTitle>
            <CopyButton value={css} label="Copy CSS" />
          </CardHeader>
          <CardContent>
            <pre className="rounded-lg border bg-muted/20 p-3 font-mono text-xs">
              {css}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const TEXT_SHADOW_PRESETS: { name: string; layers: TextShadowLayer[] }[] = [
  {
    name: "Layered Soft",
    layers: [
      { offsetX: 0, offsetY: 2, blur: 4, color: "#000000", opacity: 0.25 },
      { offsetX: 0, offsetY: 8, blur: 18, color: "#6366f1", opacity: 0.4 },
    ],
  },
  {
    name: "3D Stack",
    layers: [
      { offsetX: 1, offsetY: 1, blur: 0, color: "#4338ca", opacity: 1 },
      { offsetX: 2, offsetY: 2, blur: 0, color: "#4338ca", opacity: 1 },
      { offsetX: 3, offsetY: 3, blur: 0, color: "#312e81", opacity: 1 },
      { offsetX: 4, offsetY: 4, blur: 0, color: "#1e1b4b", opacity: 1 },
    ],
  },
  {
    name: "Neo-Brutal",
    layers: [
      { offsetX: 5, offsetY: 5, blur: 0, color: "#f43f5e", opacity: 1 },
    ],
  },
];

export function TextShadowGeneratorTool() {
  const [sampleText, setSampleText] = useState("Open Tools");
  const [layers, setLayers] = useState<TextShadowLayer[]>(
    TEXT_SHADOW_PRESETS[0]!.layers
  );

  const css = useMemo(() => buildTextShadowCss(layers), [layers]);
  const val = useMemo(() => buildTextShadowValue(layers), [layers]);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Presets:
            </span>
            {TEXT_SHADOW_PRESETS.map((p) => (
              <Button
                key={p.name}
                size="sm"
                variant="outline"
                onClick={() => setLayers(p.layers)}
              >
                {p.name}
              </Button>
            ))}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setLayers((prev) => [
                ...prev,
                { offsetX: 2, offsetY: 4, blur: 6, color: "#000000", opacity: 0.35 },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add Layer
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Text &amp; Shadow Layers
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-[420px] space-y-3 overflow-auto text-xs">
            <Input
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              placeholder="Preview text..."
            />

            {layers.map((layer, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border bg-muted/15 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Layer #{idx + 1}</span>
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    disabled={layers.length <= 1}
                    onClick={() =>
                      setLayers((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove layer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {(
                  [
                    { key: "offsetX", label: "X", min: -24, max: 24 },
                    { key: "offsetY", label: "Y", min: -24, max: 24 },
                    { key: "blur", label: "Blur", min: 0, max: 40 },
                  ] as const
                ).map((s) => (
                  <label key={s.key} className="flex items-center gap-2">
                    <span className="w-10 text-muted-foreground">{s.label}</span>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      value={layer[s.key]}
                      onChange={(e) =>
                        setLayers((prev) =>
                          prev.map((l, i) =>
                            i === idx
                              ? { ...l, [s.key]: Number(e.target.value) }
                              : l
                          )
                        )
                      }
                      className="flex-1"
                    />
                    <span className="w-9 text-right font-mono">
                      {layer[s.key]}px
                    </span>
                  </label>
                ))}

                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={layer.color}
                    onChange={(e) =>
                      setLayers((prev) =>
                        prev.map((l, i) =>
                          i === idx ? { ...l, color: e.target.value } : l
                        )
                      )
                    }
                    className="h-7 w-9 cursor-pointer rounded border"
                  />
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={layer.opacity}
                    onChange={(e) =>
                      setLayers((prev) =>
                        prev.map((l, i) =>
                          i === idx
                            ? { ...l, opacity: Number(e.target.value) }
                            : l
                        )
                      )
                    }
                    className="flex-1"
                  />
                  <span className="w-10 text-right font-mono">
                    {Math.round(layer.opacity * 100)}%
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex h-52 items-center justify-center rounded-xl border bg-muted/20 p-6 text-center">
                <div
                  className="text-4xl font-black tracking-tight"
                  style={{ textShadow: val }}
                >
                  {sampleText || "Sample"}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">CSS</CardTitle>
              <CopyButton value={css} label="Copy CSS" />
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                {css}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function GlassmorphismGeneratorTool() {
  const [cfg, setCfg] = useState<GlassmorphismConfig>({
    blurPx: 16,
    saturatePct: 160,
    bgOpacity: 0.22,
    borderOpacity: 0.35,
    tintHex: "#ffffff",
  });

  const css = useMemo(() => buildGlassmorphismCss(cfg), [cfg]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Glass Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Backdrop Blur</span>
              <span className="font-mono">{cfg.blurPx}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={cfg.blurPx}
              onChange={(e) =>
                setCfg((c) => ({ ...c, blurPx: Number(e.target.value) }))
              }
              className="w-full"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Saturation</span>
              <span className="font-mono">{cfg.saturatePct}%</span>
            </div>
            <input
              type="range"
              min={100}
              max={220}
              value={cfg.saturatePct}
              onChange={(e) =>
                setCfg((c) => ({ ...c, saturatePct: Number(e.target.value) }))
              }
              className="w-full"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Tint Opacity</span>
              <span className="font-mono">
                {Math.round(cfg.bgOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.75}
              step={0.05}
              value={cfg.bgOpacity}
              onChange={(e) =>
                setCfg((c) => ({ ...c, bgOpacity: Number(e.target.value) }))
              }
              className="w-full"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-muted-foreground">
              <span>Border Opacity</span>
              <span className="font-mono">
                {Math.round(cfg.borderOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.9}
              step={0.05}
              value={cfg.borderOpacity}
              onChange={(e) =>
                setCfg((c) => ({ ...c, borderOpacity: Number(e.target.value) }))
              }
              className="w-full"
            />
          </label>

          <label className="flex items-center gap-3">
            <span className="text-muted-foreground">Tint Color:</span>
            <input
              type="color"
              value={cfg.tintHex}
              onChange={(e) =>
                setCfg((c) => ({ ...c, tintHex: e.target.value }))
              }
              className="h-8 w-10 cursor-pointer rounded border"
            />
          </label>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="flex h-56 items-center justify-center rounded-xl border p-6"
              style={{
                background:
                  "linear-gradient(135deg, #4f46e5 0%, #9333ea 50%, #ec4899 100%)",
              }}
            >
              <div
                className="flex h-36 w-64 flex-col items-center justify-center rounded-2xl p-4 text-center text-white shadow-xl"
                style={{
                  backgroundColor: `color-mix(in srgb, ${cfg.tintHex} ${Math.round(cfg.bgOpacity * 100)}%, transparent)`,
                  backdropFilter: `blur(${cfg.blurPx}px) saturate(${cfg.saturatePct}%)`,
                  border: `1px solid rgba(255, 255, 255, ${cfg.borderOpacity})`,
                }}
              >
                <div className="text-sm font-bold">Frosted Glass Card</div>
                <div className="mt-1 text-xs opacity-85">
                  backdrop-filter: blur({cfg.blurPx}px)
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">CSS</CardTitle>
            <CopyButton value={css} label="Copy CSS" />
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs">
              {css}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
