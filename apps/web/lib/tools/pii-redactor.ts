export type PiiCategoryId =
  | "email"
  | "phone"
  | "ipv4"
  | "jwt"
  | "apiKey"
  | "card";

export interface PiiRule {
  id: PiiCategoryId;
  label: string;
  replacement: string;
  pattern: RegExp;
}

export const PII_RULES: PiiRule[] = [
  {
    id: "jwt",
    label: "JWT Tokens",
    replacement: "[JWT_REDACTED]",
    pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
  },
  {
    id: "apiKey",
    label: "API Keys (sk- / ghp_ / AKIA)",
    replacement: "[API_KEY_REDACTED]",
    pattern: /\b(?:sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/g,
  },
  {
    id: "email",
    label: "Email Addresses",
    replacement: "[EMAIL]",
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    id: "ipv4",
    label: "IPv4 Addresses",
    replacement: "[IP_ADDRESS]",
    pattern: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g,
  },
  {
    id: "phone",
    label: "Phone Numbers",
    replacement: "[PHONE]",
    pattern: /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}(?!\w)/g,
  },
  {
    id: "card",
    label: "Card-like 16-digit Numbers",
    replacement: "[CARD_REDACTED]",
    pattern: /\b(?:\d{4}[\s-]?){3}\d{4}\b/g,
  },
];

export interface RedactionResult {
  redacted: string;
  totalMatches: number;
  counts: Record<PiiCategoryId, number>;
}

export function redactSensitiveText(
  input: string,
  enabledRules: PiiCategoryId[],
  maskStyle: "label" | "asterisks" = "label"
): RedactionResult {
  let output = input;
  const counts: Record<PiiCategoryId, number> = {
    jwt: 0,
    apiKey: 0,
    email: 0,
    ipv4: 0,
    phone: 0,
    card: 0,
  };
  let totalMatches = 0;

  for (const rule of PII_RULES) {
    if (!enabledRules.includes(rule.id)) continue;
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    output = output.replace(regex, (matched) => {
      counts[rule.id] += 1;
      totalMatches += 1;
      return maskStyle === "asterisks"
        ? "*".repeat(Math.min(matched.length, 16))
        : rule.replacement;
    });
  }

  return {
    redacted: output,
    totalMatches,
    counts,
  };
}

export const SAMPLE_PII_LOG = `[2026-12-16T10:15:00Z] Auth request from 192.168.1.42
User: ada.lovelace@example.com (Phone: +1 (415) 555-0192)
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyJ9.y2jE08wa-mA_P92V52qjWraKoje6zQ2qsILTU90LMeI
Token: sk-live9876543210abcdef1234
Card ending check: 4111-1111-1111-4242`;
