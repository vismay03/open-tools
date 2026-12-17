"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Download,
  Trash2,
  Upload,
} from "lucide-react";

import {
  SAMPLE_CSV,
  csvToJson,
  jsonToCsv,
  type CsvDelimiter,
} from "@/lib/tools/csv-json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function CsvJsonTool() {
  const [mode, setMode] = useState<"csv-to-json" | "json-to-csv">(
    "csv-to-json"
  );
  const [delimiter, setDelimiter] = useState<CsvDelimiter>(",");
  const [hasHeader, setHasHeader] = useState(true);
  const [input, setInput] = useState(SAMPLE_CSV);

  const result = useMemo(() => {
    if (mode === "csv-to-json") {
      return csvToJson(input, { delimiter, hasHeader });
    }
    return jsonToCsv(input, delimiter);
  }, [input, mode, delimiter, hasHeader]);

  function handleSwap() {
    if (!result.ok) return;
    setInput(result.output);
    setMode((prev) => (prev === "csv-to-json" ? "json-to-csv" : "csv-to-json"));
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setInput(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleDownload() {
    if (!result.ok || !result.output) return;
    const isJson = mode === "csv-to-json";
    const blob = new Blob([result.output], {
      type: isJson ? "application/json" : "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = isJson ? "converted.json" : "converted.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={mode === "csv-to-json" ? "default" : "outline"}
              onClick={() => setMode("csv-to-json")}
            >
              CSV → JSON
            </Button>
            <Button
              size="sm"
              variant={mode === "json-to-csv" ? "default" : "outline"}
              onClick={() => setMode("json-to-csv")}
            >
              JSON → CSV
            </Button>

            <span className="ml-2 text-xs text-muted-foreground">Delimiter:</span>
            {(
              [
                { label: "Comma (,)", val: "," },
                { label: "Semicolon (;)", val: ";" },
                { label: "Tab (\\t)", val: "\t" },
              ] as const
            ).map((opt) => (
              <Button
                key={opt.label}
                size="sm"
                variant={delimiter === opt.val ? "default" : "outline"}
                onClick={() => setDelimiter(opt.val)}
              >
                {opt.label}
              </Button>
            ))}

            {mode === "csv-to-json" && (
              <Button
                size="sm"
                variant={hasHeader ? "default" : "outline"}
                onClick={() => setHasHeader((v) => !v)}
              >
                Header row
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={handleSwap}
              disabled={!result.ok || !result.output}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Load file
              <input
                type="file"
                accept=".csv,.tsv,.json,.txt"
                className="sr-only"
                onChange={handleFileUpload}
              />
            </label>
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
            <CardTitle className="text-sm font-medium">
              {mode === "csv-to-json" ? "CSV Input" : "JSON Array Input"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="min-h-[340px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">
                {mode === "csv-to-json" ? "JSON Output" : "CSV Output"}
              </CardTitle>
              {result.ok && result.rowCount !== undefined && (
                <Badge variant="secondary">{result.rowCount} rows</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <CopyButton value={result.output} disabled={!result.ok} />
              <Button
                size="sm"
                variant="outline"
                onClick={handleDownload}
                disabled={!result.ok || !result.output}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {!result.ok && result.error ? (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{result.error}</span>
              </div>
            ) : (
              <textarea
                readOnly
                value={result.output}
                spellCheck={false}
                className="min-h-[340px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
