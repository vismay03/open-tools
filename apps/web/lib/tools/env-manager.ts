export interface EnvVariable {
  key: string;
  value: string;
  secret: boolean;
}

export interface EnvironmentProfile {
  id: string;
  name: string;
  variables: EnvVariable[];
}

export interface EnvStoreState {
  activeId: string;
  environments: EnvironmentProfile[];
}

export const DEFAULT_ENV_STORE: EnvStoreState = {
  activeId: "dev",
  environments: [
    {
      id: "dev",
      name: "Development",
      variables: [
        { key: "baseUrl", value: "https://jsonplaceholder.typicode.com", secret: false },
        { key: "apiVersion", value: "v1", secret: false },
        { key: "apiToken", value: "dev_demo_token_123", secret: true },
      ],
    },
    {
      id: "staging",
      name: "Staging",
      variables: [
        { key: "baseUrl", value: "https://staging-api.example.com", secret: false },
        { key: "apiVersion", value: "v1", secret: false },
        { key: "apiToken", value: "stg_secret_token_456", secret: true },
      ],
    },
    {
      id: "prod",
      name: "Production",
      variables: [
        { key: "baseUrl", value: "https://api.example.com", secret: false },
        { key: "apiVersion", value: "v2", secret: false },
        { key: "apiToken", value: "prod_secret_token_789", secret: true },
      ],
    },
  ],
};

const ENV_STORAGE_KEY = "tp-api-environments-v1";
const ENV_EVENT = "tp-env-store-change";

let cachedRaw: string | null = null;
let cachedState: EnvStoreState = DEFAULT_ENV_STORE;

export function getDefaultEnvStore(): EnvStoreState {
  return DEFAULT_ENV_STORE;
}

export function getEnvStoreSnapshot(): EnvStoreState {
  if (typeof window === "undefined") return DEFAULT_ENV_STORE;
  try {
    const raw = window.localStorage.getItem(ENV_STORAGE_KEY);
    if (!raw) return DEFAULT_ENV_STORE;
    if (raw !== cachedRaw) {
      const parsed = JSON.parse(raw) as Partial<EnvStoreState>;
      if (
        parsed &&
        typeof parsed.activeId === "string" &&
        Array.isArray(parsed.environments) &&
        parsed.environments.length > 0
      ) {
        cachedRaw = raw;
        cachedState = {
          activeId: parsed.activeId,
          environments: parsed.environments,
        };
      }
    }
    return cachedState;
  } catch {
    return DEFAULT_ENV_STORE;
  }
}

export function saveEnvStore(next: EnvStoreState): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedState = next;
    window.localStorage.setItem(ENV_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(ENV_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeEnvStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(ENV_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(ENV_EVENT, handler);
  };
}

export function interpolateTemplate(
  template: string,
  variables: EnvVariable[]
): { output: string; missingKeys: string[] } {
  const map = new Map(variables.map((v) => [v.key, v.value]));
  const missing = new Set<string>();

  const output = template.replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g, (full, key: string) => {
    if (map.has(key)) {
      return map.get(key) ?? "";
    }
    missing.add(key);
    return full;
  });

  return {
    output,
    missingKeys: Array.from(missing),
  };
}

export function parseDotEnv(raw: string): EnvVariable[] {
  const vars: EnvVariable[] = [];
  for (const rawLine of raw.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const withoutExport = trimmed.replace(/^export\s+/, "");
    const eqIndex = withoutExport.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = withoutExport.slice(0, eqIndex).trim();
    let val = withoutExport.slice(eqIndex + 1).trim();

    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    } else {
      const commentIdx = val.indexOf(" #");
      if (commentIdx !== -1) {
        val = val.slice(0, commentIdx).trim();
      }
    }

    const looksSecret = /secret|token|key|pass|auth|pwd/i.test(key);
    vars.push({ key, value: val, secret: looksSecret });
  }
  return vars;
}

export function serializeDotEnv(variables: EnvVariable[]): string {
  return variables
    .filter((v) => v.key.trim() !== "")
    .map((v) => {
      const needsQuotes = /[\s#"']/.test(v.value);
      const val = needsQuotes ? JSON.stringify(v.value) : v.value;
      return `${v.key.trim()}=${val}`;
    })
    .join("\n");
}
