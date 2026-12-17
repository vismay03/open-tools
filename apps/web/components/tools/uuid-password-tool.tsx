"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { generatePassword, generateUuids } from "@/lib/tools/uuid-password";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function UuidPasswordTool() {
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUppercase, setUuidUppercase] = useState(false);
  const [uuids, setUuids] = useState<string[]>(() => generateUuids(5, false));

  const [pwLength, setPwLength] = useState(20);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwNumbers, setPwNumbers] = useState(true);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [pwResult, setPwResult] = useState(() =>
    generatePassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    })
  );

  function regenerateUuids(nextCount = uuidCount, nextUpper = uuidUppercase) {
    setUuids(generateUuids(nextCount, nextUpper));
  }

  function regeneratePassword(overrides?: Partial<{
    length: number;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  }>) {
    setPwResult(
      generatePassword({
        length: overrides?.length ?? pwLength,
        uppercase: overrides?.uppercase ?? pwUpper,
        lowercase: overrides?.lowercase ?? pwLower,
        numbers: overrides?.numbers ?? pwNumbers,
        symbols: overrides?.symbols ?? pwSymbols,
      })
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">
            UUID v4 Generator (Web Crypto)
          </CardTitle>
          <CopyButton value={uuids.join("\n")} label="Copy All" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Count:</span>
              <Input
                type="number"
                min={1}
                max={100}
                value={uuidCount}
                onChange={(e) => {
                  const val = Math.min(100, Math.max(1, Number(e.target.value) || 1));
                  setUuidCount(val);
                  regenerateUuids(val, uuidUppercase);
                }}
                className="h-7 w-20 text-xs"
              />
            </label>
            <Button
              size="sm"
              variant={uuidUppercase ? "default" : "outline"}
              onClick={() => {
                const next = !uuidUppercase;
                setUuidUppercase(next);
                regenerateUuids(uuidCount, next);
              }}
            >
              Uppercase
            </Button>
            <Button size="sm" onClick={() => regenerateUuids()}>
              <RefreshCw className="h-3.5 w-3.5" />
              Generate
            </Button>
          </div>

          <textarea
            readOnly
            value={uuids.join("\n")}
            className="min-h-[240px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed outline-none"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-medium">
              Password Generator
            </CardTitle>
            <Badge variant="secondary">{pwResult.entropyBits} bits entropy</Badge>
          </div>
          <CopyButton value={pwResult.password} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-3 font-mono text-sm break-all">
            {pwResult.password}
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Length: {pwLength}</span>
              <input
                type="range"
                min={8}
                max={64}
                value={pwLength}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setPwLength(next);
                  regeneratePassword({ length: next });
                }}
                className="w-48"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={pwUpper ? "default" : "outline"}
                onClick={() => {
                  const next = !pwUpper;
                  setPwUpper(next);
                  regeneratePassword({ uppercase: next });
                }}
              >
                A-Z
              </Button>
              <Button
                size="sm"
                variant={pwLower ? "default" : "outline"}
                onClick={() => {
                  const next = !pwLower;
                  setPwLower(next);
                  regeneratePassword({ lowercase: next });
                }}
              >
                a-z
              </Button>
              <Button
                size="sm"
                variant={pwNumbers ? "default" : "outline"}
                onClick={() => {
                  const next = !pwNumbers;
                  setPwNumbers(next);
                  regeneratePassword({ numbers: next });
                }}
              >
                0-9
              </Button>
              <Button
                size="sm"
                variant={pwSymbols ? "default" : "outline"}
                onClick={() => {
                  const next = !pwSymbols;
                  setPwSymbols(next);
                  regeneratePassword({ symbols: next });
                }}
              >
                Symbols
              </Button>
            </div>
          </div>

          <Button onClick={() => regeneratePassword()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Generate New Password
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
