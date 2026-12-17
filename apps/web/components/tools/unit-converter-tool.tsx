"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import {
  UNIT_CATEGORIES,
  convertUnitValue,
  formatConvertedNumber,
  type UnitCategoryId,
} from "@/lib/tools/unit-converter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function UnitConverterTool() {
  const [categoryId, setCategoryId] = useState<UnitCategoryId>("data");
  const [fromUnit, setFromUnit] = useState("GiB");
  const [toUnit, setToUnit] = useState("MB");
  const [valueInput, setValueInput] = useState("4");

  const activeCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === categoryId)!,
    [categoryId]
  );

  function selectCategory(nextId: UnitCategoryId) {
    setCategoryId(nextId);
    const cat = UNIT_CATEGORIES.find((c) => c.id === nextId)!;
    setFromUnit(cat.units[0]!.id);
    setToUnit(cat.units[1]?.id ?? cat.units[0]!.id);
  }

  const numericValue = Number(valueInput);
  const converted = useMemo(() => {
    if (!valueInput.trim() || Number.isNaN(numericValue)) return null;
    return convertUnitValue(categoryId, fromUnit, toUnit, numericValue);
  }, [categoryId, fromUnit, toUnit, numericValue, valueInput]);

  const formattedResult =
    converted !== null ? formatConvertedNumber(converted) : "";

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap gap-1.5 py-4">
          {UNIT_CATEGORIES.map((cat) => (
            <Button
              key={cat.id}
              size="sm"
              variant={categoryId === cat.id ? "default" : "outline"}
              onClick={() => selectCategory(cat.id)}
              className="rounded-full"
            >
              {cat.label}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            {activeCategory.label} Converter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
            <div className="space-y-2">
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                aria-label="From unit"
                className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {activeCategory.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
              <Input
                type="number"
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                className="font-mono text-base"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => {
                setFromUnit(toUnit);
                setToUnit(fromUnit);
              }}
              aria-label="Swap units"
              className="self-center md:mb-0.5"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>

            <div className="space-y-2">
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                aria-label="To unit"
                className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                {activeCategory.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={formattedResult}
                  className="bg-muted/20 font-mono text-base"
                />
                <CopyButton value={formattedResult} label="Copy" />
              </div>
            </div>
          </div>

          {!Number.isNaN(numericValue) && valueInput.trim() !== "" && (
            <div className="grid gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-4">
              {activeCategory.units.map((u) => {
                const val = convertUnitValue(
                  categoryId,
                  fromUnit,
                  u.id,
                  numericValue
                );
                return (
                  <div
                    key={u.id}
                    className="rounded-lg border bg-muted/20 p-2.5 text-xs"
                  >
                    <div className="text-[11px] text-muted-foreground">
                      {u.label}
                    </div>
                    <div className="mt-0.5 font-mono font-semibold">
                      {val !== null ? formatConvertedNumber(val) : "—"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
