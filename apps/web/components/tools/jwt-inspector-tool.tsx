"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";

import {
  SAMPLE_JWT,
  decodeJwt,
  verifyJwtHmacSignature,
  type HmacVerificationResult,
} from "@/lib/tools/jwt-decoder";
import {
  STANDARD_JWT_CLAIMS,
  auditJwtSecurity,
  signJwtHmac,
} from "@/lib/tools/jwt-inspector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function JwtInspectorTool() {
  const [mode, setMode] = useState<"inspect" | "sign">("inspect");
  const [token, setToken] = useState(SAMPLE_JWT);
  const [verifySecret, setVerifySecret] = useState("your-256-bit-secret");
  const [verification, setVerification] =
    useState<HmacVerificationResult | null>(null);

  const [signAlg, setSignAlg] = useState<"HS256" | "HS384" | "HS512">("HS256");
  const [signPayload, setSignPayload] = useState(
    '{\n  "sub": "user_123",\n  "name": "Ada Lovelace",\n  "role": "admin",\n  "iat": 1767200000,\n  "exp": 1999999999\n}'
  );
  const [signSecret, setSignSecret] = useState("your-256-bit-secret");
  const [signedToken, setSignedToken] = useState("");
  const [signError, setSignError] = useState<string | null>(null);

  const decoded = useMemo(() => decodeJwt(token), [token]);
  const findings = useMemo(() => auditJwtSecurity(decoded), [decoded]);

  useEffect(() => {
    let active = true;
    if (!decoded.ok || !verifySecret) {
      return () => {
        active = false;
      };
    }
    verifyJwtHmacSignature(token, verifySecret).then((res) => {
      if (active) setVerification(res);
    });
    return () => {
      active = false;
    };
  }, [token, verifySecret, decoded.ok]);

  async function handleGenerateJwt() {
    setSignError(null);
    try {
      const jwt = await signJwtHmac(signPayload, signSecret, signAlg);
      setSignedToken(jwt);
    } catch (err) {
      setSignError(
        err instanceof Error ? err.message : "Failed to sign JWT payload."
      );
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={mode === "inspect" ? "default" : "outline"}
              onClick={() => setMode("inspect")}
            >
              Inspect &amp; Audit JWT
            </Button>
            <Button
              size="sm"
              variant={mode === "sign" ? "default" : "outline"}
              onClick={() => setMode("sign")}
            >
              Sign New HMAC JWT
            </Button>
          </div>
          {mode === "inspect" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setToken(SAMPLE_JWT)}
            >
              Load Sample JWT
            </Button>
          )}
        </CardContent>
      </Card>

      {mode === "inspect" ? (
        <>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Token Input</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <textarea
                value={token}
                onChange={(e) => setToken(e.target.value)}
                spellCheck={false}
                className="min-h-[96px] w-full resize-y rounded-lg border bg-muted/30 p-3 font-mono text-xs break-all outline-none"
              />
              {!decoded.ok && decoded.error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                  {decoded.error}
                </div>
              )}
            </CardContent>
          </Card>

          {decoded.ok && (
            <>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Security &amp; Claim Audit
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {findings.map((f, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-lg border p-3 ${
                        f.severity === "warning"
                          ? "border-amber-500/30 bg-amber-500/10"
                          : "bg-muted/20"
                      }`}
                    >
                      {f.severity === "warning" ? (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      <div>
                        <div className="font-semibold">{f.title}</div>
                        <div className="text-muted-foreground">{f.detail}</div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <CardTitle className="text-sm font-medium">Header</CardTitle>
                    <CopyButton value={decoded.rawHeader ?? ""} />
                  </CardHeader>
                  <CardContent>
                    <pre className="rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                      {decoded.rawHeader}
                    </pre>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <CardTitle className="text-sm font-medium">
                      Payload &amp; Registered Claims
                    </CardTitle>
                    <CopyButton value={decoded.rawPayload ?? ""} />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <pre className="rounded-lg border bg-muted/20 p-3 font-mono text-xs">
                      {decoded.rawPayload}
                    </pre>
                    {decoded.payload && (
                      <div className="space-y-1.5 text-xs">
                        {Object.entries(decoded.payload).map(([k, v]) => (
                          <div
                            key={k}
                            className="flex flex-wrap items-center justify-between gap-2 rounded border bg-muted/15 px-2.5 py-1.5"
                          >
                            <div>
                              <span className="font-mono font-semibold">
                                {k}
                              </span>
                              {STANDARD_JWT_CLAIMS[k] && (
                                <span className="ml-2 text-[11px] text-muted-foreground">
                                  {STANDARD_JWT_CLAIMS[k]}
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-muted-foreground">
                              {JSON.stringify(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm font-medium">
                    <KeyRound className="h-4 w-4" />
                    HMAC Signature Verification
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3">
                  <Input
                    type="password"
                    value={verifySecret}
                    onChange={(e) => setVerifySecret(e.target.value)}
                    placeholder="Enter HS256/HS384/HS512 secret..."
                    className="max-w-sm font-mono text-xs"
                  />
                  {verifySecret && verification && (
                    verification.supported ? (
                      verification.valid ? (
                        <Badge variant="secondary">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          Verified ({verification.algorithm})
                        </Badge>
                      ) : (
                        <Badge variant="destructive">Invalid signature</Badge>
                      )
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {verification.reason}
                      </span>
                    )
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              Sign JWT Locally with Web Crypto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["HS256", "HS384", "HS512"] as const).map((alg) => (
                <Button
                  key={alg}
                  size="sm"
                  variant={signAlg === alg ? "default" : "outline"}
                  onClick={() => setSignAlg(alg)}
                >
                  {alg}
                </Button>
              ))}
              <Input
                value={signSecret}
                onChange={(e) => setSignSecret(e.target.value)}
                placeholder="Signing secret"
                className="max-w-xs font-mono text-xs"
              />
              <Button size="sm" onClick={handleGenerateJwt}>
                Sign JWT
              </Button>
            </div>

            <textarea
              value={signPayload}
              onChange={(e) => setSignPayload(e.target.value)}
              spellCheck={false}
              className="min-h-[180px] w-full rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none"
            />

            {signError && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {signError}
              </div>
            )}

            {signedToken && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Signed JWT Output
                  </span>
                  <div className="flex gap-2">
                    <CopyButton value={signedToken} label="Copy JWT" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setToken(signedToken);
                        setVerifySecret(signSecret);
                        setMode("inspect");
                      }}
                    >
                      Inspect Token
                    </Button>
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/20 p-3 font-mono text-xs break-all">
                  {signedToken}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
