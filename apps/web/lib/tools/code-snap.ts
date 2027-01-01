export type CodeSnapLanguage =
  | "typescript"
  | "javascript"
  | "python"
  | "json"
  | "bash"
  | "plain";

export type TokenKind =
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "type"
  | "plain";

export interface CodeToken {
  text: string;
  kind: TokenKind;
}

export interface CodeSnapTheme {
  id: string;
  name: string;
  bgStart: string;
  bgEnd: string;
  windowBg: string;
  windowBorder: string;
  titleColor: string;
  lineNumberColor: string;
  colors: Record<TokenKind, string>;
}

export const CODE_SNAP_THEMES: CodeSnapTheme[] = [
  {
    id: "midnight",
    name: "Midnight Indigo",
    bgStart: "#4f46e5",
    bgEnd: "#9333ea",
    windowBg: "#0f172a",
    windowBorder: "rgba(255,255,255,0.14)",
    titleColor: "#94a3b8",
    lineNumberColor: "#475569",
    colors: {
      comment: "#64748b",
      string: "#34d399",
      keyword: "#c084fc",
      number: "#fbbf24",
      type: "#38bdf8",
      plain: "#f1f5f9",
    },
  },
  {
    id: "oceanic",
    name: "Oceanic Blue",
    bgStart: "#0284c7",
    bgEnd: "#1d4ed8",
    windowBg: "#090d16",
    windowBorder: "rgba(255,255,255,0.14)",
    titleColor: "#94a3b8",
    lineNumberColor: "#475569",
    colors: {
      comment: "#64748b",
      string: "#6ee7b7",
      keyword: "#60a5fa",
      number: "#f472b6",
      type: "#22d3ee",
      plain: "#e2e8f0",
    },
  },
  {
    id: "emerald",
    name: "Emerald Mint",
    bgStart: "#059669",
    bgEnd: "#0d9488",
    windowBg: "#0b1314",
    windowBorder: "rgba(255,255,255,0.14)",
    titleColor: "#9ca3af",
    lineNumberColor: "#4b5563",
    colors: {
      comment: "#6b7280",
      string: "#fde047",
      keyword: "#34d399",
      number: "#fb923c",
      type: "#38bdf8",
      plain: "#f3f4f6",
    },
  },
  {
    id: "sunset",
    name: "Sunset Ember",
    bgStart: "#f97316",
    bgEnd: "#e11d48",
    windowBg: "#18181b",
    windowBorder: "rgba(255,255,255,0.14)",
    titleColor: "#a1a1aa",
    lineNumberColor: "#52525b",
    colors: {
      comment: "#71717a",
      string: "#fcd34d",
      keyword: "#fb7185",
      number: "#fdba74",
      type: "#38bdf8",
      plain: "#fafafa",
    },
  },
  {
    id: "light",
    name: "Clean Light",
    bgStart: "#e2e8f0",
    bgEnd: "#c7d2fe",
    windowBg: "#ffffff",
    windowBorder: "rgba(15,23,42,0.12)",
    titleColor: "#64748b",
    lineNumberColor: "#94a3b8",
    colors: {
      comment: "#94a3b8",
      string: "#059669",
      keyword: "#6d28d9",
      number: "#d97706",
      type: "#0284c7",
      plain: "#0f172a",
    },
  },
];

const KEYWORDS_BY_LANG: Record<CodeSnapLanguage, Set<string>> = {
  typescript: new Set([
    "import", "from", "export", "default", "const", "let", "var", "function",
    "async", "await", "return", "if", "else", "for", "while", "switch", "case",
    "type", "interface", "class", "extends", "implements", "new", "try", "catch",
    "throw", "true", "false", "null", "undefined", "as",
  ]),
  javascript: new Set([
    "import", "from", "export", "default", "const", "let", "var", "function",
    "async", "await", "return", "if", "else", "for", "while", "switch", "case",
    "class", "extends", "new", "try", "catch", "throw", "true", "false", "null",
    "undefined",
  ]),
  python: new Set([
    "import", "from", "as", "def", "async", "await", "return", "if", "elif",
    "else", "for", "in", "while", "class", "try", "except", "raise", "with",
    "True", "False", "None", "and", "or", "not", "pass", "yield",
  ]),
  json: new Set(["true", "false", "null"]),
  bash: new Set([
    "if", "then", "else", "fi", "for", "do", "done", "export", "echo", "curl",
    "cd", "ls", "pnpm", "npm", "node", "git",
  ]),
  plain: new Set(),
};

