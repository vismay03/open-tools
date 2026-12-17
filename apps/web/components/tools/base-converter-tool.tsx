"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";

import {
  convertNumberBase,
  type NumberBase,
} from "@/lib/tools/base-converter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

const BASES: { base: NumberBase; label: string }[] = [
  { base: 10, label: "Decimal (10)" },
  { base: 16, label: "Hexadecimal (16)" },
  { base: 2, label: "Binary (2)" },
  { base: 8, label: "Octal (8)" },
];

export function BaseConverterTool() {
  const [input, setInput] = useState("255");
  const [fromBase, setFromBase] = useState<NumberBase>(10);
  const [uppercaseHex, setUppercaseHex] = useState(true);

  const result = useMemo(
    () => convertNumberBase(input, fromBase, uppercaseHex),
    [input, fromBase, uppercaseHex]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {BASES.map((b) => (
                <Button
                  key={b.base}
                  size="sm"
                  variant={fromBase === b.base ? "default" : "outline"}
                  onClick={() => setFromBase(b.base)}
                >
                  {b.label}
                </Button>
              ))}
            </div>
            <Button
              size="sm"
              variant={uppercaseHex ? "default" : "outline"}
              onClick={() => setUppercaseHex((v) => !v)}
            >
              Uppercase HEX
            </Button>
          </div>

          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter integer (supports BigInt, 0x/0b prefixes, or underscores)..."
            className="font-mono text-sm"
          />

          {!result.ok && result.error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {result.ok && (
        <div className="grid gap-3 md:grid-cols-2">
          {[
            { label: "Decimal (Base 10)", value: result.decimal ?? "" },
            { label: "Hexadecimal (Base 16)", value: result.hex ?? "" },
            { label: "Octal (Base 8)", value: result.octal ?? "" },
            { label: "Binary (Base 2)", value: result.binary ?? "" },
          ].map((item) => (
            <Card key={item.label} size="sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </CardTitle>
                <CopyButton value={item.value} label="Copy" />
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border bg-muted/20 p-2.5 font-mono text-sm break-all">
                  {item.value}
                </div>
              </CardContent>
            </Card>
          ))}

          <Card className="md:col-span-2" size="sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Nibble-Grouped Binary
                </CardTitle>
                <Badge variant="secondary">{result.bitLength} bits</Badge>
              </div>
              <CopyButton value={result.groupedBinary ?? ""} label="Copy" />
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border bg-muted/20 p-3 font-mono text-sm break-all">
                {result.groupedBinary}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
