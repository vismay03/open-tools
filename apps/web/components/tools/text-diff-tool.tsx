"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Trash2 } from "lucide-react";

import { computeLineDiff } from "@/lib/tools/text-diff";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SAMPLE_LEFT = `name=ToolPlatform
mode=server
port=3000
analytics=true
theme=light`;

const SAMPLE_RIGHT = `name=ToolPlatform
mode=browser-only
port=3000
privacy=strict
theme=system`;

export function TextDiffTool() {
  const [leftText, setLeftText] = useState(SAMPLE_LEFT);
  const [rightText, setRightText] = useState(SAMPLE_RIGHT);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const diff = useMemo(
    () =>
      computeLineDiff(leftText, rightText, {
        ignoreWhitespace,
        ignoreCase,
      }),
    [leftText, rightText, ignoreWhitespace, ignoreCase]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={ignoreWhitespace ? "default" : "outline"}
              onClick={() => setIgnoreWhitespace((v) => !v)}
            >
              Ignore whitespace
            </Button>
            <Button
              size="sm"
              variant={ignoreCase ? "default" : "outline"}
              onClick={() => setIgnoreCase((v) => !v)}
            >
              Ignore case
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setLeftText(rightText);
                setRightText(leftText);
              }}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">+{diff.added} added</Badge>
            <Badge variant="destructive">-{diff.removed} removed</Badge>
            <Badge variant="outline">{diff.unchanged} unchanged</Badge>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setLeftText("");
                setRightText("");
              }}
              disabled={!leftText && !rightText}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Original Text</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={leftText}
              onChange={(e) => setLeftText(e.target.value)}
              spellCheck={false}
              className="min-h-[220px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Modified Text</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={rightText}
              onChange={(e) => setRightText(e.target.value)}
              spellCheck={false}
              className="min-h-[220px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Unified Diff</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-[420px] overflow-auto rounded-lg border font-mono text-xs">
            {diff.lines.map((line, idx) => {
              const rowClass =
                line.kind === "added"
                  ? "bg-emerald-500/15 text-emerald-900 dark:text-emerald-200"
                  : line.kind === "removed"
                    ? "bg-destructive/15 text-destructive"
                    : "bg-background text-foreground";
              const marker =
                line.kind === "added"
                  ? "+"
                  : line.kind === "removed"
                    ? "-"
                    : " ";

              return (
                <div
                  key={idx}
                  className={`grid grid-cols-[44px_44px_20px_1fr] border-b px-2 py-1 last:border-0 ${rowClass}`}
                >
                  <span className="select-none text-muted-foreground">
                    {line.leftLine ?? ""}
                  </span>
                  <span className="select-none text-muted-foreground">
                    {line.rightLine ?? ""}
                  </span>
                  <span className="select-none font-bold">{marker}</span>
                  <span className="whitespace-pre-wrap break-all">
                    {line.text || " "}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