export function tokenizeCodeLine(
  line: string,
  language: CodeSnapLanguage
): CodeToken[] {
  if (language === "plain") {
    return [{ text: line, kind: "plain" }];
  }

  const keywords = KEYWORDS_BY_LANG[language];
  const tokens: CodeToken[] = [];
  const tokenRegex =
    language === "python" || language === "bash"
      ? /(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g
      : /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        text: line.slice(lastIndex, match.index),
        kind: "plain",
      });
    }

    const [full, comment, str, num, ident] = match;
    if (comment) {
      tokens.push({ text: full, kind: "comment" });
    } else if (str) {
      tokens.push({ text: full, kind: "string" });
    } else if (num) {
      tokens.push({ text: full, kind: "number" });
    } else if (ident) {
      if (keywords.has(ident)) {
        tokens.push({ text: full, kind: "keyword" });
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(ident)) {
        tokens.push({ text: full, kind: "type" });
      } else {
        tokens.push({ text: full, kind: "plain" });
      }
    }
    lastIndex = match.index + full.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), kind: "plain" });
  }

  return tokens.length > 0 ? tokens : [{ text: "", kind: "plain" }];
}

export interface CodeSnapOptions {
  code: string;
  language: CodeSnapLanguage;
  filename: string;
  themeId: string;
  padding: number;
  fontSize: number;
  showLineNumbers: boolean;
  showWindowControls: boolean;
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function computeSnapLayout(opts: CodeSnapOptions) {
  const lines = opts.code.replace(/\r\n/g, "\n").split("\n");
  const fontSize = Math.max(11, Math.min(24, opts.fontSize));
  const lineHeight = Math.round(fontSize * 1.58);
  const charWidth = fontSize * 0.61;
  const maxLineChars = Math.max(
    28,
    ...lines.map((l) => l.length)
  );
  const lineNumDigits = String(lines.length).length;
  const gutterWidth = opts.showLineNumbers
    ? Math.round((lineNumDigits + 2) * charWidth)
    : 0;

  const codePaddingX = 24;
  const codePaddingBottom = 24;
  const headerHeight = opts.showWindowControls || opts.filename.trim() ? 46 : 20;

  const windowWidth = Math.min(
    1400,
    Math.max(420, Math.round(maxLineChars * charWidth + gutterWidth + codePaddingX * 2 + 16))
  );
  const windowHeight =
    headerHeight + lines.length * lineHeight + codePaddingBottom;

  const pad = Math.max(0, Math.min(120, opts.padding));
  const totalWidth = windowWidth + pad * 2;
  const totalHeight = windowHeight + pad * 2;

  return {
    lines,
    fontSize,
    lineHeight,
    gutterWidth,
    codePaddingX,
    headerHeight,
    windowWidth,
    windowHeight,
    pad,
    totalWidth,
    totalHeight,
  };
}

export function buildCodeSnapSvg(opts: CodeSnapOptions): string {
  const theme =
    CODE_SNAP_THEMES.find((t) => t.id === opts.themeId) ?? CODE_SNAP_THEMES[0]!;
  const layout = computeSnapLayout(opts);
  const {
    lines,
    fontSize,
    lineHeight,
    gutterWidth,
    codePaddingX,
    headerHeight,
    windowWidth,
    windowHeight,
    pad,
    totalWidth,
    totalHeight,
  } = layout;

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">`
  );
  parts.push(
    `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${theme.bgStart}"/><stop offset="100%" stop-color="${theme.bgEnd}"/></linearGradient></defs>`
  );
  parts.push(`<rect width="${totalWidth}" height="${totalHeight}" fill="url(#bg)"/>`);

  // Window box
  parts.push(
    `<rect x="${pad}" y="${pad}" width="${windowWidth}" height="${windowHeight}" rx="14" fill="${theme.windowBg}" stroke="${theme.windowBorder}" stroke-width="1.5"/>`
  );

