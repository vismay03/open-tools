export interface Base64Result {
  ok: boolean;
  output: string;
  byteLength?: number;
  error?: string;
}

export function encodeBase64(input: string, urlSafe: boolean): Base64Result {
  try {
    const bytes = new TextEncoder().encode(input);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    let encoded = btoa(binary);
    if (urlSafe) {
      encoded = encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    return {
      ok: true,
      output: encoded,
      byteLength: bytes.length,
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error: err instanceof Error ? err.message : "Failed to encode Base64",
    };
  }
}

export function decodeBase64(input: string): Base64Result {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: true, output: "", byteLength: 0 };
  }

  try {
    const standard = trimmed
      .replace(/\s+/g, "")
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const padded = standard.padEnd(Math.ceil(standard.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return {
      ok: true,
      output: decoded,
      byteLength: bytes.length,
    };
  } catch (err) {
    return {
      ok: false,
      output: "",
      error:
        err instanceof Error
          ? `Invalid Base64 or non-UTF-8 input: ${err.message}`
          : "Invalid Base64 string",
    };
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unexpected FileReader result"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}
