// In-memory clip cache: clean text -> Promise<object URL | null>. Fetched clips keep working offline.
// Past `max` entries the oldest goes, and its object URL is revoked to free the memory.

export interface ClipCache {
  get(text: string): Promise<string | null> | undefined;
  set(text: string, p: Promise<string | null>): void;
  delete(text: string): void;
  readonly size: number;
}

export function createClipCache(max: number, revoke: (url: string) => void): ClipCache {
  const map = new Map<string, Promise<string | null>>();
  return {
    get: t => map.get(t),
    delete: t => { map.delete(t); },
    get size() { return map.size; },
    set(t, p) {
      map.set(t, p);
      if (map.size <= max) return;
      const [oldKey, oldP] = map.entries().next().value ?? [];
      if (oldKey === undefined || !oldP) return;
      map.delete(oldKey);
      void oldP.then(u => { if (u) revoke(u); });
    },
  };
}