  if (opts.showWindowControls) {
    const cy = pad + 23;
    parts.push(`<circle cx="${pad + 22}" cy="${cy}" r="6" fill="#ff5f56"/>`);
    parts.push(`<circle cx="${pad + 42}" cy="${cy}" r="6" fill="#ffbd2e"/>`);
    parts.push(`<circle cx="${pad + 62}" cy="${cy}" r="6" fill="#27c93f"/>`);
  }

  if (opts.filename.trim()) {
    parts.push(
      `<text x="${pad + windowWidth / 2}" y="${pad + 27}" text-anchor="middle" font-family="ui-monospace, Consolas, monospace" font-size="13" fill="${theme.titleColor}">${escapeXml(opts.filename.trim())}</text>`
    );
  }

  lines.forEach((line, idx) => {
    const y = pad + headerHeight + (idx + 1) * lineHeight - Math.round(lineHeight * 0.25);
    if (opts.showLineNumbers) {
      parts.push(
        `<text x="${pad + codePaddingX + gutterWidth - 14}" y="${y}" text-anchor="end" font-family="ui-monospace, Consolas, monospace" font-size="${fontSize}" fill="${theme.lineNumberColor}">${idx + 1}</text>`
      );
    }

    const tokens = tokenizeCodeLine(line, opts.language);
    const tspans = tokens
      .map(
        (tok) =>
          `<tspan fill="${theme.colors[tok.kind]}">${escapeXml(tok.text)}</tspan>`
      )
      .join("");
    parts.push(
      `<text x="${pad + codePaddingX + gutterWidth}" y="${y}" xml:space="preserve" font-family="ui-monospace, Consolas, monospace" font-size="${fontSize}">${tspans}</text>`
    );
  });

  parts.push("</svg>");
  return parts.join("\n");
}

export function renderCodeSnapToCanvas(
  canvas: HTMLCanvasElement,
  opts: CodeSnapOptions,
  scale = 2
): void {
  const theme =
    CODE_SNAP_THEMES.find((t) => t.id === opts.themeId) ?? CODE_SNAP_THEMES[0]!;
  const layout = computeSnapLayout(opts);
  const {
    lines,
    fontSize,
    lineHeight,
    gutterWidth,
    codePaddingX,
    headerHeight,
    windowWidth,
    windowHeight,
    pad,
    totalWidth,
    totalHeight,
  } = layout;

  canvas.width = totalWidth * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.scale(scale, scale);

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, totalWidth, totalHeight);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, totalWidth, totalHeight);

  // Window shadow + fill
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = theme.windowBg;
  ctx.beginPath();
  ctx.roundRect(pad, pad, windowWidth, windowHeight, 14);
  ctx.fill();
  ctx.restore();

  // Window border
  ctx.strokeStyle = theme.windowBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(pad, pad, windowWidth, windowHeight, 14);
  ctx.stroke();

  if (opts.showWindowControls) {
    const cy = pad + 23;
    const dots: [number, string][] = [
      [pad + 22, "#ff5f56"],
      [pad + 42, "#ffbd2e"],
      [pad + 62, "#27c93f"],
    ];
    for (const [cx, color] of dots) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (opts.filename.trim()) {
    ctx.fillStyle = theme.titleColor;
    ctx.font = "500 13px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText(opts.filename.trim(), pad + windowWidth / 2, pad + 27);
  }

  ctx.font = `${fontSize}px ui-monospace, Consolas, monospace`;
  lines.forEach((line, idx) => {
    const y = pad + headerHeight + (idx + 1) * lineHeight - Math.round(lineHeight * 0.25);

    if (opts.showLineNumbers) {
      ctx.fillStyle = theme.lineNumberColor;
      ctx.textAlign = "right";
      ctx.fillText(
        String(idx + 1),
        pad + codePaddingX + gutterWidth - 14,
        y
      );
    }

    ctx.textAlign = "left";
    let cursorX = pad + codePaddingX + gutterWidth;
    const tokens = tokenizeCodeLine(line, opts.language);
    for (const tok of tokens) {
      ctx.fillStyle = theme.colors[tok.kind];
      ctx.fillText(tok.text, cursorX, y);
      cursorX += ctx.measureText(tok.text).width;
    }
  });

  ctx.restore();
}

export const SAMPLE_CODE_SNAP = `export async function hashText(input: string): Promise<string> {
  // Runs 100% locally via Web Crypto API
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}`;
