import { addPoints, goTo, isNew, nextStep, recordItem, startRun, summarize } from "./run";

test("moves through steps, finishes after the last, resumes where it stopped", () => {
  let s = nextStep(startRun(2));
  expect(s).toMatchObject({ step: 1, reached: 1, finished: false });
  s = nextStep(s);
  expect(s.finished).toBe(true);
  expect(startRun(0).finished).toBe(true);
  expect(startRun(3, 9).step).toBe(2);
});

test("goes back to any opened step, never to one not opened yet", () => {
  const s = nextStep(nextStep(startRun(5)));
  expect(goTo(s, 0)).toMatchObject({ step: 0, reached: 2 });
  expect(goTo(s, 3)).toBe(s);
});

test("summary counts each item once: doing a step again gives no new points", () => {
  let s = recordItem(startRun(1), "0", { kind: "solved", firstTry: true, points: 10 });
  s = recordItem(s, "1", { kind: "mistake", points: 5 });
  s = recordItem(s, "2", { kind: "later", points: 0 });
  expect(isNew(s, "0")).toBe(false);
  expect(recordItem(s, "0", { kind: "solved", firstTry: true, points: 10 })).toBe(s);
  expect(summarize(addPoints(s, 12))).toEqual({ firstTry: 1, mistakes: 1, later: 1, points: 27 });
});
