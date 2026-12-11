import type { ErrLog } from "../contracts";
import { browserTimers } from "./errlog";
import { createOverflowGuard, type El, type OverflowWin } from "./overflow";

function el(tag: string, box: [number, number], parent: El | null, { cls = "", text = "" } = {}): El {
  return { tagName: tag, className: cls, textContent: text, parentElement: parent,
    getBoundingClientRect: () => ({ left: box[0], right: box[1], width: box[1] - box[0] }) };
}

function setup(els: El[], scrollers: El[] = [], idle = true) {
  const body = el("BODY", [0, 400], null);
  const win: OverflowWin = {
    document: { hidden: false, documentElement: { clientWidth: 400 }, body: { querySelectorAll: () => els } },
    getComputedStyle: e => ({ overflowX: scrollers.includes(e) ? "auto" : "visible" }),
    ...(idle ? { requestIdleCallback: (fn: () => void) => fn() } : {}),
  };
  const log = { log: vi.fn(), flush: vi.fn() } as unknown as ErrLog & { log: ReturnType<typeof vi.fn> };
  return { body, win, log };
}

test("reports the first element wider than the screen, once", () => {
  const card = el("DIV", [0, 400], null, { cls: "card  big wide extra" });
  const word = el("SPAN", [10, 520.4], card, { text: "  supercalifragilistic " });
  const s = setup([el("P", [0, 300], null), word]);
  const g = createOverflowGuard(s.win, s.log, browserTimers);
  g.check();
  g.check();
  expect(s.log.log).toHaveBeenCalledTimes(1);
  expect(s.log.log).toHaveBeenCalledWith("layout_overflow", "div.card.big.wide > span [10,520 of 400]", { stack: "supercalifragilistic" });
});

test("a box that scrolls on purpose, tiny overflows and hidden pages are fine", () => {
  const scroller = el("DIV", [0, 400], null, { cls: "row" });
  const s = setup([el("SPAN", [0, 900], scroller), el("I", [-2, 402], null), el("B", [500, 500], null)], [scroller]);
  createOverflowGuard(s.win, s.log, browserTimers).check();
  expect(s.log.log).not.toHaveBeenCalled();
  const h = setup([el("SPAN", [0, 900], null)]);
  h.win.document.hidden = true;
  createOverflowGuard(h.win, h.log, browserTimers).check();
  expect(h.log.log).not.toHaveBeenCalled();
});

test("later() checks 1.5 s after the last call, through idle time or a timer", async () => {
  vi.useFakeTimers();
  for (const idle of [true, false]) {
    const s = setup([el("SPAN", [0, 900], null)], [], idle);
    const g = createOverflowGuard(s.win, s.log, browserTimers);
    g.later();
    await vi.advanceTimersByTimeAsync(1000);
    g.later();
    await vi.advanceTimersByTimeAsync(1499);
    expect(s.log.log).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await vi.advanceTimersByTimeAsync(1);                               // the no-idle fallback is one more timer
    expect(s.log.log).toHaveBeenCalledTimes(1);
  }
  vi.useRealTimers();
});
