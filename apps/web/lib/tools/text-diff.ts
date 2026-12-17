export type DiffLineKind = "equal" | "added" | "removed";

export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  leftLine?: number;
  rightLine?: number;
}

export interface DiffSummary {
  lines: DiffLine[];
  added: number;
  removed: number;
  unchanged: number;
}

export function computeLineDiff(
  leftText: string,
  rightText: string,
  options: { ignoreWhitespace?: boolean; ignoreCase?: boolean } = {}
): DiffSummary {
  const leftLines = leftText.split(/\r?\n/);
  const rightLines = rightText.split(/\r?\n/);

  const normalize = (line: string) => {
    let out = options.ignoreWhitespace ? line.trim().replace(/\s+/g, " ") : line;
    if (options.ignoreCase) out = out.toLowerCase();
    return out;
  };

  const m = leftLines.length;
  const n = rightLines.length;

  // Guard huge inputs against O(m*n) memory blowup in browser
  if (m * n > 400_000) {
    const lines: DiffLine[] = [];
    const maxLen = Math.max(m, n);
    let added = 0;
    let removed = 0;
    let unchanged = 0;
    for (let i = 0; i < maxLen; i++) {
      const l = leftLines[i];
      const r = rightLines[i];
      if (l !== undefined && r !== undefined && normalize(l) === normalize(r)) {
        lines.push({ kind: "equal", text: r, leftLine: i + 1, rightLine: i + 1 });
        unchanged++;
      } else {
        if (l !== undefined) {
          lines.push({ kind: "removed", text: l, leftLine: i + 1 });
          removed++;
        }
        if (r !== undefined) {
          lines.push({ kind: "added", text: r, rightLine: i + 1 });
          added++;
        }
      }
    }
    return { lines, added, removed, unchanged };
  }

  const dp: Uint32Array[] = Array.from(
    { length: m + 1 },
    () => new Uint32Array(n + 1)
  );

  for (let i = m - 1; i >= 0; i--) {
    const row = dp[i]!;
    const nextRow = dp[i + 1]!;
    const leftNorm = normalize(leftLines[i] ?? "");
    for (let j = n - 1; j >= 0; j--) {
      if (leftNorm === normalize(rightLines[j] ?? "")) {
        row[j] = (nextRow[j + 1] ?? 0) + 1;
      } else {
        const down = nextRow[j] ?? 0;
        const right = row[j + 1] ?? 0;
        row[j] = down >= right ? down : right;
      }
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  while (i < m && j < n) {
    const leftLine = leftLines[i] ?? "";
    const rightLine = rightLines[j] ?? "";
    if (normalize(leftLine) === normalize(rightLine)) {
      lines.push({
        kind: "equal",
        text: rightLine,
        leftLine: i + 1,
        rightLine: j + 1,
      });
      unchanged++;
      i++;
      j++;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      lines.push({ kind: "removed", text: leftLine, leftLine: i + 1 });
      removed++;
      i++;
    } else {
      lines.push({ kind: "added", text: rightLine, rightLine: j + 1 });
      added++;
      j++;
    }
  }

  while (i < m) {
    lines.push({ kind: "removed", text: leftLines[i] ?? "", leftLine: i + 1 });
    removed++;
    i++;
  }
  while (j < n) {
    lines.push({ kind: "added", text: rightLines[j] ?? "", rightLine: j + 1 });
    added++;
    j++;
  }

  return { lines, added, removed, unchanged };
}
