"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Plus, Trash2 } from "lucide-react";

import {
  decodeUrlText,
  encodeUrlText,
  parseUrlDetails,
  rebuildUrlWithParams,
  type ParsedUrlParam,
} from "@/lib/tools/url-tools";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function UrlEncoderParserTool() {
  const [urlInput, setUrlInput] = useState(
    "https://toolplatform.dev/tools/url-encoder-parser?utm_source=browser&q=hello+world#preview"
  );

  const [codecInput, setCodecInput] = useState(
    "https://example.com/search?q=browser tools & privacy=100%"
  );
  const [codecAction, setCodecAction] = useState<"encode" | "decode">("encode");
  const [codecScope, setCodecScope] = useState<"component" | "full">("component");

  const parsed = useMemo(() => parseUrlDetails(urlInput), [urlInput]);

  const codecResult = useMemo(() => {
    return codecAction === "encode"
      ? encodeUrlText(codecInput, codecScope)
      : decodeUrlText(codecInput, codecScope);
  }, [codecInput, codecAction, codecScope]);

  function updateParam(index: number, patch: Partial<ParsedUrlParam>) {
    const next = parsed.params.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    setUrlInput(rebuildUrlWithParams(urlInput, next));
  }

  function addParam() {
    const next = [...parsed.params, { key: "key", value: "value" }];
    setUrlInput(rebuildUrlWithParams(urlInput, next));
  }

  function removeParam(index: number) {
    const next = parsed.params.filter((_, idx) => idx !== index);
    setUrlInput(rebuildUrlWithParams(urlInput, next));
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">
            URL Parser &amp; Query Parameter Editor
          </CardTitle>
          <CopyButton value={urlInput} label="Copy URL" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/path?foo=bar"
            className="font-mono text-xs"
          />

          {!parsed.ok && parsed.error && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{parsed.error}</span>
            </div>
          )}

          {parsed.ok && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2 rounded-lg border bg-muted/20 p-3 text-xs">
                {[
                  ["Protocol", parsed.protocol],
                  ["Origin", parsed.origin],
                  ["Hostname", parsed.hostname],
                  ["Port", parsed.port],
                  ["Pathname", parsed.pathname],
                  ["Search", parsed.search || "(none)"],
                  ["Hash", parsed.hash || "(none)"],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between gap-4 border-b pb-1.5 last:border-0 last:pb-0">
                    <span className="font-medium text-muted-foreground">
                      {label}
                    </span>
                    <span className="font-mono break-all text-right">{val}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Query Parameters ({parsed.params.length})
                  </span>
                  <Button size="xs" variant="outline" onClick={addParam}>
                    <Plus className="h-3 w-3" />
                    Add param
                  </Button>
                </div>
                {parsed.params.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No query parameters in this URL.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {parsed.params.map((param, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          value={param.key}
                          onChange={(e) =>
                            updateParam(idx, { key: e.target.value })
                          }
                          placeholder="key"
                          className="h-7 font-mono text-xs"
                        />
                        <Input
                          value={param.value}
                          onChange={(e) =>
                            updateParam(idx, { value: e.target.value })
                          }
                          placeholder="value"
                          className="h-7 font-mono text-xs"
                        />
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          onClick={() => removeParam(idx)}
                          aria-label="Remove parameter"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
          <CardTitle className="text-sm font-medium">
            URL Percent-Encoder / Decoder
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={codecAction === "encode" ? "default" : "outline"}
              onClick={() => setCodecAction("encode")}
            >
              Encode
            </Button>
            <Button
              size="sm"
              variant={codecAction === "decode" ? "default" : "outline"}
              onClick={() => setCodecAction("decode")}
            >
              Decode
            </Button>
            <Button
              size="sm"
              variant={codecScope === "component" ? "default" : "outline"}
              onClick={() => setCodecScope("component")}
            >
              encodeURIComponent
            </Button>
            <Button
              size="sm"
              variant={codecScope === "full" ? "default" : "outline"}
              onClick={() => setCodecScope("full")}
            >
              encodeURI
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          <textarea
            value={codecInput}
            onChange={(e) => setCodecInput(e.target.value)}
            spellCheck={false}
            className="min-h-[150px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
          <div className="space-y-2">
            <div className="flex justify-end">
              <CopyButton value={codecResult.output} disabled={!codecResult.ok} />
            </div>
            {!codecResult.ok && codecResult.error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {codecResult.error}
              </div>
            ) : (
              <textarea
                readOnly
                value={codecResult.output}
                spellCheck={false}
                className="min-h-[150px] w-full resize-y rounded-lg border bg-muted/20 p-3 font-mono text-xs outline-none"
              />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
