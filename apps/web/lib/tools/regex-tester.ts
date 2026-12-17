export interface RegexMatchItem {
  index: number;
  end: number;
  match: string;
  groups: string[];
  namedGroups: Record<string, string>;
}

export interface RegexTestResult {
  ok: boolean;
  matches: RegexMatchItem[];
  replaced?: string;
  error?: string;
}

export const REGEX_PRESETS = [
  {
    name: "Email",
    pattern: "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",
    flags: "g",
    sample: "Contact support@toolplatform.dev or admin@example.org for help.",
  },
  {
    name: "URL",
    pattern: "https?://[\\w.-]+(?:\\.[\\w.-]+)+(?:/[^\\s]*)?",
    flags: "g",
    sample: "Visit https://toolplatform.dev/tools/regex-tester or http://localhost:3000.",
  },
  {
    name: "UUID v4",
    pattern:
      "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}",
    flags: "gi",
    sample: "IDs: 550e8400-e29b-41d4-a716-446655440000 and invalid-id-123.",
  },
  {
    name: "ISO Date",
    pattern: "(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})",
    flags: "g",
    sample: "Releases on 2026-04-12 and 2026-12-16.",
  },
];

export function runRegexTest(
  pattern: string,
  flags: string,
  text: string,
  replacement?: string
): RegexTestResult {
  if (!pattern) {
    return { ok: true, matches: [], replaced: text };
  }

  try {
    const cleanFlags = Array.from(new Set(flags.split(""))).join("");
    const regex = new RegExp(pattern, cleanFlags);
    const matches: RegexMatchItem[] = [];
    const maxMatches = 500;

    if (regex.global) {
      let execResult: RegExpExecArray | null;
      while ((execResult = regex.exec(text)) !== null) {
        matches.push({
          index: execResult.index,
          end: execResult.index + execResult[0].length,
          match: execResult[0],
          groups: execResult.slice(1).map((g) => g ?? ""),
          namedGroups: execResult.groups ? { ...execResult.groups } : {},
        });
        if (execResult[0].length === 0) {
          regex.lastIndex += 1;
        }
        if (matches.length >= maxMatches) break;
      }
    } else {
      const execResult = regex.exec(text);
      if (execResult) {
        matches.push({
          index: execResult.index,
          end: execResult.index + execResult[0].length,
          match: execResult[0],
          groups: execResult.slice(1).map((g) => g ?? ""),
          namedGroups: execResult.groups ? { ...execResult.groups } : {},
        });
      }
    }

    const replaced =
      replacement !== undefined
        ? text.replace(new RegExp(pattern, cleanFlags), replacement)
        : undefined;

    return { ok: true, matches, replaced };
  } catch (err) {
    return {
      ok: false,
      matches: [],
      error: err instanceof Error ? err.message : "Invalid regular expression",
    };
  }
}
