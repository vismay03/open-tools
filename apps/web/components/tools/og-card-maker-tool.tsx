"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";

import {
  renderOgCardToCanvas,
  type OgCardOptions,
} from "@/lib/tools/social-favicon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const OG_PRESETS = [
  {
    name: "Midnight Indigo",
    bgStart: "#0f172a",
    bgEnd: "#312e81",
    textColor: "#f8fafc",
    accentColor: "#818cf8",
  },
  {
    name: "Emerald Dark",
    bgStart: "#052e16",
    bgEnd: "#064e3b",
    textColor: "#ecfdf5",
    accentColor: "#34d399",
  },
  {
    name: "Clean Light",
    bgStart: "#f8fafc",
    bgEnd: "#e0e7ff",
    textColor: "#0f172a",
    accentColor: "#4f46e5",
  },
];

export function OgCardMakerTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [options, setOptions] = useState<OgCardOptions>({
    badge: "BROWSER-ONLY TOOLKIT",
    title: "Build faster with private client-side developer utilities",
    subtitle: "32+ tools running locally in your browser with zero uploads.",
    footer: "OpenTools.local",
    bgStart: "#0f172a",
    bgEnd: "#312e81",
    textColor: "#f8fafc",
    accentColor: "#818cf8",
  });

  useEffect(() => {
    if (canvasRef.current) {
      renderOgCardToCanvas(canvasRef.current, options);
    }
  }, [options]);

  function handleDownload() {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "og-card-1200x630.png";
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Themes:
            </span>
            {OG_PRESETS.map((preset) => (
              <Button
                key={preset.name}
                size="sm"
                variant="outline"
                onClick={() =>
                  setOptions((o) => ({
                    ...o,
                    bgStart: preset.bgStart,
                    bgEnd: preset.bgEnd,
                    textColor: preset.textColor,
                    accentColor: preset.accentColor,
                  }))
                }
              >
                {preset.name}
              </Button>
            ))}
          </div>
          <Button size="sm" onClick={handleDownload}>
            <Download className="h-3.5 w-3.5" />
            Download 1200×630 PNG
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Card Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-muted-foreground">Badge</span>
              <Input
                value={options.badge}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, badge: e.target.value }))
                }
              />
            </label>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Headline</span>
              <Input
                value={options.title}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, title: e.target.value }))
                }
              />
            </label>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Subtitle</span>
              <Input
                value={options.subtitle}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, subtitle: e.target.value }))
                }
              />
            </label>
            <label className="block space-y-1">
              <span className="text-muted-foreground">Footer URL / Brand</span>
              <Input
                value={options.footer}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, footer: e.target.value }))
                }
              />
            </label>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <label className="flex items-center justify-between rounded-lg border px-2.5 py-1.5">
                <span>Start</span>
                <input
                  type="color"
                  value={options.bgStart}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, bgStart: e.target.value }))
                  }
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border px-2.5 py-1.5">
                <span>End</span>
                <input
                  type="color"
                  value={options.bgEnd}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, bgEnd: e.target.value }))
                  }
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border px-2.5 py-1.5">
                <span>Text</span>
                <input
                  type="color"
                  value={options.textColor}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, textColor: e.target.value }))
                  }
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border px-2.5 py-1.5">
                <span>Accent</span>
                <input
                  type="color"
                  value={options.accentColor}
                  onChange={(e) =>
                    setOptions((o) => ({ ...o, accentColor: e.target.value }))
                  }
                />
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Open Graph Preview (1200 × 630)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <canvas
              ref={canvasRef}
              className="w-full rounded-xl border shadow-sm"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
