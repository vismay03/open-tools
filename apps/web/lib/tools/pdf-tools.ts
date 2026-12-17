import {
  PDFDocument,
  StandardFonts,
  degrees,
  rgb,
} from "pdf-lib";

export interface PdfPageInfo {
  pageNumber: number;
  width: number;
  height: number;
  rotation: number;
}

export interface PdfMetadataInfo {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
}

export interface PdfInspectionResult {
  pageCount: number;
  pages: PdfPageInfo[];
  metadata: PdfMetadataInfo;
}

export async function inspectPdfBytes(
  bytes: Uint8Array
): Promise<PdfInspectionResult> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = doc.getPages().map((page, index) => {
    const size = page.getSize();
    return {
      pageNumber: index + 1,
      width: Math.round(size.width),
      height: Math.round(size.height),
      rotation: page.getRotation().angle,
    };
  });

  return {
    pageCount: pages.length,
    pages,
    metadata: {
      title: doc.getTitle() ?? "",
      author: doc.getAuthor() ?? "",
      subject: doc.getSubject() ?? "",
      keywords: doc.getKeywords() ?? "",
      creator: doc.getCreator() ?? "",
      producer: doc.getProducer() ?? "",
    },
  };
}

export async function mergePdfBytesList(
  inputs: Uint8Array[]
): Promise<Uint8Array> {
  if (inputs.length === 0) {
    throw new Error("Select at least one PDF file to merge.");
  }

  const merged = await PDFDocument.create();
  for (const bytes of inputs) {
    const src = await PDFDocument.load(bytes);
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
  }
  return merged.save();
}

export function parsePageRanges(expr: string, totalPages: number): number[] {
  const trimmed = expr.trim();
  if (!trimmed) {
    throw new Error("Enter a page range such as 1-3, 5.");
  }

  const indices: number[] = [];
  const seen = new Set<number>();

  for (const segment of trimmed.split(",")) {
    const part = segment.trim();
    if (!part) continue;

    if (part.includes("-")) {
      const bounds = part.split("-");
      if (bounds.length !== 2) {
        throw new Error(`Invalid range "${part}".`);
      }
      const start = Number(bounds[0]?.trim());
      const end = Number(bounds[1]?.trim());
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end > totalPages ||
        start > end
      ) {
        throw new Error(
          `Range "${part}" is out of bounds (1-${totalPages}).`
        );
      }
      for (let p = start; p <= end; p++) {
        const idx = p - 1;
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
    } else {
      const pageNum = Number(part);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
        throw new Error(
          `Page "${part}" is out of bounds (1-${totalPages}).`
        );
      }
      const idx = pageNum - 1;
      if (!seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
    }
  }

  if (indices.length === 0) {
    throw new Error("No valid pages specified.");
  }
  return indices;
}

export async function extractPdfPages(
  bytes: Uint8Array,
  zeroBasedIndices: number[]
): Promise<Uint8Array> {
  if (zeroBasedIndices.length === 0) {
    throw new Error("Select at least one page to extract.");
  }
  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, zeroBasedIndices);
  for (const page of copied) {
    out.addPage(page);
  }
  return out.save();
}

export async function splitPdfToSinglePages(
  bytes: Uint8Array
): Promise<{ pageNumber: number; bytes: Uint8Array }[]> {
  const src = await PDFDocument.load(bytes);
  const count = src.getPageCount();
  const results: { pageNumber: number; bytes: Uint8Array }[] = [];

  for (let i = 0; i < count; i++) {
    const out = await PDFDocument.create();
    const [copied] = await out.copyPages(src, [i]);
    if (copied) {
      out.addPage(copied);
    }
    results.push({ pageNumber: i + 1, bytes: await out.save() });
  }

  return results;
}

export interface PdfPagePlan {
  sourceIndex: number;
  addedRotation: 0 | 90 | 180 | 270;
}

export async function rotateAndReorderPdf(
  bytes: Uint8Array,
  plans: PdfPagePlan[]
): Promise<Uint8Array> {
  if (plans.length === 0) {
    throw new Error("Keep at least one page in the PDF.");
  }

  const src = await PDFDocument.load(bytes);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(
    src,
    plans.map((p) => p.sourceIndex)
  );

  copied.forEach((page, idx) => {
    const plan = plans[idx];
    if (plan && plan.addedRotation !== 0) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + plan.addedRotation) % 360));
    }
    out.addPage(page);
  });

  return out.save();
}

export type ImagePdfPageSize = "fit" | "a4" | "letter";

const PAGE_DIMENSIONS: Record<Exclude<ImagePdfPageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export async function imagesToPdfBytes(
  images: { bytes: Uint8Array; mimeType: "image/png" | "image/jpeg" }[],
  options: { pageSize: ImagePdfPageSize; marginPt: number }
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error("Add at least one image.");
  }

  const pdf = await PDFDocument.create();

  for (const item of images) {
    const embedded =
      item.mimeType === "image/png"
        ? await pdf.embedPng(item.bytes)
        : await pdf.embedJpg(item.bytes);

    if (options.pageSize === "fit") {
      const margin = Math.max(0, options.marginPt);
      const page = pdf.addPage([
        embedded.width + margin * 2,
        embedded.height + margin * 2,
      ]);
      page.drawImage(embedded, {
        x: margin,
        y: margin,
        width: embedded.width,
        height: embedded.height,
      });
    } else {
      const [pageW, pageH] = PAGE_DIMENSIONS[options.pageSize];
      const page = pdf.addPage([pageW, pageH]);
      const margin = Math.max(0, Math.min(options.marginPt, Math.min(pageW, pageH) / 3));
      const availW = pageW - margin * 2;
      const availH = pageH - margin * 2;
      const scale = Math.min(availW / embedded.width, availH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      page.drawImage(embedded, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  return pdf.save();
}

export async function updatePdfMetadataAndWatermark(
  bytes: Uint8Array,
  metadata: Partial<PdfMetadataInfo>,
  watermark?: { text: string; opacity: number; fontSize: number }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);

  if (metadata.title !== undefined) doc.setTitle(metadata.title);
  if (metadata.author !== undefined) doc.setAuthor(metadata.author);
  if (metadata.subject !== undefined) doc.setSubject(metadata.subject);
  if (metadata.keywords !== undefined) {
    doc.setKeywords(
      metadata.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    );
  }
  if (metadata.creator !== undefined) doc.setCreator(metadata.creator);

  if (watermark && watermark.text.trim()) {
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const label = watermark.text.trim();
    const fontSize = Math.max(12, Math.min(120, watermark.fontSize));
    const opacity = Math.max(0.05, Math.min(1, watermark.opacity));
    const textWidth = font.widthOfTextAtSize(label, fontSize);

    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      const angleRad = Math.PI / 4;
      const dx = (textWidth / 2) * Math.cos(angleRad);
      const dy = (textWidth / 2) * Math.sin(angleRad);
      page.drawText(label, {
        x: width / 2 - dx,
        y: height / 2 - dy,
        size: fontSize,
        font,
        color: rgb(0.45, 0.45, 0.45),
        opacity,
        rotate: degrees(45),
      });
    }
  }

  return doc.save();
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
