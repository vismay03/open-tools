"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Clock } from "lucide-react";

import {
  WORLD_TIMEZONES,
  formatInTimezone,
  parseTimestampInput,
} from "@/lib/tools/timestamp-converter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function TimestampConverterTool() {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [input, setInput] = useState(() =>
    String(Math.floor(Date.now() / 1000))
  );
  const [unit, setUnit] = useState<"auto" | "seconds" | "milliseconds">(
    "auto"
  );

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parsed = useMemo(
    () => parseTimestampInput(input, unit, nowMs),
    [input, unit, nowMs]
  );

  const targetDate = useMemo(
    () =>
      parsed.ok && parsed.unixMillis !== undefined
        ? new Date(parsed.unixMillis)
        : null,
    [parsed]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">Current Unix Epoch:</span>
            <Badge variant="secondary" className="font-mono">
              {Math.floor(nowMs / 1000)}
            </Badge>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
          >
            Use Current Time
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
          <CardTitle className="text-sm font-medium">
            Timestamp or Date String
          </CardTitle>
          <div className="flex items-center gap-1">
            {(["auto", "seconds", "milliseconds"] as const).map((mode) => (
              <Button
                key={mode}
                size="sm"
                variant={unit === mode ? "default" : "outline"}
                onClick={() => setUnit(mode)}
              >
                {mode}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 1765890000 or 2026-12-16T10:30:00Z"
            className="font-mono text-xs"
          />

          {!parsed.ok && parsed.error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{parsed.error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {parsed.ok && targetDate && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                Converted Formats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {[
                { label: "Unix (seconds)", value: String(parsed.unixSeconds) },
                {
                  label: "Unix (milliseconds)",
                  value: String(parsed.unixMillis),
                },
                { label: "ISO 8601 (UTC)", value: parsed.isoUtc ?? "" },
                { label: "RFC / UTC", value: parsed.utcString ?? "" },
                { label: "Local Time", value: parsed.localString ?? "" },
                { label: "Relative", value: parsed.relative ?? "" },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 rounded-lg border bg-muted/20 p-2.5"
                >
                  <div>
                    <div className="text-[11px] text-muted-foreground">
                      {row.label}
                    </div>
                    <div className="font-mono font-medium">{row.value}</div>
                  </div>
                  <CopyButton value={row.value} label="Copy" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">
                World Timezones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {WORLD_TIMEZONES.map((tz) => (
                <div
                  key={tz.timeZone}
                  className="flex items-center justify-between gap-4 rounded-lg border bg-muted/20 p-2.5"
                >
                  <span className="font-medium text-muted-foreground">
                    {tz.label}
                  </span>
                  <span className="font-mono">
                    {formatInTimezone(targetDate, tz.timeZone)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
