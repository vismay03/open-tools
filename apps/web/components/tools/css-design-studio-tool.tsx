"use client";

import { useMemo, useState } from "react";

import {
  buildGlassCss,
  buildGradientCss,
  buildGradientValue,
  buildShadowCss,
  buildShadowValue,
  type GlassConfig,
  type GradientConfig,
  type ShadowConfig,
} from "@/lib/tools/css-design";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function CssDesignStudioTool() {
  const [tab, setTab] = useState<"gradient" | "shadow" | "glass">("gradient");

  const [gradient, setGradient] = useState<GradientConfig>({
    kind: "linear",
    angle: 135,
    colorStart: "#6366f1",
    colorMid: "#a855f7",
    useMid: true,
    colorEnd: "#ec4899",
  });

  const [shadow, setShadow] = useState<ShadowConfig>({
    offsetX: 0,
    offsetY: 16,
    blur: 40,
    spread: -8,
    color: "#312e81",
    opacity: 0.35,
    inset: false,
  });

  const [glass, setGlass] = useState<GlassConfig>({
    blurPx: 16,
    bgOpacity: 0.2,
    borderOpacity: 0.35,
    tintHex: "#ffffff",
  });

  const cssOutput = useMemo(() => {
    if (tab === "gradient") return buildGradientCss(gradient);
    if (tab === "shadow") return buildShadowCss(shadow);
    return buildGlassCss(glass);
  }, [tab, gradient, shadow, glass]);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap gap-2 py-4">
          {(
            [
              { id: "gradient", label: "CSS Gradient" },
              { id: "shadow", label: "Box Shadow" },
              { id: "glass", label: "Glassmorphism" },
            ] as const
          ).map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={tab === item.id ? "default" : "outline"}
              onClick={() => setTab(item.id)}
              className="rounded-full"
            >
              {item.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            {tab === "gradient" && (
              <>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={gradient.kind === "linear" ? "default" : "outline"}
                    onClick={() => setGradient((g) => ({ ...g, kind: "linear" }))}
                  >
                    Linear
                  </Button>
                  <Button
                    size="sm"
                    variant={gradient.kind === "radial" ? "default" : "outline"}
                    onClick={() => setGradient((g) => ({ ...g, kind: "radial" }))}
                  >
                    Radial
                  </Button>
                  <Button
                    size="sm"
                    variant={gradient.useMid ? "default" : "outline"}
                    onClick={() =>
                      setGradient((g) => ({ ...g, useMid: !g.useMid }))
                    }
                  >
                    3rd Stop
                  </Button>
                </div>

                {gradient.kind === "linear" && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Angle</span>
                      <span className="font-mono">{gradient.angle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={gradient.angle}
                      onChange={(e) =>
                        setGradient((g) => ({
                          ...g,
                          angle: Number(e.target.value),
                        }))
                      }
                      className="w-full"
                    />
                  </label>
                )}

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="space-y-1">
                    <span className="text-muted-foreground">Start</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={gradient.colorStart}
                        onChange={(e) =>
                          setGradient((g) => ({
                            ...g,
                            colorStart: e.target.value,
                          }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border"
                      />
                      <Input
                        value={gradient.colorStart}
                        onChange={(e) =>
                          setGradient((g) => ({
                            ...g,
                            colorStart: e.target.value,
                          }))
                        }
                        className="font-mono text-xs"
                      />
                    </div>
                  </label>

                  {gradient.useMid && (
                    <label className="space-y-1">
                      <span className="text-muted-foreground">Middle</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={gradient.colorMid}
                          onChange={(e) =>
                            setGradient((g) => ({
                              ...g,
                              colorMid: e.target.value,
                            }))
                          }
                          className="h-8 w-10 cursor-pointer rounded border"
                        />
                        <Input
                          value={gradient.colorMid}
                          onChange={(e) =>
                            setGradient((g) => ({
                              ...g,
                              colorMid: e.target.value,
                            }))
                          }
                          className="font-mono text-xs"
                        />
                      </div>
                    </label>
                  )}

                  <label className="space-y-1">
                    <span className="text-muted-foreground">End</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={gradient.colorEnd}
                        onChange={(e) =>
                          setGradient((g) => ({
                            ...g,
                            colorEnd: e.target.value,
                          }))
                        }
                        className="h-8 w-10 cursor-pointer rounded border"
                      />
                      <Input
                        value={gradient.colorEnd}
                        onChange={(e) =>
                          setGradient((g) => ({
                            ...g,
                            colorEnd: e.target.value,
                          }))
                        }
                        className="font-mono text-xs"
                      />
                    </div>
                  </label>
                </div>
              </>
            )}

            {tab === "shadow" && (
              <>
                {[
                  { key: "offsetX" as const, label: "Offset X", min: -60, max: 60 },
                  { key: "offsetY" as const, label: "Offset Y", min: -60, max: 60 },
                  { key: "blur" as const, label: "Blur Radius", min: 0, max: 100 },
                  { key: "spread" as const, label: "Spread", min: -40, max: 40 },
                ].map((slider) => (
                  <label key={slider.key} className="block space-y-1">
                    <div className="flex justify-between text-muted-foreground">
                      <span>{slider.label}</span>
                      <span className="font-mono">{shadow[slider.key]}px</span>
                    </div>
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      value={shadow[slider.key]}
                      onChange={(e) =>
                        setShadow((s) => ({
                          ...s,
                          [slider.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full"
                    />
                  </label>
                ))}

                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex items-center gap-2">
                    <span className="text-muted-foreground">Color:</span>
                    <input
                      type="color"
                      value={shadow.color}
                      onChange={(e) =>
                        setShadow((s) => ({ ...s, color: e.target.value }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border"
                    />
                  </label>
                  <label className="flex flex-1 items-center gap-2">
                    <span className="text-muted-foreground">
                      Opacity ({Math.round(shadow.opacity * 100)}%)
                    </span>
                    <input
                      type="range"
                      min={0.05}
                      max={1}
                      step={0.05}
                      value={shadow.opacity}
                      onChange={(e) =>
                        setShadow((s) => ({
                          ...s,
                          opacity: Number(e.target.value),
                        }))
                      }
                      className="flex-1"
                    />
                  </label>
                  <Button
                    size="sm"
                    variant={shadow.inset ? "default" : "outline"}
                    onClick={() =>
                      setShadow((s) => ({ ...s, inset: !s.inset }))
                    }
                  >
                    Inset
                  </Button>
                </div>
              </>
            )}

            {tab === "glass" && (
              <>
                <label className="block space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Backdrop Blur</span>
                    <span className="font-mono">{glass.blurPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={glass.blurPx}
                    onChange={(e) =>
                      setGlass((g) => ({ ...g, blurPx: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Fill Opacity</span>
                    <span className="font-mono">
                      {Math.round(glass.bgOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.7}
                    step={0.05}
                    value={glass.bgOpacity}
                    onChange={(e) =>
                      setGlass((g) => ({
                        ...g,
                        bgOpacity: Number(e.target.value),
                      }))
                    }
                    className="w-full"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Border Opacity</span>
                    <span className="font-mono">
                      {Math.round(glass.borderOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.8}
                    step={0.05}
                    value={glass.borderOpacity}
                    onChange={(e) =>
                      setGlass((g) => ({
                        ...g,
                        borderOpacity: Number(e.target.value),
                      }))
                    }
                    className="w-full"
                  />
                </label>
              </>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Live Preview</CardTitle>
            </CardHeader>
            <CardContent>
              {tab === "gradient" && (
                <div
                  className="h-52 w-full rounded-xl border"
                  style={{ background: buildGradientValue(gradient) }}
                />
              )}
              {tab === "shadow" && (
                <div className="flex h-52 items-center justify-center rounded-xl border bg-muted/20 p-6">
                  <div
                    className="flex h-28 w-56 items-center justify-center rounded-2xl border bg-card text-xs font-medium"
                    style={{ boxShadow: buildShadowValue(shadow) }}
                  >
                    Shadow Preview Card
                  </div>
                </div>
              )}
              {tab === "glass" && (
                <div
                  className="flex h-52 items-center justify-center rounded-xl border p-6"
                  style={{
                    background:
                      "linear-gradient(135deg, #4f46e5 0%, #9333ea 50%, #ec4899 100%)",
                  }}
                >
                  <div
                    className="flex h-32 w-64 items-center justify-center rounded-2xl text-sm font-semibold text-white shadow-lg"
                    style={{
                      background: `rgba(255, 255, 255, ${glass.bgOpacity})`,
                      backdropFilter: `blur(${glass.blurPx}px)`,
                      border: `1px solid rgba(255, 255, 255, ${glass.borderOpacity})`,
                    }}
                  >
                    Frosted Glass Card
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Generated CSS</CardTitle>
              <CopyButton value={cssOutput} label="Copy CSS" />
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed">
                {cssOutput}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
