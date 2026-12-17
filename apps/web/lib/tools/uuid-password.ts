export function generateUuids(count: number, uppercase: boolean): string[] {
  const safeCount = Math.min(Math.max(1, count), 100);
  const results: string[] = [];

  for (let i = 0; i < safeCount; i++) {
    let uuid: string;
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      uuid = crypto.randomUUID();
    } else {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
      bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    results.push(uppercase ? uuid.toUpperCase() : uuid);
  }

  return results;
}

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMS = "0123456789";
const SYMS = "!@#$%^&*()-_=+[]{};:,.<>?";

function randomIndex(max: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value = 0;
  do {
    crypto.getRandomValues(array);
    value = array[0] ?? 0;
  } while (value >= limit);
  return value % max;
}

export function generatePassword(options: PasswordOptions): {
  password: string;
  entropyBits: number;
} {
  const pools: string[] = [];
  if (options.uppercase) pools.push(UPPER);
  if (options.lowercase) pools.push(LOWER);
  if (options.numbers) pools.push(NUMS);
  if (options.symbols) pools.push(SYMS);

  if (pools.length === 0) {
    pools.push(LOWER);
  }

  const combined = pools.join("");
  const length = Math.min(Math.max(4, options.length), 128);
  const chars: string[] = [];

  for (const pool of pools) {
    if (chars.length < length) {
      chars.push(pool[randomIndex(pool.length)] ?? "a");
    }
  }

  while (chars.length < length) {
    chars.push(combined[randomIndex(combined.length)] ?? "a");
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    const temp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = temp;
  }

  const entropyBits = Math.round(length * Math.log2(combined.length));
  return {
    password: chars.join(""),
    entropyBits,
  };
}
