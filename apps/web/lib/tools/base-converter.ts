export type NumberBase = 2 | 8 | 10 | 16;

export interface BaseConversionResult {
  ok: boolean;
  binary?: string;
  groupedBinary?: string;
  octal?: string;
  decimal?: string;
  hex?: string;
  bitLength?: number;
  error?: string;
}

export function parseBigIntInBase(raw: string, base: NumberBase): bigint {
  let cleaned = raw.trim().replace(/[\s_]+/g, "");
  if (!cleaned) {
    throw new Error("Enter a value to convert.");
  }

  let negative = false;
  if (cleaned.startsWith("-")) {
    negative = true;
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  }

  cleaned = cleaned.replace(/^0[bBoOxX]/, "");
  if (!cleaned) {
    throw new Error("Missing digits.");
  }

  const patterns: Record<NumberBase, RegExp> = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-fA-F]+$/,
  };

  if (!patterns[base].test(cleaned)) {
    throw new Error(`Invalid character for base-${base}.`);
  }

  let value = 0n;
  const radix = BigInt(base);
  for (const ch of cleaned) {
    const digit = BigInt(parseInt(ch, base));
    value = value * radix + digit;
  }

  return negative ? -value : value;
}

function groupBinaryNibbles(bin: string): string {
  const sign = bin.startsWith("-") ? "-" : "";
  const digits = bin.startsWith("-") ? bin.slice(1) : bin;
  const paddedLen = Math.ceil(digits.length / 4) * 4;
  const padded = digits.padStart(paddedLen, "0");
  return sign + (padded.match(/.{1,4}/g)?.join(" ") ?? padded);
}

export function convertNumberBase(
  raw: string,
  fromBase: NumberBase,
  uppercaseHex = true
): BaseConversionResult {
  if (!raw.trim()) {
    return { ok: false };
  }

  try {
    const value = parseBigIntInBase(raw, fromBase);
    const binary = value.toString(2);
    const absBinary = value < 0n ? (-value).toString(2) : binary;
    const hexRaw = value.toString(16);

    return {
      ok: true,
      binary,
      groupedBinary: groupBinaryNibbles(binary),
      octal: value.toString(8),
      decimal: value.toString(10),
      hex: uppercaseHex ? hexRaw.toUpperCase() : hexRaw,
      bitLength: value === 0n ? 1 : absBinary.length,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid number",
    };
  }
}
