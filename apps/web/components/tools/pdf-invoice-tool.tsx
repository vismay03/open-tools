"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";

import {
  calculateInvoiceTotals,
  formatMoney,
  generateInvoicePdfBytes,
  type InvoiceInput,
} from "@/lib/tools/pdf-invoice";
import { downloadPdfBytes } from "@/lib/tools/pdf-tools";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function PdfInvoiceTool() {
  const [invoice, setInvoice] = useState<InvoiceInput>({
    invoiceNumber: "INV-2026-001",
    issueDate: "2026-12-30",
    dueDate: "2027-01-14",
    currency: "USD",
    fromName: "Northwind Studio LLC",
    fromEmail: "billing@northwind.dev",
    fromAddress: "120 Market St, San Francisco, CA",
    toName: "Acme Corp",
    toEmail: "accounts@acme.com",
    toAddress: "500 Pine Ave, Seattle, WA",
    discountPercent: 0,
    taxRatePercent: 8,
    notes: "Thank you for your business. Payment due within 15 days.",
    items: [
      { description: "Frontend Architecture & UI System", quantity: 1, unitPrice: 1800 },
      { description: "Client-side PDF Tooling Module", quantity: 2, unitPrice: 650 },
    ],
  });
  const [busy, setBusy] = useState(false);

  const totals = useMemo(
    () =>
      calculateInvoiceTotals(
        invoice.items,
        invoice.taxRatePercent,
        invoice.discountPercent ?? 0
      ),
    [invoice.items, invoice.taxRatePercent, invoice.discountPercent]
  );

  function updateItem(
    index: number,
    patch: Partial<InvoiceInput["items"][number]>
  ) {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
  }

  async function handleGeneratePdf() {
    setBusy(true);
    try {
      const pdfBytes = await generateInvoicePdfBytes(invoice);
      downloadPdfBytes(pdfBytes, `${invoice.invoiceNumber || "invoice"}.pdf`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            {(["USD", "EUR", "GBP", "INR"] as const).map((cur) => (
              <Button
                key={cur}
                size="sm"
                variant={invoice.currency === cur ? "default" : "outline"}
                onClick={() => setInvoice((p) => ({ ...p, currency: cur }))}
              >
                {cur}
              </Button>
            ))}
          </div>

          <Button size="sm" onClick={handleGeneratePdf} disabled={busy}>
            <Download className="h-3.5 w-3.5" />
            {busy ? "Generating..." : "Download Vector PDF"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Invoice Metadata &amp; Parties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="text-muted-foreground">Invoice #</span>
                <Input
                  value={invoice.invoiceNumber}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, invoiceNumber: e.target.value }))
                  }
                />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground">Issue Date</span>
                <Input
                  type="date"
                  value={invoice.issueDate}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, issueDate: e.target.value }))
                  }
                />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground">Due Date</span>
                <Input
                  type="date"
                  value={invoice.dueDate}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, dueDate: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="font-medium text-muted-foreground">From</div>
                <Input
                  value={invoice.fromName}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, fromName: e.target.value }))
                  }
                  placeholder="Company / Name"
                />
                <Input
                  value={invoice.fromEmail}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, fromEmail: e.target.value }))
                  }
                  placeholder="Email"
                />
                <Input
                  value={invoice.fromAddress}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, fromAddress: e.target.value }))
                  }
                  placeholder="Address"
                />
              </div>

              <div className="space-y-2">
                <div className="font-medium text-muted-foreground">Bill To</div>
                <Input
                  value={invoice.toName}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, toName: e.target.value }))
                  }
                  placeholder="Client Name"
                />
                <Input
                  value={invoice.toEmail}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, toEmail: e.target.value }))
                  }
                  placeholder="Client Email"
                />
                <Input
                  value={invoice.toAddress}
                  onChange={(e) =>
                    setInvoice((p) => ({ ...p, toAddress: e.target.value }))
                  }
                  placeholder="Client Address"
                />
              </div>
            </div>

            <label className="block space-y-1 pt-1">
              <span className="text-muted-foreground">Notes</span>
              <Input
                value={invoice.notes}
                onChange={(e) =>
                  setInvoice((p) => ({ ...p, notes: e.target.value }))
                }
              />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">Line Items</CardTitle>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                setInvoice((p) => ({
                  ...p,
                  items: [
                    ...p.items,
                    { description: "Service item", quantity: 1, unitPrice: 100 },
                  ],
                }))
              }
            >
              <Plus className="h-3 w-3" />
              Add item
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {invoice.items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[1fr_68px_92px_auto] items-center gap-2"
              >
                <Input
                  value={item.description}
                  onChange={(e) =>
                    updateItem(idx, { description: e.target.value })
                  }
                  placeholder="Description"
                />
                <Input
                  type="number"
                  min={0}
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(idx, { quantity: Number(e.target.value) || 0 })
                  }
                  placeholder="Qty"
                />
                <Input
                  type="number"
                  min={0}
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(idx, { unitPrice: Number(e.target.value) || 0 })
                  }
                  placeholder="Price"
                />
                <Button
                  size="icon-xs"
                  variant="ghost"
                  disabled={invoice.items.length <= 1}
                  onClick={() =>
                    setInvoice((p) => ({
                      ...p,
                      items: p.items.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Remove item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}

            <div className="space-y-2 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-mono font-medium">
                  {formatMoney(totals.subtotal, invoice.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Discount (%)</span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={invoice.discountPercent ?? 0}
                  onChange={(e) =>
                    setInvoice((p) => ({
                      ...p,
                      discountPercent: Number(e.target.value) || 0,
                    }))
                  }
                  className="h-7 w-20 text-right font-mono text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Tax (%)</span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={invoice.taxRatePercent}
                  onChange={(e) =>
                    setInvoice((p) => ({
                      ...p,
                      taxRatePercent: Number(e.target.value) || 0,
                    }))
                  }
                  className="h-7 w-20 text-right font-mono text-xs"
                />
              </div>
              <div className="flex items-center justify-between border-t pt-2 text-sm font-bold">
                <span>Total</span>
                <span className="font-mono text-primary">
                  {formatMoney(totals.total, invoice.currency)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
