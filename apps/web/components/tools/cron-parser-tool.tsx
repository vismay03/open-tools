"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CalendarClock } from "lucide-react";

import { CRON_PRESETS, parseCronExpression } from "@/lib/tools/cron-parser";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function CronParserTool() {
  const [expression, setExpression] = useState("*/15 * * * 1-5");
  const [anchorDate] = useState(() => new Date());

  const parsed = useMemo(
    () => parseCronExpression(expression, anchorDate, 5),
    [expression, anchorDate]
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Presets:
            </span>
            {CRON_PRESETS.map((preset) => (
              <Button
                key={preset.expr}
                size="sm"
                variant={expression === preset.expr ? "default" : "outline"}
                onClick={() => setExpression(preset.expr)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              value={expression}
              onChange={(e) => setExpression(e.target.value)}
              placeholder="* * * * *"
              className="font-mono text-sm"
            />
            <CopyButton value={expression} label="Copy Cron" />
          </div>

          <div className="grid grid-cols-5 gap-2 text-center text-[11px] text-muted-foreground">
            <span>minute (0-59)</span>
            <span>hour (0-23)</span>
            <span>day (1-31)</span>
            <span>month (1-12)</span>
            <span>weekday (0-6)</span>
          </div>

          {!parsed.ok && parsed.error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{parsed.error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {parsed.ok && (
        <>
          <Card>
            <CardContent className="flex items-center gap-3 py-5">
              <CalendarClock className="h-6 w-6 shrink-0 text-primary" />
              <div>
                <div className="text-xs font-medium text-muted-foreground">
                  Human-Readable Schedule
                </div>
                <div className="text-lg font-semibold">{parsed.summary}</div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Field Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5 text-xs">
                {parsed.fields?.map((f) => (
                  <div
                    key={f.label}
                    className="flex items-center justify-between gap-4 rounded-lg border bg-muted/20 p-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{f.label}</span>
                      <Badge variant="secondary" className="font-mono">
                        {f.expression}
                      </Badge>
                    </div>
                    <span className="truncate font-mono text-muted-foreground">
                      {f.values.length > 8
                        ? `${f.values.slice(0, 6).join(", ")} … (${f.values.length})`
                        : f.values.join(", ")}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Next 5 Upcoming Runs
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {parsed.nextRuns && parsed.nextRuns.length > 0 ? (
                  parsed.nextRuns.map((run, idx) => (
                    <div
                      key={run.toISOString()}
                      className="flex items-center justify-between rounded-lg border bg-muted/20 p-2.5"
                    >
                      <span className="text-muted-foreground">Run #{idx + 1}</span>
                      <span className="font-mono font-medium">
                        {run.toLocaleString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">
                    No matching runs found in the next 2 years.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
