import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceInput {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  fromName: string;
  fromEmail: string;
  fromAddress: string;
  toName: string;
  toEmail: string;
  toAddress: string;
  discountPercent?: number;
  taxRatePercent: number;
  notes: string;
  items: InvoiceLineItem[];
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableSubtotal: number;
  taxAmount: number;
  total: number;
}

export function calculateInvoiceTotals(
  items: InvoiceLineItem[],
  taxRatePercent: number,
  discountPercent = 0
): InvoiceTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice),
    0
  );
  const clampedDiscount = Math.max(0, Math.min(100, discountPercent));
  const discountAmount = subtotal * (clampedDiscount / 100);
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableSubtotal * (Math.max(0, taxRatePercent) / 100);
  return {
    subtotal,
    discountAmount,
    taxableSubtotal,
    taxAmount,
    total: taxableSubtotal + taxAmount,
  };
}

export function formatMoney(amount: number, currency: string): string {
  const symbol =
    currency === "EUR"
      ? "€"
      : currency === "GBP"
        ? "£"
        : currency === "INR"
          ? "₹"
          : "$";
  return `${symbol}${amount.toFixed(2)}`;
}

export async function generateInvoicePdfBytes(
  input: InvoiceInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Invoice ${input.invoiceNumber}`);
  doc.setAuthor(input.fromName || "OpenTools");
  doc.setCreator("OpenTools Browser PDF Invoice Generator");

  const page = doc.addPage([612, 792]);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const dark = rgb(0.1, 0.12, 0.18);
  const muted = rgb(0.42, 0.45, 0.52);
  const accent = rgb(0.27, 0.34, 0.88);
  const border = rgb(0.88, 0.9, 0.93);

  page.drawText("INVOICE", {
    x: 48,
    y: 730,
    size: 26,
    font: fontBold,
    color: accent,
  });

  page.drawText(`#${input.invoiceNumber || "INV-001"}`, {
    x: 48,
    y: 706,
    size: 11,
    font: fontBold,
    color: dark,
  });

  page.drawText(`Issued: ${input.issueDate || "-"}`, {
    x: 410,
    y: 736,
    size: 10,
    font: fontRegular,
    color: muted,
  });
  page.drawText(`Due: ${input.dueDate || "-"}`, {
    x: 410,
    y: 720,
    size: 10,
    font: fontRegular,
    color: muted,
  });

  page.drawText("FROM", { x: 48, y: 664, size: 9, font: fontBold, color: muted });
  page.drawText(input.fromName || "Your Company", {
    x: 48,
    y: 648,
    size: 11,
    font: fontBold,
    color: dark,
  });
  page.drawText(input.fromEmail || "", {
    x: 48,
    y: 634,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(input.fromAddress || "", {
    x: 48,
    y: 620,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });

  page.drawText("BILL TO", { x: 320, y: 664, size: 9, font: fontBold, color: muted });
  page.drawText(input.toName || "Client Name", {
    x: 320,
    y: 648,
    size: 11,
    font: fontBold,
    color: dark,
  });
  page.drawText(input.toEmail || "", {
    x: 320,
    y: 634,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });
  page.drawText(input.toAddress || "", {
    x: 320,
    y: 620,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });

  let y = 572;
  page.drawRectangle({
    x: 48,
    y: y - 6,
    width: 516,
    height: 22,
    color: rgb(0.95, 0.96, 0.99),
  });
  page.drawText("Description", { x: 56, y, size: 9.5, font: fontBold, color: dark });
  page.drawText("Qty", { x: 350, y, size: 9.5, font: fontBold, color: dark });
  page.drawText("Unit Price", { x: 405, y, size: 9.5, font: fontBold, color: dark });
  page.drawText("Amount", { x: 495, y, size: 9.5, font: fontBold, color: dark });

  y -= 28;
  for (const item of input.items.slice(0, 14)) {
    const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
    page.drawText((item.description || "Item").slice(0, 48), {
      x: 56,
      y,
      size: 10,
      font: fontRegular,
      color: dark,
    });
    page.drawText(String(item.quantity), {
      x: 350,
      y,
      size: 10,
      font: fontRegular,
      color: dark,
    });
    page.drawText(formatMoney(item.unitPrice, input.currency), {
      x: 405,
      y,
      size: 10,
      font: fontRegular,
      color: dark,
    });
    page.drawText(formatMoney(lineTotal, input.currency), {
      x: 495,
      y,
      size: 10,
      font: fontBold,
      color: dark,
    });

    page.drawLine({
      start: { x: 48, y: y - 8 },
      end: { x: 564, y: y - 8 },
      thickness: 0.5,
      color: border,
    });
    y -= 24;
  }

  const discountPct = input.discountPercent ?? 0;
  const totals = calculateInvoiceTotals(
    input.items,
    input.taxRatePercent,
    discountPct
  );
  y -= 10;
  page.drawText("Subtotal:", { x: 405, y, size: 10, font: fontRegular, color: muted });
  page.drawText(formatMoney(totals.subtotal, input.currency), {
    x: 495,
    y,
    size: 10,
    font: fontRegular,
    color: dark,
  });

  if (discountPct > 0) {
    y -= 18;
    page.drawText(`Discount (${discountPct}%):`, {
      x: 405,
      y,
      size: 10,
      font: fontRegular,
      color: muted,
    });
    page.drawText(`-${formatMoney(totals.discountAmount, input.currency)}`, {
      x: 495,
      y,
      size: 10,
      font: fontRegular,
      color: dark,
    });
  }

  y -= 18;
  page.drawText(`Tax (${input.taxRatePercent}%):`, {
    x: 405,
    y,
    size: 10,
    font: fontRegular,
    color: muted,
  });
  page.drawText(formatMoney(totals.taxAmount, input.currency), {
    x: 495,
    y,
    size: 10,
    font: fontRegular,
    color: dark,
  });

  y -= 22;
  page.drawText("Total:", { x: 405, y, size: 12, font: fontBold, color: dark });
  page.drawText(formatMoney(totals.total, input.currency), {
    x: 495,
    y,
    size: 12,
    font: fontBold,
    color: accent,
  });

  if (input.notes.trim()) {
    page.drawText("Notes", { x: 48, y: 110, size: 9.5, font: fontBold, color: muted });
    page.drawText(input.notes.trim().slice(0, 180), {
      x: 48,
      y: 94,
      size: 9.5,
      font: fontRegular,
      color: dark,
    });
  }

  return doc.save();
}
