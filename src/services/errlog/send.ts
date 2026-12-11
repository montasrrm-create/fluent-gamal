// One POST /api/log {events} of the oldest 25. The sent ones leave the queue when the server took them
// (2xx/204) or will never take them (400 bad, 413 too big); anything else keeps them for the next try.
import type { Api, Store } from "../contracts";
import { toWire } from "./event";
import { loadQueue, saveQueue } from "./queue";

export const BATCH = 25;
const DROP = new Set([204, 400, 413]);

export type SendOutcome = "empty" | "offline" | "sent" | "kept";

export async function sendBatch(api: Api, store: Store): Promise<SendOutcome> {
  const q = loadQueue(store);
  if (!q.length) return "empty";
  const batch = q.slice(0, BATCH);
  const r = await api.send("POST", "/api/log", { events: batch.map(toWire) }, { keepalive: true });
  if (!r.ok && r.error === "offline") return "offline";
  if (!r.ok && !DROP.has(r.status)) return "kept";
  const sent = new Set(batch.map(e => e.k));
  saveQueue(store, loadQueue(store).filter(e => !sent.has(e.k)));
  return "sent";
}
