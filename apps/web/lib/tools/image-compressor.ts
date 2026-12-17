export type OutputImageFormat = "image/webp" | "image/jpeg" | "image/png";

export interface ImageCompressOptions {
  format: OutputImageFormat;
  quality: number; // 0.1 - 1.0
  maxWidth: number;
  maxHeight: number;
}

export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  compressedSize: number;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image file"));
    img.src = src;
  });
}

export async function compressImageInBrowser(
  file: File,
  options: ImageCompressOptions
): Promise<CompressedImageResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;

    let targetWidth = originalWidth;
    let targetHeight = originalHeight;

    if (options.maxWidth > 0 && targetWidth > options.maxWidth) {
      const ratio = options.maxWidth / targetWidth;
      targetWidth = options.maxWidth;
      targetHeight = Math.round(targetHeight * ratio);
    }

    if (options.maxHeight > 0 && targetHeight > options.maxHeight) {
      const ratio = options.maxHeight / targetHeight;
      targetHeight = options.maxHeight;
      targetWidth = Math.round(targetWidth * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, targetWidth);
    canvas.height = Math.max(1, targetHeight);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable in this browser.");
    }

    if (options.format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Failed to encode image"));
        },
        options.format,
        options.format === "image/png" ? undefined : options.quality
      );
    });

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read output blob"));
      reader.readAsDataURL(blob);
    });

    return {
      blob,
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      originalWidth,
      originalHeight,
      originalSize: file.size,
      compressedSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
