export type CsvDelimiter = "," | ";" | "\t";

export function parseCsvRows(csvText: string, delimiter: CsvDelimiter): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const normalized = csvText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i]!;
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export function csvToJson(
  csvText: string,
  options: { delimiter: CsvDelimiter; hasHeader: boolean }
): { ok: boolean; output: string; rowCount?: number; error?: string } {
  if (!csvText.trim()) {
    return { ok: true, output: "[]", rowCount: 0 };
  }

  try {
    const rows = parseCsvRows(csvText, options.delimiter);
    if (rows.length === 0) {
      return { ok: true, output: "[]", rowCount: 0 };
    }

    if (!options.hasHeader) {
      return {
        ok: true,
        output: JSON.stringify(rows, null, 2),
        rowCount: rows.length,
      };
    }

    const headers = (rows[0] ?? []).map((h, idx) => h.trim() || `column_${idx + 1}`);
    const dataRows = rows.slice(1).map((r) => {
      const obj: Record<string, string> = {};
      headers.forEach((header, idx) => {
        obj[header] = r[idx] ?? "";
      });
      return obj;
    });

    return {
      ok: true,
      output: JSON.stringify(dataRows, null, 2),
      rowCount: dataRows.length,
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Failed to parse CSV",
    };
  }
}

function escapeCsvCell(value: unknown, delimiter: CsvDelimiter): string {
  const str =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

  if (
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function jsonToCsv(
  jsonText: string,
  delimiter: CsvDelimiter
): { ok: boolean; output: string; rowCount?: number; error?: string } {
  if (!jsonText.trim()) {
    return { ok: true, output: "", rowCount: 0 };
  }

  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      return {
        ok: false,
        output: "",
        error: "JSON input must be an array of objects or arrays.",
      };
    }
    if (parsed.length === 0) {
      return { ok: true, output: "", rowCount: 0 };
    }

    if (Array.isArray(parsed[0])) {
      const lines = (parsed as unknown[][]).map((row) =>
        row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter)
      );
      return { ok: true, output: lines.join("\n"), rowCount: parsed.length };
    }

    const objects = parsed.filter(
      (item): item is Record<string, unknown> =>
        item !== null && typeof item === "object" && !Array.isArray(item)
    );
    if (objects.length === 0) {
      return {
        ok: false,
        output: "",
        error: "Expected an array of JSON objects.",
      };
    }

    const headers = Array.from(
      new Set(objects.flatMap((obj) => Object.keys(obj)))
    );
    const headerLine = headers
      .map((h) => escapeCsvCell(h, delimiter))
      .join(delimiter);
    const bodyLines = objects.map((obj) =>
      headers.map((h) => escapeCsvCell(obj[h], delimiter)).join(delimiter)
    );

    return {
      ok: true,
      output: [headerLine, ...bodyLines].join("\n"),
      rowCount: objects.length,
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Invalid JSON",
    };
  }
}

export const SAMPLE_CSV = `id,name,role,active
1,"Ada Lovelace",Engineer,true
2,"Grace Hopper",Architect,true
3,"Alan Turing","Research, Lead",false`;
