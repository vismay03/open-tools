"use client";

import { Fragment, useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";

import { REGEX_PRESETS, runRegexTest } from "@/lib/tools/regex-tester";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

const AVAILABLE_FLAGS = [
  { flag: "g", label: "g (global)" },
  { flag: "i", label: "i (ignore case)" },
  { flag: "m", label: "m (multiline)" },
  { flag: "s", label: "s (dotAll)" },
  { flag: "u", label: "u (unicode)" },
];

export function RegexTesterTool() {
  const [pattern, setPattern] = useState(REGEX_PRESETS[3]!.pattern);
  const [flags, setFlags] = useState(REGEX_PRESETS[3]!.flags);
  const [text, setText] = useState(REGEX_PRESETS[3]!.sample);
  const [replacement, setReplacement] = useState("$<day>/$<month>/$<year>");

  const result = useMemo(
    () => runRegexTest(pattern, flags, text, replacement),
    [pattern, flags, text, replacement]
  );

  function toggleFlag(flag: string) {
    setFlags((prev) =>
      prev.includes(flag) ? prev.replace(flag, "") : prev + flag
    );
  }

  const highlightedParts = useMemo(() => {
    if (!result.ok || result.matches.length === 0) {
      return [{ text, isMatch: false }];
    }
    const segments: { text: string; isMatch: boolean }[] = [];
    let cursor = 0;
    for (const m of result.matches) {
      if (m.index > cursor) {
        segments.push({ text: text.slice(cursor, m.index), isMatch: false });
      }
      if (m.end > m.index) {
        segments.push({ text: text.slice(m.index, m.end), isMatch: true });
      }
      cursor = Math.max(cursor, m.end);
    }
    if (cursor < text.length) {
      segments.push({ text: text.slice(cursor), isMatch: false });
    }
    return segments;
  }, [result, text]);

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-3 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Presets:
            </span>
            {REGEX_PRESETS.map((preset) => (
              <Button
                key={preset.name}
                size="sm"
                variant="outline"
                onClick={() => {
                  setPattern(preset.pattern);
                  setFlags(preset.flags);
                  setText(preset.sample);
                }}
              >
                {preset.name}
              </Button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 items-center gap-1 rounded-lg border bg-muted/30 px-3">
              <span className="font-mono text-sm text-muted-foreground">/</span>
              <Input
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern..."
                className="border-0 bg-transparent px-1 font-mono text-xs focus-visible:ring-0"
              />
              <span className="font-mono text-sm text-muted-foreground">
                /{flags}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {AVAILABLE_FLAGS.map((item) => (
                <Button
                  key={item.flag}
                  size="sm"
                  variant={flags.includes(item.flag) ? "default" : "outline"}
                  onClick={() => toggleFlag(item.flag)}
                  title={item.label}
                >
                  {item.flag}
                </Button>
              ))}
            </div>
          </div>

          {!result.ok && result.error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{result.error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Test String</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="min-h-[200px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              Highlighted Matches
            </CardTitle>
            <Badge variant="secondary">
              {result.matches.length}{" "}
              {result.matches.length === 1 ? "match" : "matches"}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="min-h-[200px] whitespace-pre-wrap break-words rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed">
              {highlightedParts.map((part, idx) =>
                part.isMatch ? (
                  <mark
                    key={idx}
                    className="rounded bg-amber-300/60 px-0.5 text-foreground dark:bg-amber-500/40"
                  >
                    {part.text}
                  </mark>
                ) : (
                  <Fragment key={idx}>{part.text}</Fragment>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Matches &amp; Capture Groups
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result.matches.length === 0 ? (
              <p className="text-xs text-muted-foreground">No matches found.</p>
            ) : (
              <div className="max-h-[240px] space-y-2 overflow-auto">
                {result.matches.map((m, idx) => (
                  <div
                    key={`${m.index}-${idx}`}
                    className="rounded-lg border bg-muted/20 p-2.5 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">
                        Match #{idx + 1}: {JSON.stringify(m.match)}
                      </span>
                      <span className="text-muted-foreground">
                        index {m.index}–{m.end}
                      </span>
                    </div>
                    {m.groups.length > 0 && (
                      <div className="mt-1 text-muted-foreground">
                        Groups: {m.groups.map((g, gi) => `$${gi + 1}=${JSON.stringify(g)}`).join(", ")}
                      </div>
                    )}
                    {Object.keys(m.namedGroups).length > 0 && (
                      <div className="mt-1 text-muted-foreground">
                        Named: {JSON.stringify(m.namedGroups)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium">
              Replace Preview
            </CardTitle>
            <CopyButton value={result.replaced ?? ""} />
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              placeholder="Replacement string (supports $1, $<name>)..."
              className="font-mono text-xs"
            />
            <pre className="min-h-[160px] whitespace-pre-wrap break-words rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed">
              {result.replaced ?? ""}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
