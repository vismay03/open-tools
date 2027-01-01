export const FAVICON_SIZES = [16, 32, 48, 180, 192, 512] as const;

export interface GeneratedFaviconItem {
  size: number;
  dataUrl: string;
  blob: Blob;
}

export async function generateFaviconPackInBrowser(
  file: File,
  options: {
    paddingPct: number;
    borderRadiusPct: number;
    backgroundColor: string | null;
  }
): Promise<GeneratedFaviconItem[]> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not load image"));
      el.src = objectUrl;
    });

    const outputs: GeneratedFaviconItem[] = [];

    for (const size of FAVICON_SIZES) {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context is unavailable.");

      const radius = (size * Math.min(50, Math.max(0, options.borderRadiusPct))) / 100;
      if (radius > 0) {
        ctx.beginPath();
        ctx.roundRect(0, 0, size, size, radius);
        ctx.clip();
      }

      if (options.backgroundColor) {
        ctx.fillStyle = options.backgroundColor;
        ctx.fillRect(0, 0, size, size);
      }

      const pad = (size * Math.min(35, Math.max(0, options.paddingPct))) / 100;
      const avail = Math.max(1, size - pad * 2);
      const scale = Math.min(avail / img.naturalWidth, avail / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      ctx.drawImage(img, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("PNG export failed"))),
          "image/png"
        );
      });
      outputs.push({
        size,
        blob,
        dataUrl: canvas.toDataURL("image/png"),
      });
    }

    return outputs;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface OgCardOptions {
  badge: string;
  title: string;
  subtitle: string;
  footer: string;
  bgStart: string;
  bgEnd: string;
  textColor: string;
  accentColor: string;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function renderOgCardToCanvas(
  canvas: HTMLCanvasElement,
  opts: OgCardOptions
): void {
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 1200, 630);
  grad.addColorStop(0, opts.bgStart);
  grad.addColorStop(1, opts.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle decorative glow
  ctx.fillStyle = opts.accentColor;
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.arc(1030, 110, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Badge pill
  if (opts.badge.trim()) {
    ctx.font = "600 24px sans-serif";
    const badgeWidth = ctx.measureText(opts.badge).width + 44;
    ctx.fillStyle = opts.accentColor;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.roundRect(84, 88, badgeWidth, 46, 23);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = opts.accentColor;
    ctx.fillText(opts.badge, 106, 119);
  }

  // Title
  ctx.fillStyle = opts.textColor;
  ctx.font = "700 64px sans-serif";
  const titleLines = wrapCanvasLines(ctx, opts.title, 1030).slice(0, 3);
  let y = 215;
  for (const line of titleLines) {
    ctx.fillText(line, 84, y);
    y += 78;
  }

  // Subtitle
  ctx.globalAlpha = 0.8;
  ctx.font = "400 32px sans-serif";
  const subLines = wrapCanvasLines(ctx, opts.subtitle, 1000).slice(0, 2);
  y += 12;
  for (const line of subLines) {
    ctx.fillText(line, 84, y);
    y += 44;
  }
  ctx.globalAlpha = 1;

  // Footer
  if (opts.footer.trim()) {
    ctx.fillStyle = opts.accentColor;
    ctx.font = "600 26px monospace";
    ctx.fillText(opts.footer, 84, 556);
  }
}
