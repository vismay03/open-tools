export interface GradientConfig {
  kind: "linear" | "radial";
  angle: number;
  colorStart: string;
  colorMid: string;
  useMid: boolean;
  colorEnd: string;
}

export interface ShadowConfig {
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

export interface GlassConfig {
  blurPx: number;
  bgOpacity: number;
  borderOpacity: number;
  tintHex: string;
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

export function buildGradientCss(cfg: GradientConfig): string {
  const stops = cfg.useMid
    ? `${cfg.colorStart} 0%, ${cfg.colorMid} 50%, ${cfg.colorEnd} 100%`
    : `${cfg.colorStart} 0%, ${cfg.colorEnd} 100%`;

  if (cfg.kind === "radial") {
    return `background: radial-gradient(circle at center, ${stops});`;
  }
  return `background: linear-gradient(${cfg.angle}deg, ${stops});`;
}

export function buildGradientValue(cfg: GradientConfig): string {
  const stops = cfg.useMid
    ? `${cfg.colorStart} 0%, ${cfg.colorMid} 50%, ${cfg.colorEnd} 100%`
    : `${cfg.colorStart} 0%, ${cfg.colorEnd} 100%`;

  return cfg.kind === "radial"
    ? `radial-gradient(circle at center, ${stops})`
    : `linear-gradient(${cfg.angle}deg, ${stops})`;
}

export function buildShadowCss(cfg: ShadowConfig): string {
  const rgba = hexToRgba(cfg.color, cfg.opacity);
  const insetPrefix = cfg.inset ? "inset " : "";
  return `box-shadow: ${insetPrefix}${cfg.offsetX}px ${cfg.offsetY}px ${cfg.blur}px ${cfg.spread}px ${rgba};`;
}

export function buildShadowValue(cfg: ShadowConfig): string {
  const rgba = hexToRgba(cfg.color, cfg.opacity);
  const insetPrefix = cfg.inset ? "inset " : "";
  return `${insetPrefix}${cfg.offsetX}px ${cfg.offsetY}px ${cfg.blur}px ${cfg.spread}px ${rgba}`;
}

export function buildGlassCss(cfg: GlassConfig): string {
  const bg = hexToRgba(cfg.tintHex, cfg.bgOpacity);
  const border = hexToRgba("#ffffff", cfg.borderOpacity);
  return [
    `background: ${bg};`,
    `backdrop-filter: blur(${cfg.blurPx}px);`,
    `-webkit-backdrop-filter: blur(${cfg.blurPx}px);`,
    `border: 1px solid ${border};`,
  ].join("\n");
}
