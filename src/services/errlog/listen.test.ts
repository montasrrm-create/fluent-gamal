import type { ErrLog } from "../contracts";
import { browserTimers } from "./errlog";
import { listen, type ListenWin } from "./listen";

type Handler = (e: Event) => void;

function setup(pathname = "/lesson", referrer = "") {
  const on: Record<string, Handler[]> = {};
  const win: ListenWin = {
    addEventListener: (type, fn) => { (on[type] ??= []).push(fn); },
    location: { origin: "https://site.test", pathname },
    document: { hidden: false, referrer, documentElement: { clientWidth: 400 }, body: { querySelectorAll: () => [] } },
    getComputedStyle: () => ({ overflowX: "visible" }),
  };
  const log = { log: vi.fn(), flush: vi.fn(() => Promise.resolve()) };
  listen(win, log as ErrLog, browserTimers);
  const fire = (type: string, e: object = {}) => on[type]?.forEach(fn => fn(e as Event));
  return { win, log, fire, on };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("js errors carry the stack, or file:line:col without the origin", () => {
  const { win, log, fire } = setup();
  fire("error", { target: win, message: "x is not defined", error: { stack: "ReferenceError at a.js:1" } });
  fire("error", { target: win, message: "boom", filename: "https://site.test/assets/app.js", lineno: 3, colno: 9 });
  expect(log.log.mock.calls).toEqual([
    ["js_error", "x is not defined", { stack: "ReferenceError at a.js:1" }],
    ["js_error", "boom", { stack: "/assets/app.js:3:9" }],
  ]);
});

test("scripts and styles that failed to load; other resources are ignored", () => {
  const { log, fire } = setup();
  fire("error", { target: { tagName: "SCRIPT", src: "https://site.test/assets/x.js" } });
  fire("error", { target: { tagName: "LINK", href: "https://cdn.test/a.css" } });
  fire("error", { target: { tagName: "IMG", src: "https://site.test/a.png" } });
  expect(log.log.mock.calls).toEqual([["load_failed", "script /assets/x.js"], ["load_failed", "link https://cdn.test/a.css"]]);
});

test("rejected promises, except AbortError", () => {
  const { log, fire } = setup();
  fire("unhandledrejection", { reason: { name: "AbortError", message: "aborted" } });
  fire("unhandledrejection", { reason: { name: "Error", message: "sync failed", stack: "at s.ts:4" } });
  fire("unhandledrejection", { reason: "plain" });
  fire("unhandledrejection", {});
  expect(log.log.mock.calls).toEqual([
    ["promise_rejected", "sync failed", { stack: "at s.ts:4" }],
    ["promise_rejected", "plain", { stack: "" }],
    ["promise_rejected", "undefined", { stack: "" }],
  ]);
});

test("unknown pages are logged with where the learner came from", () => {
  expect(setup("/").log.log).not.toHaveBeenCalled();
  expect(setup("/grammar.html").log.log).not.toHaveBeenCalled();
  const { log } = setup("/lessons", "https://site.test/topics?key=SECRET");
  expect(log.log).toHaveBeenCalledWith("page_not_found", "/lessons", { stack: "from /topics" });
});

test("flushes: 5 s after start, 1 s after coming online, on page hide", async () => {
  const { log, fire, on } = setup();
  expect(on.load).toHaveLength(1);
  expect(on.click).toHaveLength(1);
  await vi.advanceTimersByTimeAsync(5000);
  expect(log.flush).toHaveBeenCalledTimes(1);
  fire("online");
  await vi.advanceTimersByTimeAsync(1000);
  expect(log.flush).toHaveBeenCalledTimes(2);
  fire("pagehide");
  expect(log.flush).toHaveBeenCalledTimes(3);
});

test("the real window fits ListenWin (compile-time check)", () => {
  const real: ListenWin = window;
  expect(typeof real.addEventListener).toBe("function");
});
