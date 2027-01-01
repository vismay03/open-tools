"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2 } from "lucide-react";

import {
  SAMPLE_API_LEFT,
  SAMPLE_API_RIGHT,
  compareApiResponses,
} from "@/lib/tools/api-diff";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ApiResponseComparisonTool() {
  const [leftRaw, setLeftRaw] = useState(SAMPLE_API_LEFT);
  const [rightRaw, setRightRaw] = useState(SAMPLE_API_RIGHT);
  const [ignoreKeysInput, setIgnoreKeysInput] = useState("requestId");
  const [sortArrays, setSortArrays] = useState(false);

  const comparison = useMemo(
    () =>
      compareApiResponses(leftRaw, rightRaw, {
        ignoreKeys: ignoreKeysInput.split(","),
        sortArrays,
      }),
    [leftRaw, rightRaw, ignoreKeysInput, sortArrays]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Ignore JSON keys:</span>
              <Input
                value={ignoreKeysInput}
                onChange={(e) => setIgnoreKeysInput(e.target.value)}
                placeholder="requestId, timestamp"
                className="h-7 w-48 font-mono text-xs"
              />
            </label>
            <Button
              size="sm"
              variant={sortArrays ? "default" : "outline"}
              onClick={() => setSortArrays((v) => !v)}
            >
              Sort arrays
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setLeftRaw(rightRaw);
                setRightRaw(leftRaw);
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              Mode: {comparison.mode.toUpperCase()}
            </Badge>
            <Badge variant="secondary">+{comparison.counts.added} added</Badge>
            <Badge variant="destructive">
              -{comparison.counts.removed} removed
            </Badge>
            {comparison.mode === "json" && (
              <Badge variant="outline">
                ~{comparison.counts.changed} changed
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Response A (Baseline)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={leftRaw}
              onChange={(e) => setLeftRaw(e.target.value)}
              spellCheck={false}
              className="min-h-[240px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Response B (Candidate)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={rightRaw}
              onChange={(e) => setRightRaw(e.target.value)}
              spellCheck={false}
              className="min-h-[240px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">
            {comparison.mode === "json"
              ? "Structural JSON Diff"
              : "Text Diff Fallback"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {comparison.identical ? (
            <div className="flex items-center gap-2 rounded-lg border bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Payloads match cleanly under the current rules.</span>
            </div>
          ) : comparison.mode === "json" && comparison.jsonDiffs ? (
            <div className="space-y-2">
              {comparison.jsonDiffs.map((item, idx) => (
                <div
                  key={`${item.path}-${idx}`}
                  className="rounded-xl border bg-muted/20 p-3 font-mono text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{item.path}</span>
                    <Badge
                      variant={
                        item.kind === "removed"
                          ? "destructive"
                          : item.kind === "added"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {item.kind}
                    </Badge>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {item.leftValue !== undefined && (
                      <div className="rounded bg-destructive/10 p-2 text-destructive">
                        - {JSON.stringify(item.leftValue)}
                      </div>
                    )}
                    {item.rightValue !== undefined && (
                      <div className="rounded bg-emerald-500/10 p-2 text-emerald-700 dark:text-emerald-300">
                        + {JSON.stringify(item.rightValue)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-h-[340px] overflow-auto rounded-lg border font-mono text-xs">
              {comparison.textDiff?.lines.map((line, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-1 ${
                    line.kind === "added"
                      ? "bg-emerald-500/15"
                      : line.kind === "removed"
                        ? "bg-destructive/15"
                        : ""
                  }`}
                >
                  {line.kind === "added"
                    ? "+ "
                    : line.kind === "removed"
                      ? "- "
                      : "  "}
                  {line.text}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
