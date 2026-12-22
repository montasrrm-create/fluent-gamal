// Wires an ErrLog to a window: JavaScript errors, rejected promises, scripts/styles that failed to load,
// unknown pages, the layout guard, and the flushes (page hide, back online, leftovers of an earlier visit).
// The window is passed in, so tests give a fake one. The codes and messages are what error_report groups by.
import type { ErrLog } from "../contracts";
import type { Timers } from "./errlog";
import { createOverflowGuard, type OverflowWin } from "./overflow";

// pages that exist; anything else is a broken link (the host would otherwise show the home page silently)
export const PAGES = /^\/(index|lesson|grammar|review|profile|start|topics|practice)?(\.html)?$/;
export const ONLINE_FLUSH_MS = 1000;
export const START_FLUSH_MS = 5000;

export interface ListenWin extends OverflowWin {
  addEventListener(type: string, fn: (e: Event) => void, capture?: boolean): void;
  location: { origin: string; pathname: string };
  document: OverflowWin["document"] & { referrer: string };
}

interface ErrorLike { target?: unknown; message?: unknown; error?: { stack?: unknown } | null; filename?: string; lineno?: number; colno?: number }
interface TargetLike { tagName?: string; src?: string; href?: string }
interface ReasonLike { name?: unknown; message?: unknown; stack?: unknown }

/** a resource that failed to load: only scripts and styles matter */
function onLoadFailed(log: ErrLog, tag: string, src: string, origin: string): void {
  if (/^(SCRIPT|LINK)$/.test(tag) && src) log.log("load_failed", `${tag.toLowerCase()} ${src.replace(origin, "")}`);
}

function onError(win: ListenWin, log: ErrLog, ev: Event): void {
  const e = ev as unknown as ErrorLike, origin = win.location.origin;
  const t = e.target as TargetLike | null | undefined;
  if (t && t !== (win as unknown) && t.tagName) return onLoadFailed(log, t.tagName, t.src || t.href || "", origin);
  const stack = e.error?.stack || (e.filename ? `${e.filename.replace(origin, "")}:${e.lineno}:${e.colno}` : "");
  log.log("js_error", e.message == null ? undefined : String(e.message), { stack: stack ? String(stack) : "" });
}

function onRejection(log: ErrLog, ev: Event): void {
  const r = (ev as unknown as { reason?: unknown }).reason as ReasonLike | null | undefined;
  if (r && r.name === "AbortError") return;                           // a cancelled request or sound: on purpose
  const msg = (r && r.message) || String(r);
  log.log("promise_rejected", String(msg), { stack: r && r.stack ? String(r.stack) : "" });
}

function checkPage(win: ListenWin, log: ErrLog, pages: RegExp): void {
  if (pages.test(win.location.pathname)) return;
  const ref = win.document.referrer;
  log.log("page_not_found", win.location.pathname, { stack: ref ? "from " + (ref.split("?")[0] ?? "").replace(win.location.origin, "") : "" });
}

export interface ListenOptions { pages?: RegExp; overflowSelector?: string }

export function listen(win: ListenWin, log: ErrLog, timers: Timers, opts: ListenOptions = {}): void {
  const flush = () => void log.flush();
  win.addEventListener("error", e => onError(win, log, e), true);
  win.addEventListener("unhandledrejection", e => onRejection(log, e));
  win.addEventListener("online", () => timers.set(flush, ONLINE_FLUSH_MS));
  win.addEventListener("pagehide", flush);
  checkPage(win, log, opts.pages ?? PAGES);
  const guard = createOverflowGuard(win, log, timers, opts.overflowSelector);
  win.addEventListener("load", guard.later);
  win.addEventListener("click", guard.later, true);
  timers.set(flush, START_FLUSH_MS);                                   // leftovers from an earlier visit
}
