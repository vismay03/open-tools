const FAVORITES_KEY = "tp-favorites";
const RECENTS_KEY = "tp-recents";
const CHANGE_EVENT = "tp-preferences-change";
const MAX_RECENTS = 6;

const EMPTY_LIST: string[] = [];
let cachedFavRaw: string | null = null;
let cachedFavList: string[] = EMPTY_LIST;
let cachedRecRaw: string | null = null;
let cachedRecList: string[] = EMPTY_LIST;

function safeParseArray(raw: string | null): string[] {
  if (!raw) return EMPTY_LIST;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
  } catch {
    // Ignore malformed storage
  }
  return EMPTY_LIST;
}

export function getFavoritesSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw !== cachedFavRaw) {
      cachedFavRaw = raw;
      cachedFavList = safeParseArray(raw);
    }
    return cachedFavList;
  } catch {
    return EMPTY_LIST;
  }
}

export function getRecentsSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(RECENTS_KEY);
    if (raw !== cachedRecRaw) {
      cachedRecRaw = raw;
      cachedRecList = safeParseArray(raw);
    }
    return cachedRecList;
  } catch {
    return EMPTY_LIST;
  }
}

export function getServerEmptyList(): string[] {
  return EMPTY_LIST;
}

export function subscribePreferences(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CHANGE_EVENT, handler);
  };
}

export function toggleFavoriteTool(slug: string): void {
  if (typeof window === "undefined") return;
  const current = getFavoritesSnapshot();
  const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [slug, ...current];
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function recordRecentTool(slug: string): void {
  if (typeof window === "undefined") return;
  const current = getRecentsSnapshot();
  if (current[0] === slug) return;
  const next = [slug, ...current.filter((s) => s !== slug)].slice(
    0,
    MAX_RECENTS
  );
  try {
    window.localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}
