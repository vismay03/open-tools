export interface CronFieldBreakdown {
  label: string;
  expression: string;
  values: number[];
}

export interface CronParseResult {
  ok: boolean;
  summary?: string;
  fields?: CronFieldBreakdown[];
  nextRuns?: Date[];
  error?: string;
}

const MONTH_NAMES: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

const DOW_NAMES: Record<string, number> = {
  SUN: 0,
  MON: 1,
  TUE: 2,
  WED: 3,
  THU: 4,
  FRI: 5,
  SAT: 6,
};

const DOW_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const CRON_PRESETS = [
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Every hour", expr: "0 * * * *" },
  { label: "Weekdays 9:00 AM", expr: "0 9 * * 1-5" },
  { label: "Daily midnight", expr: "0 0 * * *" },
  { label: "1st of every month", expr: "0 0 1 * *" },
];

function parseFieldToken(
  token: string,
  min: number,
  max: number,
  nameMap?: Record<string, number>,
  wrapSevenToZero = false
): number[] {
  const replaceNames = (val: string) => {
    const upper = val.toUpperCase();
    if (nameMap && upper in nameMap) {
      return String(nameMap[upper]);
    }
    return val;
  };

  const parts = token.split(",");
  const set = new Set<number>();

  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) {
      throw new Error(`Empty segment in "${token}"`);
    }

    const [rangeRaw, stepRaw] = trimmed.split("/");
    if (trimmed.split("/").length > 2) {
      throw new Error(`Invalid step syntax "${trimmed}"`);
    }

    let step = 1;
    if (stepRaw !== undefined) {
      if (!/^\d+$/.test(stepRaw) || Number(stepRaw) <= 0) {
        throw new Error(`Invalid step value "${stepRaw}"`);
      }
      step = Number(stepRaw);
    }

    let start = min;
    let end = max;

    if (rangeRaw !== "*") {
      if (rangeRaw?.includes("-")) {
        const [aRaw, bRaw] = rangeRaw.split("-");
        if (!aRaw || !bRaw || rangeRaw.split("-").length !== 2) {
          throw new Error(`Invalid range "${rangeRaw}"`);
        }
        const a = Number(replaceNames(aRaw));
        const b = Number(replaceNames(bRaw));
        if (
          !Number.isInteger(a) ||
          !Number.isInteger(b) ||
          a < min ||
          b > max ||
          a > b
        ) {
          throw new Error(`Range out of bounds in "${rangeRaw}" (${min}-${max})`);
        }
        start = a;
        end = b;
      } else {
        const single = Number(replaceNames(rangeRaw ?? ""));
        if (!Number.isInteger(single) || single < min || single > max) {
          throw new Error(`Value out of bounds "${rangeRaw}" (${min}-${max})`);
        }
        start = single;
        end = stepRaw !== undefined ? max : single;
      }
    }

    for (let v = start; v <= end; v += step) {
      set.add(wrapSevenToZero && v === 7 ? 0 : v);
    }
  }

  return Array.from(set).sort((a, b) => a - b);
}

function describeSchedule(
  minuteExpr: string,
  hourExpr: string,
  domExpr: string,
  monthExpr: string,
  dowExpr: string,
  minutes: number[],
  hours: number[],
  dows: number[]
): string {
  const parts: string[] = [];

  if (minuteExpr === "*" && hourExpr === "*") {
    parts.push("Every minute");
  } else if (minuteExpr.startsWith("*/") && hourExpr === "*") {
    parts.push(`Every ${minuteExpr.slice(2)} minutes`);
  } else if (hourExpr.startsWith("*/") && minuteExpr === "0") {
    parts.push(`Every ${hourExpr.slice(2)} hours`);
  } else if (minutes.length === 1 && hours.length === 1) {
    const hh = String(hours[0]).padStart(2, "0");
    const mm = String(minutes[0]).padStart(2, "0");
    parts.push(`At ${hh}:${mm}`);
  } else if (minutes.length === 1 && hourExpr === "*") {
    parts.push(`At minute :${String(minutes[0]).padStart(2, "0")} past every hour`);
  } else {
    parts.push(`At minutes [${minuteExpr}] of hours [${hourExpr}]`);
  }

  if (domExpr !== "*") {
    parts.push(`on day ${domExpr} of the month`);
  }
  if (monthExpr !== "*") {
    parts.push(`in month(s) ${monthExpr}`);
  }
  if (dowExpr !== "*") {
    if (dowExpr === "1-5") {
      parts.push("on weekdays (Mon–Fri)");
    } else if (dows.length <= 3) {
      parts.push(`on ${dows.map((d) => DOW_LABELS[d] ?? d).join(", ")}`);
    } else {
      parts.push(`on days of week [${dowExpr}]`);
    }
  }

  return parts.join(" ");
}

