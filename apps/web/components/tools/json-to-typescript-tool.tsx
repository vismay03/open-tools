"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Trash2 } from "lucide-react";

import { SAMPLE_JSON } from "@/lib/tools/json-formatter";
import { jsonToTypeScript } from "@/lib/tools/json-to-typescript";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function JsonToTypescriptTool() {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [rootName, setRootName] = useState("ToolPlatformConfig");
  const [declarationKind, setDeclarationKind] = useState<"interface" | "type">(
    "interface"
  );
  const [exportTypes, setExportTypes] = useState(true);
  const [optionalProperties, setOptionalProperties] = useState(false);
  const [readonlyProperties, setReadonlyProperties] = useState(false);

  const result = useMemo(
    () =>
      jsonToTypeScript(input, {
        rootName,
        declarationKind,
        exportTypes,
        optionalProperties,
        readonlyProperties,
      }),
    [input, rootName, declarationKind, exportTypes, optionalProperties, readonlyProperties]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="ts-root-name"
                className="text-xs font-medium text-muted-foreground"
              >
                Root Name:
              </label>
              <Input
                id="ts-root-name"
                value={rootName}
                onChange={(e) => setRootName(e.target.value)}
                className="h-7 w-40 text-xs"
                placeholder="Root"
              />
            </div>

            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant={declarationKind === "interface" ? "default" : "outline"}
                onClick={() => setDeclarationKind("interface")}
              >
                interface
              </Button>
              <Button
                size="sm"
                variant={declarationKind === "type" ? "default" : "outline"}
                onClick={() => setDeclarationKind("type")}
              >
                type
              </Button>
            </div>

            <Button
              size="sm"
              variant={exportTypes ? "default" : "outline"}
              onClick={() => setExportTypes((v) => !v)}
            >
              export
            </Button>
            <Button
              size="sm"
              variant={optionalProperties ? "default" : "outline"}
              onClick={() => setOptionalProperties((v) => !v)}
            >
              optional (?)
            </Button>
            <Button
              size="sm"
              variant={readonlyProperties ? "default" : "outline"}
              onClick={() => setReadonlyProperties((v) => !v)}
            >
              readonly
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setInput(SAMPLE_JSON)}
            >
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setInput("")}
              disabled={!input}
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
            <CardTitle className="text-sm font-medium">Input JSON</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="Paste JSON object or array..."
              className="min-h-[380px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              TypeScript Output
            </CardTitle>
            <CopyButton value={result.output} disabled={!result.ok} />
          </CardHeader>
          <CardContent>
            {!result.ok && result.error ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <div className="font-medium">Invalid JSON</div>
                  <p className="mt-1 font-mono text-xs">{result.error}</p>
                </div>
              </div>
            ) : (
              <textarea
                readOnly
                value={result.output}
                spellCheck={false}
                placeholder="Generated TypeScript interfaces appear here..."
                className="min-h-[380px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
