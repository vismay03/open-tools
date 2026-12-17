export type HashAlgorithm = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

export const HASH_ALGORITHMS: HashAlgorithm[] = [
  "SHA-1",
  "SHA-256",
  "SHA-384",
  "SHA-512",
];

export interface HashDigestEntry {
  algorithm: HashAlgorithm;
  hex: string;
  base64: string;
}

function bytesToHex(bytes: Uint8Array, uppercase: boolean): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return uppercase ? hex.toUpperCase() : hex;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function computeHashesFromBuffer(
  buffer: ArrayBuffer,
  uppercase = false
): Promise<HashDigestEntry[]> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("Web Crypto API (crypto.subtle) is unavailable.");
  }

  return Promise.all(
    HASH_ALGORITHMS.map(async (algorithm) => {
      const digest = await crypto.subtle.digest(algorithm, buffer);
      const bytes = new Uint8Array(digest);
      return {
        algorithm,
        hex: bytesToHex(bytes, uppercase),
        base64: bytesToBase64(bytes),
      };
    })
  );
}

export async function computeHashesFromText(
  text: string,
  uppercase = false
): Promise<HashDigestEntry[]> {
  const bytes = new TextEncoder().encode(text);
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  );
  return computeHashesFromBuffer(buffer, uppercase);
}
