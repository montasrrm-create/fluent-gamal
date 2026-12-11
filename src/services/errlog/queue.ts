// The waiting queue and the device id in storage: same keys and limits as the old js/errlog.js.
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
  const v = store.read(DEV_KEY);
  if ((typeof v === "string" && v) || typeof v === "number") return String(v);
  const dev = random().toString(36).slice(2, 12);
  return store.write(DEV_KEY, dev) ? dev : "nostore";
}
