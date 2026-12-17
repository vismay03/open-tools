"use client";

import { useMemo, useState } from "react";
import { Download, Trash2 } from "lucide-react";

import { SAMPLE_MARKDOWN, markdownToHtml } from "@/lib/tools/markdown";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/tools/copy-button";

export function MarkdownPreviewerTool() {
  const [markdown, setMarkdown] = useState(SAMPLE_MARKDOWN);

  const html = useMemo(() => markdownToHtml(markdown), [markdown]);

  function handleDownloadHtml() {
    const documentHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Markdown Export</title>
</head>
<body>
${html}
</body>
</html>`;
    const blob = new Blob([documentHtml], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-2 py-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setMarkdown(SAMPLE_MARKDOWN)}
            >
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setMarkdown("")}
              disabled={!markdown}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <CopyButton value={html} label="Copy HTML" />
            <Button
              size="sm"
              variant="outline"
              onClick={handleDownloadHtml}
              disabled={!html}
            >
              <Download className="h-3.5 w-3.5" />
              Download .html
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Markdown</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              spellCheck={false}
              placeholder="Write Markdown here..."
              className="min-h-[420px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Live Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="min-h-[420px] overflow-auto rounded-lg border bg-background p-4 text-sm"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
