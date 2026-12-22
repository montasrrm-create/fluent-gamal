// The waiting queue and the device id in storage: keys and limits never changed.
import type { Store } from "../contracts";
import type { QueuedEvent } from "./event";

export const Q_KEY = "fv-errq";
export const DEV_KEY = "fv-dev";
export const MAX_Q = 60;

export function loadQueue(store: Store): QueuedEvent[] {
  const q = store.read(Q_KEY);
  return Array.isArray(q) ? (q as QueuedEvent[]) : [];
}

/** keeps the newest MAX_Q only */
export function saveQueue(store: Store, q: QueuedEvent[]): void {
  store.write(Q_KEY, q.slice(-MAX_Q));
}

/** this browser's random id (10 chars), made once; "nostore" when storage refuses */
export function deviceId(store: Store, random: () => number): string {
  // a raw string, as the first version stored it, so a device keeps its id
  const raw = store.readText(DEV_KEY);
  if (raw) return raw;
  const dev = random().toString(36).slice(2, 12);
  return store.writeText(DEV_KEY, dev) ? dev : "nostore";
}
