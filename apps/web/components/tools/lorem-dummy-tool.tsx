"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { generateLorem, generateMockDataset } from "@/lib/tools/lorem-dummy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function LoremDummyTool() {
  const [mode, setMode] = useState<"lorem" | "dataset">("lorem");
  const [loremUnit, setLoremUnit] = useState<
    "paragraphs" | "sentences" | "words"
  >("paragraphs");
  const [dataFormat, setDataFormat] = useState<"json" | "csv">("json");
  const [count, setCount] = useState(3);
  const [output, setOutput] = useState(() => generateLorem("paragraphs", 3));

  function regenerate(
    nextMode = mode,
    nextCount = count,
    nextUnit = loremUnit,
    nextFormat = dataFormat
  ) {
    if (nextMode === "lorem") {
      setOutput(generateLorem(nextUnit, nextCount));
    } else {
      setOutput(generateMockDataset(nextCount, nextFormat));
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={mode === "lorem" ? "default" : "outline"}
              onClick={() => {
                setMode("lorem");
                regenerate("lorem", count, loremUnit, dataFormat);
              }}
            >
              Lorem Ipsum
            </Button>
            <Button
              size="sm"
              variant={mode === "dataset" ? "default" : "outline"}
              onClick={() => {
                setMode("dataset");
                regenerate("dataset", count, loremUnit, dataFormat);
              }}
            >
              Mock Users Dataset
            </Button>

            {mode === "lorem" ? (
              <div className="ml-2 flex gap-1">
                {(["paragraphs", "sentences", "words"] as const).map((u) => (
                  <Button
                    key={u}
                    size="sm"
                    variant={loremUnit === u ? "default" : "outline"}
                    onClick={() => {
                      setLoremUnit(u);
                      regenerate("lorem", count, u, dataFormat);
                    }}
                  >
                    {u}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="ml-2 flex gap-1">
                {(["json", "csv"] as const).map((fmt) => (
                  <Button
                    key={fmt}
                    size="sm"
                    variant={dataFormat === fmt ? "default" : "outline"}
                    onClick={() => {
                      setDataFormat(fmt);
                      regenerate("dataset", count, loremUnit, fmt);
                    }}
                  >
                    {fmt.toUpperCase()}
                  </Button>
                ))}
              </div>
            )}

            <label className="ml-2 flex items-center gap-2 text-xs text-muted-foreground">
              <span>Count:</span>
              <Input
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) => {
                  const val = Math.min(50, Math.max(1, Number(e.target.value) || 1));
                  setCount(val);
                  regenerate(mode, val, loremUnit, dataFormat);
                }}
                className="h-7 w-20 text-xs"
              />
            </label>
          </div>

          <Button size="sm" onClick={() => regenerate()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">Generated Output</CardTitle>
          <CopyButton value={output} />
        </CardHeader>
        <CardContent>
          <textarea
            readOnly
            value={output}
            className="min-h-[340px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
          />
        </CardContent>
      </Card>
    </div>
  );
}
