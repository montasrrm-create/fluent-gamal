// What one error event looks like and how its parts are cleaned, byte-for-byte as the old js/errlog.js,
// because functions/_lib/errlog.js and the MCP tools error_report / error_events read these exact fields.

/** one queued event; `k` (view|code|msg) folds repeats and is never sent */
export interface QueuedEvent {
  k: string;
  code: string;
  msg: string;
  stack: string;
  page: string;
  at: string;
  n: number;
  dev: string;
  ver: string;
}

/** the event as POSTed to /api/log */
export type WireEvent = Omit<QueuedEvent, "k">;

// noise that is not ours: browser extensions, cross-origin "Script error." with nothing in it, a known harmless warning
export const NOISE = /ResizeObserver loop|^Script error\.?$|Non-Error promise rejection captured|chrome-extension:|moz-extension:|safari-extension:/i;

export const cleanCode = (code: unknown): string => String(code || "error").replace(/[^a-z0-9_.:-]/gi, "_").slice(0, 60);
export const cleanMsg = (msg: unknown): string => (msg == null ? "" : String(msg).slice(0, 300));
export const cleanStack = (stack: unknown): string => (stack ? String(stack).slice(0, 1500) : "");
export const isNoise = (msg: string, stack: string): boolean => NOISE.test(msg) || NOISE.test(stack);

/** path + query of the page, without ?key= (the admin key) */
export function pageOf(href: string): string {
  try {
    const u = new URL(href);
    u.searchParams.delete("key");
    return u.pathname + u.search;
  } catch {
    return href.split(/[?#]/)[0] ?? "";
  }
}

export const toWire = (e: QueuedEvent): WireEvent =>
  ({ code: e.code, msg: e.msg, stack: e.stack, page: e.page, at: e.at, n: e.n, dev: e.dev, ver: e.ver });
