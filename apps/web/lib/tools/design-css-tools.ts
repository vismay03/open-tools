export interface GradientStopItem {
  color: string;
  position: number;
}

export interface FullGradientConfig {
  kind: "linear" | "radial" | "conic";
  angle: number;
  stops: GradientStopItem[];
}

export function buildFullGradientValue(cfg: FullGradientConfig): string {
  const stopStr = cfg.stops
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((s) => `${s.color} ${s.position}%`)
    .join(", ");

  if (cfg.kind === "radial") {
    return `radial-gradient(circle at center, ${stopStr})`;
  }
  if (cfg.kind === "conic") {
    return `conic-gradient(from ${cfg.angle}deg at 50% 50%, ${stopStr})`;
  }
  return `linear-gradient(${cfg.angle}deg, ${stopStr})`;
}

export function buildFullGradientCss(cfg: FullGradientConfig): string {
  return `background: ${buildFullGradientValue(cfg)};`;
}

export interface BoxShadowLayer {
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

function hexToRgba(hex: string, opacity: number): string {
  const clean = hex.replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const num = parseInt(full.slice(0, 6), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function buildLayeredBoxShadowValue(layers: BoxShadowLayer[]): string {
  if (layers.length === 0) return "none";
  return layers
    .map((l) => {
      const prefix = l.inset ? "inset " : "";
      return `${prefix}${l.offsetX}px ${l.offsetY}px ${l.blur}px ${l.spread}px ${hexToRgba(l.color, l.opacity)}`;
    })
    .join(",\n  ");
}

export function buildLayeredBoxShadowCss(layers: BoxShadowLayer[]): string {
  return `box-shadow: ${buildLayeredBoxShadowValue(layers)};`;
}

export interface BorderRadiusConfig {
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
  unit: "px" | "%";
}

export function buildBorderRadiusValue(cfg: BorderRadiusConfig): string {
  const u = cfg.unit;
  const { topLeft, topRight, bottomRight, bottomLeft } = cfg;
  if (
    topLeft === topRight &&
    topRight === bottomRight &&
    bottomRight === bottomLeft
  ) {
    return `${topLeft}${u}`;
  }
  return `${topLeft}${u} ${topRight}${u} ${bottomRight}${u} ${bottomLeft}${u}`;
}

export function buildBorderRadiusCss(cfg: BorderRadiusConfig): string {
  return `border-radius: ${buildBorderRadiusValue(cfg)};`;
}

export interface TextShadowLayer {
  offsetX: number;
  offsetY: number;
  blur: number;
  color: string;
  opacity: number;
}

export function buildTextShadowValue(layers: TextShadowLayer[]): string {
  if (layers.length === 0) return "none";
  return layers
    .map(
      (l) =>
        `${l.offsetX}px ${l.offsetY}px ${l.blur}px ${hexToRgba(l.color, l.opacity)}`
    )
    .join(",\n  ");
}

export function buildTextShadowCss(layers: TextShadowLayer[]): string {
  return `text-shadow: ${buildTextShadowValue(layers)};`;
}

export interface GlassmorphismConfig {
  blurPx: number;
  saturatePct: number;
  bgOpacity: number;
  borderOpacity: number;
  tintHex: string;
}

export function buildGlassmorphismCss(cfg: GlassmorphismConfig): string {
  const bg = hexToRgba(cfg.tintHex, cfg.bgOpacity);
  const border = hexToRgba("#ffffff", cfg.borderOpacity);
  return [
    `background: ${bg};`,
    `backdrop-filter: blur(${cfg.blurPx}px) saturate(${cfg.saturatePct}%);`,
    `-webkit-backdrop-filter: blur(${cfg.blurPx}px) saturate(${cfg.saturatePct}%);`,
    `border: 1px solid ${border};`,
  ].join("\n");
}

export const TYPE_SCALE_RATIOS = [
  { name: "Minor Second", ratio: 1.067 },
  { name: "Major Second", ratio: 1.125 },
  { name: "Minor Third", ratio: 1.2 },
  { name: "Major Third", ratio: 1.25 },
  { name: "Perfect Fourth", ratio: 1.333 },
  { name: "Augmented Fourth", ratio: 1.414 },
  { name: "Perfect Fifth", ratio: 1.5 },
  { name: "Golden Ratio", ratio: 1.618 },
];

export interface TypeScaleStep {
  token: string;
  step: number;
  px: number;
  rem: number;
}

export function generateTypeScale(basePx: number, ratio: number): TypeScaleStep[] {
  const defs = [
    { token: "xs", step: -2 },
    { token: "sm", step: -1 },
    { token: "base", step: 0 },
    { token: "lg", step: 1 },
    { token: "xl", step: 2 },
    { token: "2xl", step: 3 },
    { token: "3xl", step: 4 },
    { token: "4xl", step: 5 },
  ];

  return defs.map((d) => {
    const px = Number((basePx * Math.pow(ratio, d.step)).toFixed(2));
    const rem = Number((px / 16).toFixed(3));
    return { token: d.token, step: d.step, px, rem };
  });
}

export interface SpacingScaleStep {
  token: string;
  multiplier: number;
  px: number;
  rem: number;
}

export function generateSpacingScale(
  baseUnitPx: number,
  rootFontPx = 16
): SpacingScaleStep[] {
  const multipliers = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16];
  return multipliers.map((m) => {
    const px = Number((baseUnitPx * m).toFixed(2));
    const rem = Number((px / Math.max(1, rootFontPx)).toFixed(4));
    const token = String(m).replace(".", "_");
    return { token: `space-${token}`, multiplier: m, px, rem };
  });
}

export interface FontPairingPreset {
  id: string;
  name: string;
  mood: string;
  headingFont: string;
  headingWeight: number;
  bodyFont: string;
  bodyWeight: number;
}

export const FONT_PAIRINGS: FontPairingPreset[] = [
  {
    id: "modern-sans",
    name: "Modern Geometric",
    mood: "SaaS & Dashboards",
    headingFont: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    headingWeight: 700,
    bodyFont: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    bodyWeight: 400,
  },
  {
    id: "editorial-serif",
    name: "Editorial Contrast",
    mood: "Publishing & Blogs",
    headingFont: "Georgia, 'Times New Roman', serif",
    headingWeight: 700,
    bodyFont: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    bodyWeight: 400,
  },
  {
    id: "technical-mono",
    name: "Developer Docs",
    mood: "Technical & APIs",
    headingFont: "ui-monospace, 'Cascadia Code', Consolas, monospace",
    headingWeight: 700,
    bodyFont: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    bodyWeight: 400,
  },
  {
    id: "classic-serif",
    name: "Classic Literary",
    mood: "Long-form Reading",
    headingFont: "'Palatino Linotype', 'Book Antiqua', Georgia, serif",
    headingWeight: 700,
    bodyFont: "Georgia, serif",
    bodyWeight: 400,
  },
];
