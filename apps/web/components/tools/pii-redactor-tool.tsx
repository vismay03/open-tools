"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";

import {
  PII_RULES,
  SAMPLE_PII_LOG,
  redactSensitiveText,
  type PiiCategoryId,
} from "@/lib/tools/pii-redactor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function PiiRedactorTool() {
  const [input, setInput] = useState(SAMPLE_PII_LOG);
  const [enabledRules, setEnabledRules] = useState<PiiCategoryId[]>(() =>
    PII_RULES.map((r) => r.id)
  );
  const [maskStyle, setMaskStyle] = useState<"label" | "asterisks">("label");

  const result = useMemo(
    () => redactSensitiveText(input, enabledRules, maskStyle),
    [input, enabledRules, maskStyle]
  );

  function toggleRule(id: PiiCategoryId) {
    setEnabledRules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {PII_RULES.map((rule) => (
              <Button
                key={rule.id}
                size="sm"
                variant={enabledRules.includes(rule.id) ? "default" : "outline"}
                onClick={() => toggleRule(rule.id)}
              >
                {rule.label} ({result.counts[rule.id]})
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={maskStyle === "label" ? "default" : "outline"}
              onClick={() => setMaskStyle("label")}
            >
              [LABEL]
            </Button>
            <Button
              size="sm"
              variant={maskStyle === "asterisks" ? "default" : "outline"}
              onClick={() => setMaskStyle("asterisks")}
            >
              *****
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setInput(SAMPLE_PII_LOG)}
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
            <CardTitle className="text-sm font-medium">
              Raw Logs / Text
            </CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="Paste logs, stack traces, or text containing PII/secrets..."
              className="min-h-[300px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-medium">
                Sanitized Output
              </CardTitle>
              <Badge variant="secondary">
                {result.totalMatches} redacted
              </Badge>
            </div>
            <CopyButton value={result.redacted} />
          </CardHeader>
          <CardContent>
            <textarea
              readOnly
              value={result.redacted}
              spellCheck={false}
              className="min-h-[300px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
