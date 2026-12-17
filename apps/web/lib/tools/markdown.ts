function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHref(url: string): string {
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return "#";
}

function renderInline(raw: string): string {
  const codeTokens: string[] = [];
  let text = raw.replace(/`([^`]+)`/g, (_match, code: string) => {
    const token = `@@CODE_${codeTokens.length}@@`;
    codeTokens.push(
      `<code class="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">${escapeHtml(code)}</code>`
    );
    return token;
  });

  text = escapeHtml(text);
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, href: string) => {
    return `<a href="${sanitizeHref(href)}" target="_blank" rel="noopener noreferrer" class="text-primary underline">${label}</a>`;
  });
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  text = text.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  text = text.replace(/_([^_]+)_/g, "<em>$1</em>");

  for (let i = 0; i < codeTokens.length; i++) {
    text = text.replace(`@@CODE_${i}@@`, codeTokens[i] ?? "");
  }
  return text;
}

export function markdownToHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    // Fenced code blocks
    const fenceMatch = /^```(\w*)/.exec(line.trim());
    if (fenceMatch) {
      const lang = fenceMatch[1] ? ` data-lang="${escapeHtml(fenceMatch[1])}"` : "";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(escapeHtml(lines[i] ?? ""));
        i++;
      }
      i++; // skip closing fence
      out.push(
        `<pre class="my-3 overflow-x-auto rounded-lg border bg-muted p-3 font-mono text-xs"${lang}><code>${codeLines.join("\n")}</code></pre>`
      );
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      out.push('<hr class="my-4 border-border" />');
      i++;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1]!.length;
      const sizes: Record<number, string> = {
        1: "text-2xl font-bold mt-4 mb-2",
        2: "text-xl font-semibold mt-4 mb-2",
        3: "text-lg font-semibold mt-3 mb-1.5",
        4: "text-base font-semibold mt-3 mb-1",
        5: "text-sm font-semibold mt-2 mb-1",
        6: "text-xs font-semibold uppercase mt-2 mb-1",
      };
      out.push(
        `<h${level} class="${sizes[level]}">${renderInline(headingMatch[2]!)}</h${level}>`
      );
      i++;
      continue;
    }

    // Blockquotes
    if (line.trimStart().startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trimStart().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").replace(/^\s*>\s?/, ""));
        i++;
      }
      out.push(
        `<blockquote class="my-3 border-l-4 border-primary/40 pl-4 italic text-muted-foreground">${renderInline(quoteLines.join(" "))}</blockquote>`
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i] ?? "")) {
        items.push(
          `<li>${renderInline((lines[i] ?? "").replace(/^\s*[-*+]\s+/, ""))}</li>`
        );
        i++;
      }
      out.push(`<ul class="my-3 list-disc space-y-1 pl-6">${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? "")) {
        items.push(
          `<li>${renderInline((lines[i] ?? "").replace(/^\s*\d+\.\s+/, ""))}</li>`
        );
        i++;
      }
      out.push(
        `<ol class="my-3 list-decimal space-y-1 pl-6">${items.join("")}</ol>`
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() !== "" &&
      !/^(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+\.\s|-{3,}$|\*{3,}$)/.test(
        lines[i] ?? ""
      )
    ) {
      paraLines.push(lines[i] ?? "");
      i++;
    }
    out.push(`<p class="my-2 leading-relaxed">${renderInline(paraLines.join(" "))}</p>`);
  }

  return out.join("\n");
}

export const SAMPLE_MARKDOWN = `# ToolPlatform Markdown Preview

Write **Markdown** on the left and inspect live *HTML* on the right — 100% in your browser.

## Features

- Zero server calls
- Inline \`code\`, **bold**, *italic*, ~~strikethrough~~
- [Safe links](https://example.com) and fenced code blocks

> Privacy-first developer utilities running locally in your browser.

\`\`\`ts
export function greet(name: string) {
  return \`Hello, \${name}!\`;
}
\`\`\`
`;
