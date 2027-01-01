"use client";

import { useMemo, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";

import {
  generateBusinessDocumentPdf,
  type BusinessDocKind,
  type BusinessDocumentInput,
} from "@/lib/tools/business-docs";
import { calculateInvoiceTotals, formatMoney } from "@/lib/tools/pdf-invoice";
import { downloadPdfBytes } from "@/lib/tools/pdf-tools";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function getInitialDoc(kind: BusinessDocKind): BusinessDocumentInput {
  switch (kind) {
    case "receipt":
      return {
        kind,
        docNumber: "RCPT-1042",
        primaryDate: "2026-12-30",
        extraField: "Credit Card •••• 4242",
        currency: "USD",
        fromName: "Northwind Studio LLC",
        fromDetail: "billing@northwind.dev • San Francisco, CA",
        toName: "Acme Corp",
        toDetail: "accounts@acme.com",
        discountPercent: 0,
        taxRatePercent: 8,
        notes: "Paid in full. Thank you for your business!",
        items: [{ description: "Monthly Retainer Plan", quantity: 1, unitPrice: 1200 }],
      };
    case "quote":
      return {
        kind,
        docNumber: "QT-2026-08",
        primaryDate: "2026-12-30",
        secondaryDate: "2027-01-30",
        extraField: "Net 15 upon approval",
        currency: "USD",
        fromName: "Northwind Studio LLC",
        fromDetail: "hello@northwind.dev • San Francisco, CA",
        toName: "Horizon Labs",
        toDetail: "procurement@horizon.io",
        discountPercent: 5,
        taxRatePercent: 0,
        notes: "Estimate valid until the expiration date listed above.",
        items: [
          { description: "UI Design System & Tokens", quantity: 1, unitPrice: 2400 },
          { description: "Interactive Component Library", quantity: 1, unitPrice: 3200 },
        ],
      };
    case "bill":
      return {
        kind,
        docNumber: "BILL-409",
        primaryDate: "2026-12-30",
        currency: "USD",
        fromName: "Cornerstone Services",
        fromDetail: "support@cornerstone.local",
        toName: "Walk-in Customer",
        toDetail: "customer@example.com",
        discountPercent: 0,
        taxRatePercent: 5,
        notes: "Payment due upon receipt.",
        items: [
          { description: "Hardware Diagnostics", quantity: 1, unitPrice: 85 },
          { description: "Replacement Cable", quantity: 2, unitPrice: 18 },
        ],
      };
    case "expense":
      return {
        kind,
        docNumber: "EXP-2026-12",
        primaryDate: "2026-12-30",
        secondaryDate: "Dec 1 – Dec 30, 2026",
        extraField: "Engineering",
        currency: "USD",
        fromName: "Ada Lovelace",
        fromDetail: "Staff Engineer • ada@company.dev",
        toName: "Finance Team",
        toDetail: "finance@company.dev",
        discountPercent: 0,
        taxRatePercent: 0,
        notes: "Business travel and software reimbursements.",
        items: [
          {
            description: "Flight to Dev Summit",
            secondary: "2026-12-10",
            tertiary: "Travel",
            quantity: 1,
            unitPrice: 420,
          },
          {
            description: "Team Dinner (Client)",
            secondary: "2026-12-12",
            tertiary: "Meals",
            quantity: 1,
            unitPrice: 145.5,
          },
        ],
      };
    case "packing-slip":
      return {
        kind,
        docNumber: "PKG-7741",
        primaryDate: "2026-12-30",
        extraField: "UPS Ground • 1Z999AA101",
        currency: "USD",
        fromName: "Fulfillment Center #2",
        fromDetail: "400 Logistics Way, Austin, TX",
        toName: "Grace Hopper",
        toDetail: "88 Harbor Rd, Boston, MA 02110",
        discountPercent: 0,
        taxRatePercent: 0,
        notes: "Handle with care. No pricing included.",
        items: [
          {
            description: "Mechanical Keyboard (75%)",
            secondary: "SKU-KB-75",
            tertiary: "Box 1 of 1",
            quantity: 2,
            unitPrice: 0,
          },
          {
            description: "Braided USB-C Cable",
            secondary: "SKU-USBC-2M",
            tertiary: "Packed",
            quantity: 3,
            unitPrice: 0,
          },
        ],
      };
  }
}

export function BusinessDocBuilder({ kind }: { kind: BusinessDocKind }) {
  const [doc, setDoc] = useState<BusinessDocumentInput>(() =>
    getInitialDoc(kind)
  );
  const [busy, setBusy] = useState(false);

  const totals = useMemo(
    () =>
      calculateInvoiceTotals(
        doc.items,
        doc.taxRatePercent,
        doc.discountPercent
      ),
    [doc.items, doc.taxRatePercent, doc.discountPercent]
  );

  const expenseTotal = useMemo(
    () => doc.items.reduce((s, item) => s + Math.max(0, item.unitPrice), 0),
    [doc.items]
  );

  async function handleDownload() {
    setBusy(true);
    try {
      const pdfBytes = await generateBusinessDocumentPdf(doc);
      downloadPdfBytes(pdfBytes, `${doc.docNumber || kind}.pdf`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          {kind !== "packing-slip" ? (
            <div className="flex flex-wrap items-center gap-2">
              {(["USD", "EUR", "GBP", "INR"] as const).map((cur) => (
                <Button
                  key={cur}
                  size="sm"
                  variant={doc.currency === cur ? "default" : "outline"}
                  onClick={() => setDoc((p) => ({ ...p, currency: cur }))}
                >
                  {cur}
                </Button>
              ))}
            </div>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">
              Shipment manifest — prices are omitted from generated PDF
            </span>
          )}

          <Button size="sm" onClick={handleDownload} disabled={busy}>
            <Download className="h-3.5 w-3.5" />
            {busy ? "Generating..." : "Download Printable PDF"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Document &amp; Party Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid gap-2 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="text-muted-foreground">Document #</span>
                <Input
                  value={doc.docNumber}
                  onChange={(e) =>
                    setDoc((p) => ({ ...p, docNumber: e.target.value }))
                  }
                />
              </label>
              <label className="space-y-1">
                <span className="text-muted-foreground">Date</span>
                <Input
                  type="date"
                  value={doc.primaryDate}
                  onChange={(e) =>
                    setDoc((p) => ({ ...p, primaryDate: e.target.value }))
                  }
                />
              </label>
              {(kind === "quote" || kind === "expense") && (
                <label className="space-y-1">
                  <span className="text-muted-foreground">
                    {kind === "quote" ? "Valid Until" : "Period"}
                  </span>
                  <Input
                    type={kind === "quote" ? "date" : "text"}
                    value={doc.secondaryDate ?? ""}
                    onChange={(e) =>
                      setDoc((p) => ({ ...p, secondaryDate: e.target.value }))
                    }
                  />
                </label>
              )}
              {(kind === "receipt" ||
                kind === "packing-slip" ||
                kind === "expense" ||
                kind === "quote") && (
                <label className="space-y-1 sm:col-span-3">
                  <span className="text-muted-foreground">
                    {kind === "receipt"
                      ? "Payment Method"
                      : kind === "packing-slip"
                        ? "Carrier & Tracking"
                        : kind === "expense"
                          ? "Department"
                          : "Terms"}
                  </span>
                  <Input
                    value={doc.extraField ?? ""}
                    onChange={(e) =>
                      setDoc((p) => ({ ...p, extraField: e.target.value }))
                    }
                  />
                </label>
              )}
            </div>

            <div className="grid gap-3 pt-1 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="font-medium text-muted-foreground">
                  {kind === "packing-slip"
                    ? "Ship From"
                    : kind === "expense"
                      ? "Employee"
                      : "From"}
                </div>
                <Input
                  value={doc.fromName}
                  onChange={(e) =>
                    setDoc((p) => ({ ...p, fromName: e.target.value }))
                  }
                />
                <Input
                  value={doc.fromDetail}
                  onChange={(e) =>
                    setDoc((p) => ({ ...p, fromDetail: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="font-medium text-muted-foreground">
                  {kind === "packing-slip"
                    ? "Ship To"
                    : kind === "expense"
                      ? "Approver / Dept"
                      : "Customer"}
                </div>
                <Input
                  value={doc.toName}
                  onChange={(e) =>
                    setDoc((p) => ({ ...p, toName: e.target.value }))
                  }
                />
                <Input
                  value={doc.toDetail}
                  onChange={(e) =>
                    setDoc((p) => ({ ...p, toDetail: e.target.value }))
                  }
                />
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-muted-foreground">Notes</span>
              <Input
                value={doc.notes}
                onChange={(e) => setDoc((p) => ({ ...p, notes: e.target.value }))}
              />
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              {kind === "expense"
                ? "Expense Items"
                : kind === "packing-slip"
                  ? "Shipment Contents"
                  : "Line Items"}
            </CardTitle>
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                setDoc((p) => ({
                  ...p,
                  items: [
                    ...p.items,
                    {
                      description: "New item",
                      secondary:
                        kind === "expense"
                          ? doc.primaryDate
                          : kind === "packing-slip"
                            ? "SKU-001"
                            : undefined,
                      tertiary: kind === "expense" ? "General" : "",
                      quantity: 1,
                      unitPrice: kind === "packing-slip" ? 0 : 50,
                    },
                  ],
                }))
              }
            >
              <Plus className="h-3 w-3" />
              Add Row
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            {doc.items.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/15 p-2.5 sm:grid-cols-[1fr_95px_95px_auto]"
              >
                <Input
                  value={item.description}
                  onChange={(e) =>
                    setDoc((p) => ({
                      ...p,
                      items: p.items.map((it, i) =>
                        i === idx ? { ...it, description: e.target.value } : it
                      ),
                    }))
                  }
                  placeholder="Description"
                />

                {kind === "packing-slip" ? (
                  <>
                    <Input
                      value={item.secondary ?? ""}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          items: p.items.map((it, i) =>
                            i === idx ? { ...it, secondary: e.target.value } : it
                          ),
                        }))
                      }
                      placeholder="SKU"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          items: p.items.map((it, i) =>
                            i === idx
                              ? { ...it, quantity: Number(e.target.value) || 0 }
                              : it
                          ),
                        }))
                      }
                      placeholder="Qty"
                    />
                  </>
                ) : kind === "expense" ? (
                  <>
                    <Input
                      value={item.tertiary ?? ""}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          items: p.items.map((it, i) =>
                            i === idx ? { ...it, tertiary: e.target.value } : it
                          ),
                        }))
                      }
                      placeholder="Category"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          items: p.items.map((it, i) =>
                            i === idx
                              ? { ...it, unitPrice: Number(e.target.value) || 0 }
                              : it
                          ),
                        }))
                      }
                      placeholder="Amount"
                    />
                  </>
                ) : (
                  <>
                    <Input
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          items: p.items.map((it, i) =>
                            i === idx
                              ? { ...it, quantity: Number(e.target.value) || 0 }
                              : it
                          ),
                        }))
                      }
                      placeholder="Qty"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          items: p.items.map((it, i) =>
                            i === idx
                              ? { ...it, unitPrice: Number(e.target.value) || 0 }
                              : it
                          ),
                        }))
                      }
                      placeholder="Price"
                    />
                  </>
                )}

                <Button
                  size="icon-xs"
                  variant="ghost"
                  disabled={doc.items.length <= 1}
                  onClick={() =>
                    setDoc((p) => ({
                      ...p,
                      items: p.items.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Remove row"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}

            {kind === "expense" ? (
              <div className="flex items-center justify-between rounded-xl border bg-muted/20 p-4 text-sm font-bold">
                <span>Total Reimbursement</span>
                <span className="font-mono text-primary">
                  {formatMoney(expenseTotal, doc.currency)}
                </span>
              </div>
            ) : (
              kind !== "packing-slip" && (
                <div className="space-y-2 rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Discount (%)</span>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={doc.discountPercent}
                      onChange={(e) =>
                        setDoc((p) => ({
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
                      value={doc.taxRatePercent}
                      onChange={(e) =>
                        setDoc((p) => ({
                          ...p,
                          taxRatePercent: Number(e.target.value) || 0,
                        }))
                      }
                      className="h-7 w-20 text-right font-mono text-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between border-t pt-2 text-sm font-bold">
                    <span>{kind === "receipt" ? "Amount Paid" : "Total"}</span>
                    <span className="font-mono text-primary">
                      {formatMoney(totals.total, doc.currency)}
                    </span>
                  </div>
                </div>
              )
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
