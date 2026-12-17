"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";

import {
  analyzeText,
  transformText,
  type TextTransform,
} from "@/lib/tools/text-utilities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

const TRANSFORMS: { label: string; mode: TextTransform }[] = [
  { label: "UPPERCASE", mode: "uppercase" },
  { label: "lowercase", mode: "lowercase" },
  { label: "Title Case", mode: "title" },
  { label: "Sentence case", mode: "sentence" },
  { label: "camelCase", mode: "camel" },
  { label: "PascalCase", mode: "pascal" },
  { label: "snake_case", mode: "snake" },
  { label: "kebab-case", mode: "kebab" },
  { label: "CONSTANT_CASE", mode: "constant" },
  { label: "Sort lines", mode: "sort-lines" },
  { label: "Dedupe lines", mode: "dedupe-lines" },
  { label: "Trim empty lines", mode: "trim-lines" },
];

export function TextUtilitiesTool() {
  const [text, setText] = useState(
    "ToolPlatform runs 100% locally in your browser.\nFast, private, and free."
  );

  const stats = useMemo(() => analyzeText(text), [text]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { label: "Words", value: stats.words },
          { label: "Characters", value: stats.characters },
          { label: "No Spaces", value: stats.charactersNoSpaces },
          { label: "Lines", value: stats.lines },
          { label: "Sentences", value: stats.sentences },
          { label: "Paragraphs", value: stats.paragraphs },
          { label: "Bytes", value: stats.bytes },
          { label: "Read Time", value: `${stats.readingTimeMinutes} min` },
        ].map((item) => (
          <Card key={item.label} size="sm">
            <CardContent className="p-3 text-center">
              <div className="text-lg font-semibold">{item.value}</div>
              <div className="text-[11px] text-muted-foreground">
                {item.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">Text Editor</CardTitle>
          <div className="flex items-center gap-2">
            <CopyButton value={text} />
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setText("")}
              disabled={!text}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste text to analyze and transform..."
            className="min-h-[260px] w-full resize-y rounded-lg border bg-muted/30 p-3 text-sm leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />

          <div className="flex flex-wrap gap-2">
            {TRANSFORMS.map((item) => (
              <Button
                key={item.mode}
                size="sm"
                variant="outline"
                onClick={() => setText((prev) => transformText(prev, item.mode))}
                disabled={!text}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
