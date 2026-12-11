// The only code that touches localStorage. Never throws: private mode, a full quota or broken JSON
// read as "nothing there" / a refused write, and the app keeps working from memory.
import type { Store } from "../contracts";

/** the browser's storage, or a stand-in (tests, a browser that blocks it) */
export interface Backend { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export function createStore(backend: Backend | null): Store {
  return {
    read(key) {
      try {
        const raw = backend?.getItem(key);
        return raw == null ? null : (JSON.parse(raw) as unknown);
      } catch {
        return null;
      }
    },
    readText(key) {
      try { return backend?.getItem(key) ?? null; } catch { return null; }
    },
    write(key, value) {
      try {
        if (!backend) return false;
        backend.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    writeText(key, value) {
      try {
        if (!backend) return false;
        backend.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try { backend?.removeItem(key); } catch { /* blocked storage: nothing to remove */ }
    },
  };
}

/** the real browser storage, or null where reading it throws (some privacy modes) */
export function browserBackend(): Backend | null {
  try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; }
}

/** in-memory backend for tests and as a fallback */
export function memoryBackend(seed: Record<string, string> = {}): Backend & { dump(): Record<string, string> } {
  const m = new Map(Object.entries(seed));
  return {
    getItem: k => m.get(k) ?? null,
    setItem: (k, v) => { m.set(k, v); },
    removeItem: k => { m.delete(k); },
    dump: () => Object.fromEntries(m),
  };
}
