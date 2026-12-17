export interface DecodedJwt {
  ok: boolean;
  header?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  rawHeader?: string;
  rawPayload?: string;
  signature?: string;
  error?: string;
  timing?: {
    issuedAt?: string;
    notBefore?: string;
    expiresAt?: string;
    status: "valid" | "expired" | "not-yet-valid" | "no-expiration";
  };
}

function decodeBase64UrlToString(segment: string): string {
  const padded = segment
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(segment.length / 4) * 4, "=");

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function formatUnixClaim(value: unknown): string | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return new Date(value * 1000).toLocaleString();
}

export function decodeJwt(token: string): DecodedJwt {
  const trimmed = token.trim();
  if (!trimmed) {
    return { ok: false };
  }

  const normalized = trimmed.replace(/^Bearer\s+/i, "");
  const parts = normalized.split(".");
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `Expected 3 dot-separated JWT segments, got ${parts.length}.`,
    };
  }

  const [headerSeg, payloadSeg, signatureSeg] = parts as [string, string, string];

  try {
    const rawHeader = decodeBase64UrlToString(headerSeg);
    const rawPayload = decodeBase64UrlToString(payloadSeg);
    const header = JSON.parse(rawHeader) as Record<string, unknown>;
    const payload = JSON.parse(rawPayload) as Record<string, unknown>;

    const nowSec = Math.floor(Date.now() / 1000);
    const exp = typeof payload.exp === "number" ? payload.exp : undefined;
    const nbf = typeof payload.nbf === "number" ? payload.nbf : undefined;

    let status: NonNullable<DecodedJwt["timing"]>["status"] = "no-expiration";
    if (nbf !== undefined && nowSec < nbf) {
      status = "not-yet-valid";
    } else if (exp !== undefined) {
      status = nowSec >= exp ? "expired" : "valid";
    }

    return {
      ok: true,
      header,
      payload,
      rawHeader: JSON.stringify(header, null, 2),
      rawPayload: JSON.stringify(payload, null, 2),
      signature: signatureSeg,
      timing: {
        issuedAt: formatUnixClaim(payload.iat),
        notBefore: formatUnixClaim(payload.nbf),
        expiresAt: formatUnixClaim(payload.exp),
        status,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Failed to decode JWT: ${err.message}`
          : "Failed to decode JWT.",
    };
  }
}

export type HmacVerificationResult =
  | { supported: true; valid: boolean; algorithm: string }
  | { supported: false; reason: string };

const HMAC_MAP: Record<string, "SHA-256" | "SHA-384" | "SHA-512"> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

function base64UrlToBytes(segment: string): Uint8Array {
  const padded = segment
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(segment.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function verifyJwtHmacSignature(
  token: string,
  secret: string
): Promise<HmacVerificationResult> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    return {
      supported: false,
      reason: "Web Crypto API is unavailable in this browser context.",
    };
  }

  const normalized = token.trim().replace(/^Bearer\s+/i, "");
  const parts = normalized.split(".");
  if (parts.length !== 3) {
    return { supported: false, reason: "Token does not have 3 segments." };
  }

  const [headerSeg, payloadSeg, signatureSeg] = parts as [string, string, string];
  let alg = "";
  try {
    const header = JSON.parse(decodeBase64UrlToString(headerSeg)) as {
      alg?: unknown;
    };
    alg = typeof header.alg === "string" ? header.alg : "";
  } catch {
    return { supported: false, reason: "Invalid JWT header." };
  }

  const hash = HMAC_MAP[alg];
  if (!hash) {
    return {
      supported: false,
      reason: `Client-side secret verification supports HS256/HS384/HS512 (token uses ${alg || "unknown"}).`,
    };
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash },
    false,
    ["verify"]
  );

  const signatureBytes = base64UrlToBytes(signatureSeg);
  const dataBytes = encoder.encode(`${headerSeg}.${payloadSeg}`);
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    new Uint8Array(signatureBytes),
    new Uint8Array(dataBytes)
  );

  return { supported: true, valid, algorithm: alg };
}

export const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJBZGEgTG92ZWxhY2UiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3MTAwMDAwMDAsImV4cCI6MTk5OTk5OTk5OX0.y2jE08wa-mA_P92V52qjWraKoje6zQ2qsILTU90LMeI";
