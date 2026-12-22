// Redraw a component when a service changes: useStore(progress, p => p.get().xp).
import { useEffect, useState } from "preact/hooks";

export interface Subscribable { subscribe(listener: () => void): () => void }

export function useStore<S extends Subscribable, T>(source: S, read: (s: S) => T): T {
  const [, redraw] = useState(0);
  useEffect(() => source.subscribe(() => redraw(n => n + 1)), [source]);
  return read(source);
}

/** the result of a promise, null until it arrives; asked again when `key` changes */
export function useLoaded<T>(load: () => Promise<T>, key: unknown): T | null {
  const [value, setValue] = useState<{ key: unknown; v: T } | null>(null);
  useEffect(() => {
    let live = true;
    void load().then(v => { if (live) setValue({ key, v }); });
    return () => { live = false; };
  }, [key]);
  return value && value.key === key ? value.v : null;
}
