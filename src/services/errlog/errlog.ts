// ErrLog: known failures and page errors wait in storage (so offline errors are not lost) and go to
// POST /api/log in batches of 25. The same problem in the same page view folds into one event (n = repeats).
// Never logs what the learner typed or said: callers pass codes and short technical messages only.
import type { Api, ErrLog, Store } from "../contracts";
import { cleanCode, cleanMsg, cleanStack, isNoise, pageOf } from "./event";
import { deviceId, loadQueue, saveQueue } from "./queue";
import { sendBatch } from "./send";

export const MAX_VIEW = 25;        // a loop of errors on one page view: stop at 25 different ones
export const DEBOUNCE_MS = 3000;
export const RETRY_MS = 30000;

export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(id: unknown): void;
}

export interface ErrLogDeps {
  store: Store;
  api: Api;
  /** ms since epoch */
  now: () => number;
  /** the current location.href (the admin ?key= is removed here) */
  page: () => string;
  /** the build version, sent as `ver` */
  version: string;
  random: () => number;
  timers: Timers;
}

export function createErrLog(d: ErrLogDeps): ErrLog {
  const dev = deviceId(d.store, d.random);
  const view = d.random().toString(36).slice(2, 8);           // this page view: folds repeats
  let count = 0, timer: unknown = undefined, busy = false;

  const later = (ms: number) => {
    if (timer !== undefined) d.timers.clear(timer);
    timer = d.timers.set(() => void flush(), ms);
  };

  function add(code: string, msg: string, stack: string): boolean {
    const q = loadQueue(d.store), k = `${view}|${code}|${msg}`;
    const same = q.find(e => e.k === k);
    if (same) same.n = Math.min((same.n || 1) + 1, 1000);
    else {
      if (++count > MAX_VIEW) return false;
      q.push({ k, code, msg, stack, page: pageOf(d.page()), at: new Date(d.now()).toISOString(), n: 1, dev, ver: d.version });
    }
    saveQueue(d.store, q);
    return true;
  }

  function log(code: string, msg?: string, extra?: { stack?: string }): void {
    try {
      const c = cleanCode(code), m = cleanMsg(msg), stack = cleanStack(extra?.stack);
      if (isNoise(m, stack)) return;
      if (add(c, m, stack)) later(DEBOUNCE_MS);
    } catch { /* logging must never break the page */ }
  }

  async function flush(): Promise<void> {
    if (busy) return;
    busy = true;
    let outcome;
    try { outcome = await sendBatch(d.api, d.store); } catch { outcome = "kept"; } finally { busy = false; }
    if (outcome === "offline" || outcome === "empty") return;
    if (loadQueue(d.store).length) later(RETRY_MS);
  }

  return { log, flush };
}

/** the browser's timers, for app.ts */
export const browserTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: id => clearTimeout(id as ReturnType<typeof setTimeout>),
};
