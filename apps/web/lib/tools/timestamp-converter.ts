export interface TimestampBreakdown {
  ok: boolean;
  unixSeconds?: number;
  unixMillis?: number;
  isoUtc?: string;
  utcString?: string;
  localString?: string;
  relative?: string;
  error?: string;
}

export const WORLD_TIMEZONES = [
  { label: "UTC", timeZone: "UTC" },
  { label: "New York (ET)", timeZone: "America/New_York" },
  { label: "London (GMT/BST)", timeZone: "Europe/London" },
  { label: "Berlin (CET)", timeZone: "Europe/Berlin" },
  { label: "India (IST)", timeZone: "Asia/Kolkata" },
  { label: "Tokyo (JST)", timeZone: "Asia/Tokyo" },
  { label: "Sydney (AEST)", timeZone: "Australia/Sydney" },
];

function formatRelative(date: Date, nowMs: number): string {
  const diffSec = Math.round((date.getTime() - nowMs) / 1000);
  const abs = Math.abs(diffSec);
  const suffix = diffSec >= 0 ? "from now" : "ago";

  if (abs < 60) return `${abs}s ${suffix}`;
  if (abs < 3600) return `${Math.round(abs / 60)}m ${suffix}`;
  if (abs < 86400) return `${Math.round(abs / 3600)}h ${suffix}`;
  return `${Math.round(abs / 86400)}d ${suffix}`;
}

export function parseTimestampInput(
  input: string,
  unit: "auto" | "seconds" | "milliseconds" = "auto",
  nowMs = Date.now()
): TimestampBreakdown {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false };
  }

  let date: Date;

  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
      return { ok: false, error: "Numeric timestamp is out of range." };
    }
    const useMillis =
      unit === "milliseconds" || (unit === "auto" && Math.abs(num) >= 1e12);
    date = new Date(useMillis ? num : num * 1000);
  } else {
    date = new Date(trimmed);
  }

  if (Number.isNaN(date.getTime())) {
    return {
      ok: false,
      error: "Could not parse timestamp or ISO/date string.",
    };
  }

  return {
    ok: true,
    unixSeconds: Math.floor(date.getTime() / 1000),
    unixMillis: date.getTime(),
    isoUtc: date.toISOString(),
    utcString: date.toUTCString(),
    localString: date.toLocaleString(),
    relative: formatRelative(date, nowMs),
  };
}

export function formatInTimezone(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}
