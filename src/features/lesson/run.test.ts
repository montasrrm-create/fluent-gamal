import { fraction, itemId, nextStep, recordItem, startRun, summarize } from "./run";

test("moves through steps and finishes after the last", () => {
  let s = startRun(2);
  expect(fraction(s)).toBe(0);
  s = nextStep(s);
  expect(s.step).toBe(1);
  expect(fraction(s)).toBe(0.5);
  s = nextStep(s);
  expect(s.finished).toBe(true);
  expect(fraction(s)).toBe(1);
  expect(startRun(0).finished).toBe(true);
});

test("summary counts each item once, by how it ended", () => {
  let s = startRun(1);
  s = recordItem(s, "0", [{ verdict: "right", tries: 1 }]);
  s = recordItem(s, "1", [{ verdict: "wrong", tries: 1 }, { verdict: "right", tries: 2 }]);
  s = recordItem(s, "2", [{ verdict: "skipped", tries: 1 }]);
  s = recordItem(s, "2", [{ verdict: "skipped", tries: 1 }]);
  expect(summarize(s)).toEqual({ firstTry: 1, mistakes: 1, later: 1, points: 15 });
  expect(recordItem(s, "x", [])).toBe(s);
  expect(itemId("hp-01", 3, "2")).toBe("hp-01:3:2");
});
