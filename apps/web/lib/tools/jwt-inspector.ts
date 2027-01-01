import type { DecodedJwt } from "@/lib/tools/jwt-decoder";

export interface JwtSecurityFinding {
  severity: "warning" | "info" | "ok";
  title: string;
  detail: string;
}

export const STANDARD_JWT_CLAIMS: Record<string, string> = {
  iss: "Issuer — principal that issued the token",
  sub: "Subject — unique identifier of the user/entity",
  aud: "Audience — intended recipient(s) of the token",
  exp: "Expiration Time — Unix timestamp after which token is invalid",
  nbf: "Not Before — Unix timestamp before which token is invalid",
  iat: "Issued At — Unix timestamp when token was created",
  jti: "JWT ID — unique identifier to prevent replay attacks",
};

export function auditJwtSecurity(decoded: DecodedJwt): JwtSecurityFinding[] {
  if (!decoded.ok || !decoded.header || !decoded.payload) return [];

  const findings: JwtSecurityFinding[] = [];
  const alg = String(decoded.header.alg ?? "");

  if (alg.toLowerCase() === "none" || !alg) {
    findings.push({
      severity: "warning",
      title: "Unsigned / 'none' algorithm",
      detail:
        "This token specifies alg='none' or omits an algorithm. Never trust unsigned JWTs in production.",
    });
  } else {
    findings.push({
      severity: "ok",
      title: `Signing algorithm: ${alg}`,
      detail: alg.startsWith("HS")
        ? "Symmetric HMAC signature (verifiable locally with shared secret)."
        : "Asymmetric signature (requires public key/JWKS verification on verifier).",
    });
  }

  if (decoded.timing?.status === "expired") {
    findings.push({
      severity: "warning",
      title: "Token is expired",
      detail: `Expired at ${decoded.timing.expiresAt}.`,
    });
  } else if (decoded.timing?.status === "no-expiration") {
    findings.push({
      severity: "warning",
      title: "Missing expiration ('exp') claim",
      detail:
        "Tokens without an 'exp' claim remain valid indefinitely unless explicitly revoked.",
    });
  } else if (decoded.timing?.status === "valid") {
    findings.push({
      severity: "ok",
      title: "Expiration claim valid",
      detail: `Valid until ${decoded.timing.expiresAt}.`,
    });
  }

  if (!decoded.signature) {
    findings.push({
      severity: "warning",
      title: "Empty signature segment",
      detail: "No cryptographic signature is attached to this JWT.",
    });
  }

  const sensitiveKeys = Object.keys(decoded.payload).filter((k) =>
    /password|secret|pin|ssn|credit/i.test(k)
  );
  if (sensitiveKeys.length > 0) {
    findings.push({
      severity: "warning",
      title: "Sensitive field name in payload",
      detail: `JWT payloads are Base64URL-encoded (not encrypted). Avoid storing sensitive fields: ${sensitiveKeys.join(", ")}.`,
    });
  }

  return findings;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function stringToBase64Url(text: string): string {
  return bytesToBase64Url(new TextEncoder().encode(text));
}

export async function signJwtHmac(
  payloadJson: string,
  secret: string,
  alg: "HS256" | "HS384" | "HS512" = "HS256"
): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("Web Crypto API is unavailable.");
  }

  const parsedPayload = JSON.parse(payloadJson) as Record<string, unknown>;
  const headerSegment = stringToBase64Url(JSON.stringify({ alg, typ: "JWT" }));
  const payloadSegment = stringToBase64Url(JSON.stringify(parsedPayload));
  const signingInput = `${headerSegment}.${payloadSegment}`;

  const hash =
    alg === "HS512" ? "SHA-512" : alg === "HS384" ? "SHA-384" : "SHA-256";
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(signingInput)
  );
  const sigSegment = bytesToBase64Url(new Uint8Array(sigBuffer));
  return `${signingInput}.${sigSegment}`;
}
