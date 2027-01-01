import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

import { calculateInvoiceTotals, formatMoney } from "@/lib/tools/pdf-invoice";

export type BusinessDocKind =
  | "receipt"
  | "quote"
  | "bill"
  | "expense"
  | "packing-slip";

export interface BusinessDocLineItem {
  description: string;
  secondary?: string; // SKU for packing slip, Category for expense, Date for expense
  tertiary?: string; // Merchant or notes
  quantity: number;
  unitPrice: number;
}

export interface BusinessDocumentInput {
  kind: BusinessDocKind;
  docNumber: string;
  primaryDate: string;
  secondaryDate?: string; // Valid Until / Period End / Ship Date
  extraField?: string; // Payment Method / Carrier & Tracking / Department
  currency: string;
  fromName: string;
  fromDetail: string;
  toName: string;
  toDetail: string;
  discountPercent: number;
  taxRatePercent: number;
  notes: string;
  items: BusinessDocLineItem[];
}

const DOC_TITLES: Record<BusinessDocKind, string> = {
  receipt: "PAYMENT RECEIPT",
  quote: "PRICE QUOTE / ESTIMATE",
  bill: "CUSTOMER BILL",
  expense: "EXPENSE REPORT",
  "packing-slip": "PACKING SLIP",
};

export async function generateBusinessDocumentPdf(
  input: BusinessDocumentInput
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const titleLabel = DOC_TITLES[input.kind];
  doc.setTitle(`${titleLabel} ${input.docNumber}`);
  doc.setAuthor(input.fromName || "OpenTools");
  doc.setCreator("OpenTools Browser Business PDF Suite");

  const page = doc.addPage([612, 792]);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const dark = rgb(0.1, 0.12, 0.18);
  const muted = rgb(0.42, 0.45, 0.52);
  const accent = rgb(0.06, 0.45, 0.72);
  const border = rgb(0.88, 0.9, 0.93);

  page.drawText(titleLabel, {
    x: 48,
    y: 730,
    size: 22,
    font: fontBold,
    color: accent,
  });

  page.drawText(`#${input.docNumber || "DOC-001"}`, {
    x: 48,
    y: 706,
    size: 11,
    font: fontBold,
    color: dark,
  });

  const dateLabel =
    input.kind === "packing-slip"
      ? "Ship Date"
      : input.kind === "receipt"
        ? "Paid Date"
        : input.kind === "expense"
          ? "Submitted"
          : "Date";
  page.drawText(`${dateLabel}: ${input.primaryDate || "-"}`, {
    x: 390,
    y: 736,
    size: 10,
    font: fontRegular,
    color: muted,
  });

  if (input.secondaryDate) {
    const secondLabel =
      input.kind === "quote"
        ? "Valid Until"
        : input.kind === "expense"
          ? "Period"
          : "Reference Date";
    page.drawText(`${secondLabel}: ${input.secondaryDate}`, {
      x: 390,
      y: 720,
      size: 10,
      font: fontRegular,
      color: muted,
    });
  }

  if (input.extraField) {
    const extraLabel =
      input.kind === "receipt"
        ? "Method"
        : input.kind === "packing-slip"
          ? "Carrier"
          : input.kind === "expense"
            ? "Dept"
            : "Terms";
    page.drawText(`${extraLabel}: ${input.extraField.slice(0, 28)}`, {
      x: 390,
      y: 704,
      size: 10,
      font: fontBold,
      color: dark,
    });
  }

  const fromHeader =
    input.kind === "packing-slip"
      ? "SHIP FROM"
      : input.kind === "expense"
        ? "EMPLOYEE"
        : "FROM";
  const toHeader =
    input.kind === "packing-slip"
      ? "SHIP TO"
      : input.kind === "expense"
        ? "APPROVER / DEPT"
        : input.kind === "receipt"
          ? "RECEIVED FROM"
          : "CUSTOMER";

  page.drawText(fromHeader, { x: 48, y: 664, size: 9, font: fontBold, color: muted });
  page.drawText((input.fromName || "-").slice(0, 38), {
    x: 48,
    y: 648,
    size: 11,
    font: fontBold,
    color: dark,
  });
  page.drawText((input.fromDetail || "").slice(0, 48), {
    x: 48,
    y: 632,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });

  page.drawText(toHeader, { x: 320, y: 664, size: 9, font: fontBold, color: muted });
  page.drawText((input.toName || "-").slice(0, 38), {
    x: 320,
    y: 648,
    size: 11,
    font: fontBold,
    color: dark,
  });
  page.drawText((input.toDetail || "").slice(0, 48), {
    x: 320,
    y: 632,
    size: 9.5,
    font: fontRegular,
    color: muted,
  });

  let y = 582;
  page.drawRectangle({
    x: 48,
    y: y - 6,
    width: 516,
    height: 22,
    color: rgb(0.95, 0.97, 0.99),
  });

  if (input.kind === "packing-slip") {
    page.drawText("SKU", { x: 56, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Item Description", { x: 145, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Qty", { x: 430, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Notes", { x: 480, y, size: 9.5, font: fontBold, color: dark });

    y -= 28;
    let totalUnits = 0;
    for (const item of input.items.slice(0, 16)) {
      totalUnits += Math.max(0, item.quantity);
      page.drawText((item.secondary || "-").slice(0, 12), {
        x: 56,
        y,
        size: 10,
        font: fontRegular,
        color: muted,
      });
      page.drawText((item.description || "Item").slice(0, 42), {
        x: 145,
        y,
        size: 10,
        font: fontRegular,
        color: dark,
      });
      page.drawText(String(item.quantity), {
        x: 430,
        y,
        size: 10,
        font: fontBold,
        color: dark,
      });
      page.drawText((item.tertiary || "").slice(0, 16), {
        x: 480,
        y,
        size: 9.5,
        font: fontRegular,
        color: muted,
      });

      page.drawLine({
        start: { x: 48, y: y - 8 },
        end: { x: 564, y: y - 8 },
        thickness: 0.5,
        color: border,
      });
      y -= 24;
    }

    y -= 10;
    page.drawText(`Total Line Items: ${input.items.length}`, {
      x: 48,
      y,
      size: 10.5,
      font: fontBold,
      color: dark,
    });
    page.drawText(`Total Units: ${totalUnits}`, {
      x: 430,
      y,
      size: 10.5,
      font: fontBold,
      color: accent,
    });
  } else if (input.kind === "expense") {
    page.drawText("Date", { x: 56, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Category", { x: 135, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Description / Merchant", { x: 230, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Amount", { x: 495, y, size: 9.5, font: fontBold, color: dark });

    y -= 28;
    let total = 0;
    for (const item of input.items.slice(0, 15)) {
      const amount = Math.max(0, item.unitPrice);
      total += amount;
      page.drawText((item.secondary || "-").slice(0, 12), {
        x: 56,
        y,
        size: 9.5,
        font: fontRegular,
        color: muted,
      });
      page.drawText((item.tertiary || "General").slice(0, 14), {
        x: 135,
        y,
        size: 9.5,
        font: fontRegular,
        color: dark,
      });
      page.drawText((item.description || "Expense").slice(0, 38), {
        x: 230,
        y,
        size: 10,
        font: fontRegular,
        color: dark,
      });
      page.drawText(formatMoney(amount, input.currency), {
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

    y -= 14;
    page.drawText("Total Reimbursement:", {
      x: 350,
      y,
      size: 11.5,
      font: fontBold,
      color: dark,
    });
    page.drawText(formatMoney(total, input.currency), {
      x: 495,
      y,
      size: 12,
      font: fontBold,
      color: accent,
    });
  } else {
    // receipt, quote, bill
    page.drawText("Description", { x: 56, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Qty", { x: 350, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Unit Price", { x: 405, y, size: 9.5, font: fontBold, color: dark });
    page.drawText("Amount", { x: 495, y, size: 9.5, font: fontBold, color: dark });

    y -= 28;
    for (const item of input.items.slice(0, 14)) {
      const lineTotal = Math.max(0, item.quantity) * Math.max(0, item.unitPrice);
      page.drawText((item.description || "Item").slice(0, 46), {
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

    const totals = calculateInvoiceTotals(
      input.items,
      input.taxRatePercent,
      input.discountPercent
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

    if (input.discountPercent > 0) {
      y -= 18;
      page.drawText(`Discount (${input.discountPercent}%):`, {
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

    if (input.taxRatePercent > 0) {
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
    }

    y -= 22;
    const totalLabel = input.kind === "receipt" ? "Amount Paid:" : "Total:";
    page.drawText(totalLabel, { x: 405, y, size: 12, font: fontBold, color: dark });
    page.drawText(formatMoney(totals.total, input.currency), {
      x: 495,
      y,
      size: 12,
      font: fontBold,
      color: accent,
    });
  }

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
