export type RasterFormat = "image/png" | "image/webp" | "image/jpeg";

export interface SvgDimensions {
  width: number;
  height: number;
}

export function parseSvgDimensions(svgMarkup: string): SvgDimensions {
  const widthMatch = /\bwidth\s*=\s*["'](\d+(?:\.\d+)?)(?:px)?["']/i.exec(
    svgMarkup
  );
  const heightMatch = /\bheight\s*=\s*["'](\d+(?:\.\d+)?)(?:px)?["']/i.exec(
    svgMarkup
  );
  if (widthMatch && heightMatch) {
    return {
      width: Math.max(1, Math.round(Number(widthMatch[1]))),
      height: Math.max(1, Math.round(Number(heightMatch[1]))),
    };
  }

  const viewBoxMatch =
    /\bviewBox\s*=\s*["'][\d.-]+\s+[\d.-]+\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)["']/i.exec(
      svgMarkup
    );
  if (viewBoxMatch) {
    return {
      width: Math.max(1, Math.round(Number(viewBoxMatch[1]))),
      height: Math.max(1, Math.round(Number(viewBoxMatch[2]))),
    };
  }

  return { width: 512, height: 512 };
}

export function sanitizeSvgForRaster(svgMarkup: string): string {
  const trimmed = svgMarkup.trim();
  if (!/<svg[\s>]/i.test(trimmed)) {
    throw new Error("Input does not contain an <svg> root element.");
  }

  // Strip script elements and inline event handlers before rasterizing
  let safe = trimmed.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  safe = safe.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  if (!/\bxmlns=/.test(safe)) {
    safe = safe.replace(
      /<svg\b/i,
      '<svg xmlns="http://www.w3.org/2000/svg"'
    );
  }
  return safe;
}

export async function rasterizeSvgInBrowser(
  svgMarkup: string,
  options: {
    width: number;
    height: number;
    format: RasterFormat;
    quality: number;
    backgroundColor: string | null;
  }
): Promise<{ blob: Blob; dataUrl: string }> {
  const safeSvg = sanitizeSvgForRaster(svgMarkup);
  const svgBlob = new Blob([safeSvg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not render SVG markup."));
      el.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, options.width);
    canvas.height = Math.max(1, options.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }

    if (options.backgroundColor) {
      ctx.fillStyle = options.backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (options.format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (res) => (res ? resolve(res) : reject(new Error("Export failed"))),
        options.format,
        options.format === "image/png" ? undefined : options.quality
      );
    });

    const dataUrl = canvas.toDataURL(
      options.format,
      options.format === "image/png" ? undefined : options.quality
    );

    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export const SAMPLE_SVG = `<svg width="240" height="240" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="240" height="240" rx="44" fill="#18181B"/>
  <circle cx="120" cy="120" r="68" stroke="#38BDF8" stroke-width="14"/>
  <path d="M92 122L112 142L152 100" stroke="#34D399" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
