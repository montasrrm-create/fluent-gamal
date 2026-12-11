// Layout guard: anything wider than the screen (text that pushed its card out) is reported once per page load,
// with the element, so a missed case is found from the log and not from a learner's screenshot.
// Checked 1.5 s after load and after taps, when the browser is idle.
import type { ErrLog } from "../contracts";
import type { Timers } from "./errlog";

export const OVERFLOW_SELECTOR = "main *, .sheet *, .signin *";
export const OVERFLOW_DELAY_MS = 1500;

/** the parts of a DOM element the guard reads */
export interface El {
  tagName: string;
  className: unknown;
  textContent: string | null;
  parentElement: El | null;
  getBoundingClientRect(): { left: number; right: number; width: number };
}

/** the parts of window the guard reads */
export interface OverflowWin {
  document: {
    hidden: boolean;
    documentElement: { clientWidth: number };
    body: { querySelectorAll(selector: string): Iterable<El> };
  };
  getComputedStyle(el: El): { overflowX: string };
  requestIdleCallback?(fn: () => void): unknown;
}

const desc = (el: El): string =>
  el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "");

/** inside a box that scrolls or clips on purpose: fine */
function clipped(win: OverflowWin, el: El): boolean {
  const body: unknown = win.document.body;
  for (let p = el.parentElement; p && p !== body; p = p.parentElement) {
    if (/auto|scroll|hidden|clip/.test(win.getComputedStyle(p).overflowX)) return true;
  }
  return false;
}

export function createOverflowGuard(win: OverflowWin, log: ErrLog, timers: Timers, selector = OVERFLOW_SELECTOR) {
  let done = false, t: unknown = undefined;

  function check(): void {
    if (done || win.document.hidden) return;
    const W = win.document.documentElement.clientWidth;
    for (const el of win.document.body.querySelectorAll(selector)) {
      const r = el.getBoundingClientRect();
      if (!r.width || (r.right <= W + 2 && r.left >= -2) || clipped(win, el)) continue;
      done = true;
      const path = [desc(el), el.parentElement ? desc(el.parentElement) : ""].filter(Boolean).reverse().join(" > ");
      log.log("layout_overflow", `${path} [${Math.round(r.left)},${Math.round(r.right)} of ${W}]`, { stack: (el.textContent || "").trim().slice(0, 120) });
      return;
    }
  }

  function later(): void {
    if (t !== undefined) timers.clear(t);
    t = timers.set(() => {
      if (win.requestIdleCallback) win.requestIdleCallback(check);
      else timers.set(check, 0);
    }, OVERFLOW_DELAY_MS);
  }

  return { check, later };
}
