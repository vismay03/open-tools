"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, KeyRound, ShieldAlert, Trash2 } from "lucide-react";

import {
  SAMPLE_JWT,
  decodeJwt,
  verifyJwtHmacSignature,
  type HmacVerificationResult,
} from "@/lib/tools/jwt-decoder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function JwtDecoderTool() {
  const [token, setToken] = useState(SAMPLE_JWT);
  const [secret, setSecret] = useState("");
  const [verification, setVerification] = useState<HmacVerificationResult | null>(
    null
  );

  const decoded = useMemo(() => decodeJwt(token), [token]);

  useEffect(() => {
    let active = true;
    if (!decoded.ok || !secret) {
      setVerification(null);
      return;
    }

    verifyJwtHmacSignature(token, secret).then((res) => {
      if (active) setVerification(res);
    });

    return () => {
      active = false;
    };
  }, [token, secret, decoded.ok]);

  const statusBadge = (() => {
    if (!decoded.ok || !decoded.timing) return null;
    switch (decoded.timing.status) {
      case "valid":
        return (
          <Badge variant="secondary">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Not expired
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="destructive">
            <Clock className="h-3 w-3" />
            Expired
          </Badge>
        );
      case "not-yet-valid":
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3" />
            Not yet valid (nbf)
          </Badge>
        );
      case "no-expiration":
        return <Badge variant="outline">No exp claim</Badge>;
    }
  })();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-medium">Encoded JWT</CardTitle>
            {statusBadge}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setToken(SAMPLE_JWT)}
            >
              Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setToken("")}
              disabled={!token}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            spellCheck={false}
            placeholder="Paste JWT token (header.payload.signature)..."
            className="min-h-[110px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-relaxed break-all outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
          />
          {!decoded.ok && decoded.error && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{decoded.error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {decoded.ok && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-medium">
                  Header (Algorithm &amp; Token Type)
                </CardTitle>
                <CopyButton value={decoded.rawHeader ?? ""} />
              </CardHeader>
              <CardContent>
                <pre className="min-h-[180px] overflow-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed">
                  {decoded.rawHeader}
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-medium">
                  Payload (Claims)
                </CardTitle>
                <CopyButton value={decoded.rawPayload ?? ""} />
              </CardHeader>
              <CardContent className="space-y-3">
                <pre className="min-h-[180px] overflow-auto rounded-lg border bg-muted/20 p-3 font-mono text-xs leading-relaxed">
                  {decoded.rawPayload}
                </pre>
                {decoded.timing && (
                  <div className="grid gap-1.5 rounded-lg border bg-muted/10 p-3 text-xs text-muted-foreground">
                    {decoded.timing.issuedAt && (
                      <div>
                        <span className="font-medium text-foreground">iat:</span>{" "}
                        {decoded.timing.issuedAt}
                      </div>
                    )}
                    {decoded.timing.notBefore && (
                      <div>
                        <span className="font-medium text-foreground">nbf:</span>{" "}
                        {decoded.timing.notBefore}
                      </div>
                    )}
                    {decoded.timing.expiresAt && (
                      <div>
                        <span className="font-medium text-foreground">exp:</span>{" "}
                        {decoded.timing.expiresAt}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <KeyRound className="h-4 w-4" />
                Optional Signature Verification (Web Crypto API)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Input
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter HMAC secret (HS256/HS384/HS512) to verify locally..."
                  className="max-w-md font-mono text-xs"
                />
                {verification && (
                  verification.supported ? (
                    verification.valid ? (
                      <Badge variant="secondary">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        Signature verified ({verification.algorithm})
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <ShieldAlert className="h-3 w-3" />
                        Invalid signature ({verification.algorithm})
                      </Badge>
                    )
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {verification.reason}
                    </span>
                  )
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                Signature segment:{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono break-all">
                  {decoded.signature}
                </code>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