export function parseCronExpression(
  expression: string,
  fromDate = new Date(),
  count = 5
): CronParseResult {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) {
    return {
      ok: false,
      error: `Expected 5 space-separated fields (minute hour dom month dow), got ${parts.length}.`,
    };
  }

  const [minExpr, hourExpr, domExpr, monExpr, dowExpr] = parts as [
    string,
    string,
    string,
    string,
    string,
  ];

  try {
    const minutes = parseFieldToken(minExpr, 0, 59);
    const hours = parseFieldToken(hourExpr, 0, 23);
    const doms = parseFieldToken(domExpr, 1, 31);
    const months = parseFieldToken(monExpr, 1, 12, MONTH_NAMES);
    const dows = parseFieldToken(dowExpr, 0, 7, DOW_NAMES, true);

    const minSet = new Set(minutes);
    const hourSet = new Set(hours);
    const domSet = new Set(doms);
    const monthSet = new Set(months);
    const dowSet = new Set(dows);

    const domWild = domExpr === "*";
    const dowWild = dowExpr === "*";

    const nextRuns: Date[] = [];
    const cursor = new Date(fromDate.getTime());
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);

    // Scan up to 2 years of minutes/days safely
    const maxDateMs = fromDate.getTime() + 1000 * 60 * 60 * 24 * 366 * 2;
    let iterations = 0;

    while (
      nextRuns.length < count &&
      cursor.getTime() <= maxDateMs &&
      iterations < 600_000
    ) {
      iterations++;
      const month = cursor.getMonth() + 1;
      if (!monthSet.has(month)) {
        cursor.setMonth(cursor.getMonth() + 1, 1);
        cursor.setHours(0, 0, 0, 0);
        continue;
      }

      const dom = cursor.getDate();
      const dow = cursor.getDay();
      const dayMatches =
        domWild && dowWild
          ? true
          : domWild
            ? dowSet.has(dow)
            : dowWild
              ? domSet.has(dom)
              : domSet.has(dom) || dowSet.has(dow);

      if (!dayMatches) {
        cursor.setDate(cursor.getDate() + 1);
        cursor.setHours(0, 0, 0, 0);
        continue;
      }

      if (!hourSet.has(cursor.getHours())) {
        cursor.setHours(cursor.getHours() + 1, 0, 0, 0);
        continue;
      }

      if (!minSet.has(cursor.getMinutes())) {
        cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
        continue;
      }

      nextRuns.push(new Date(cursor.getTime()));
      cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
    }

    return {
      ok: true,
      summary: describeSchedule(
        minExpr,
        hourExpr,
        domExpr,
        monExpr,
        dowExpr,
        minutes,
        hours,
        dows
      ),
      fields: [
        { label: "Minute", expression: minExpr, values: minutes },
        { label: "Hour", expression: hourExpr, values: hours },
        { label: "Day (Month)", expression: domExpr, values: doms },
        { label: "Month", expression: monExpr, values: months },
        { label: "Day (Week)", expression: dowExpr, values: dows },
      ],
      nextRuns,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid cron expression",
    };
  }
}
