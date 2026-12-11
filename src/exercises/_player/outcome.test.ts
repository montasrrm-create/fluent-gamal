import { isSettled, outcome } from "./outcome";

const r = (verdict: "right" | "wrong" | "close" | "done" | "unknown" | "skipped", tries = 1) => ({ verdict, tries });

test("first try right / close", () => {
  expect(outcome([r("right")])).toEqual({ kind: "solved", firstTry: true, points: 10 });
  expect(outcome([r("close")])).toEqual({ kind: "solved", firstTry: true, points: 8 });
});

test("wrong first = mistake, even when fixed later", () => {
  expect(outcome([r("wrong"), r("right", 2)])).toEqual({ kind: "mistake", points: 5 });
});

test("gave up = later, before or after trying", () => {
  expect(outcome([r("unknown")])).toEqual({ kind: "later", points: 0 });
  expect(outcome([r("wrong"), r("skipped", 2)])).toEqual({ kind: "later", points: 0 });
});

test("settled unless the last answer was wrong", () => {
  expect(isSettled([])).toBe(false);
  expect(isSettled([r("wrong")])).toBe(false);
  expect(isSettled([r("wrong"), r("right", 2)])).toBe(true);
  expect(isSettled([r("done")])).toBe(true);
});
