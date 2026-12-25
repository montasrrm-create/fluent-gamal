import { finishLab, LAB_POINTS, labOf, labScore, openLabStep, restartLab, saveLabAnswer, skillsOf } from "./lab";
import { mergeState } from "./merge";
import { emptyState, parseState, type State } from "./state";
import { mergeState as serverMerge, type ProgressState } from "../../../server/modules/progress/merge";

const now = (at: number) => ({ at, today: "2026-12-25" }), q = (key: string, skill = "find") => ({ lab: "ai-lab01", key, skill });
const solved = { v: [0], n: 1, s: 100, c: 1, end: 1 };

test("what is typed is kept before it is checked, and comes back after a reload", () => {
  let s = saveLabAnswer(emptyState(), q("a", "explain"), { v: "Half a sen" }, now(1));
  s = openLabStep(s, "ai-lab01", 2, 2);
  const back = parseState(JSON.parse(JSON.stringify(s)));
  expect(labOf(back, "ai-lab01")).toMatchObject({ step: 2, a: { a: { v: "Half a sen", n: 0, k: "explain" } } });
  expect(back.xp).toBe(0);
});
test("points: once per question, more at the first try, none when the answer was shown", () => {
  let s = saveLabAnswer(emptyState(), q("a"), solved, now(1));
  expect(s.xp).toBe(10);
  s = saveLabAnswer(s, q("a"), { n: 2 }, now(2));
  expect(s.xp).toBe(10);
  s = saveLabAnswer(s, q("b"), { v: [1], n: 2, s: 70, end: 1 }, now(3));
  expect(s.xp).toBe(15);
  s = saveLabAnswer(s, q("c"), { v: [1], r: 1, end: 1 }, now(4));
  expect(s.xp).toBe(15);
});
test("the score counts every question; weak skills come first", () => {
  let s = saveLabAnswer(emptyState(), q("a"), solved, now(1));
  s = saveLabAnswer(s, q("b", "code"), { v: [1], n: 3, s: 40, end: 1 }, now(2));
  s = saveLabAnswer(s, q("c", "code"), { v: [1], r: 1, end: 1 }, now(3));
  const e = labOf(s, "ai-lab01");
  expect(labScore(e, ["a", "b", "c", "d"])).toEqual({ score: 35, firstTry: 1, tries: 4, shown: 1 });
  expect(skillsOf(Object.values(e.a))).toEqual([{ skill: "code", score: 20, weak: true }, { skill: "find", score: 100, weak: false }]);
});
test("finishing gives the bonus once; repeating keeps the best score and gives no points again", () => {
  let s = finishLab(saveLabAnswer(emptyState(), q("a"), solved, now(1)), "ai-lab01", 90, now(2));
  expect(s.xp).toBe(10 + LAB_POINTS);
  s = restartLab(s, "ai-lab01", 3);
  expect(labOf(s, "ai-lab01")).toMatchObject({ run: 2, step: 0, a: {}, best: 90, done: "2026-12-25" });
  s = finishLab(saveLabAnswer(s, q("a"), solved, now(4)), "ai-lab01", 60, now(5));
  expect(s.xp).toBe(10 + LAB_POINTS);
  expect(labOf(s, "ai-lab01").best).toBe(90);
});

describe("two devices", () => {
  const both = (a: State, b: State) => {
    const m = mergeState(a, b), server = serverMerge(a as unknown as ProgressState, b as unknown as ProgressState);
    expect(server.lab).toEqual(m?.lab);
    return labOf(m as State, "ai-lab01");
  };
  const start = saveLabAnswer(emptyState(), q("a"), solved, now(1));
  test("answers of both are kept, the step of the last one", () => {
    const phone = openLabStep(saveLabAnswer(start, q("b"), solved, now(5)), "ai-lab01", 1, 6), laptop = openLabStep(saveLabAnswer(start, q("c"), { v: "draft" }, now(9)), "ai-lab01", 2, 10);
    for (const e of [both(phone, laptop), both(laptop, phone)]) { expect(Object.keys(e.a).sort()).toEqual(["a", "b", "c"]); expect(e.step).toBe(2); }
  });
  test("a finished answer is not undone by a later draft of it", () => {
    const done = saveLabAnswer(start, q("b"), solved, now(5)), draft = saveLabAnswer(start, q("b"), { v: [2] }, now(9));
    for (const e of [both(done, draft), both(draft, done)]) expect(e.a["b"]).toMatchObject({ end: 1, s: 100 });
  });
  test("started again on one: the old answers do not come back, the result stays", () => {
    const old = finishLab(start, "ai-lab01", 80, now(2)), again = restartLab(old, "ai-lab01", 3), late = saveLabAnswer(old, q("z"), solved, now(50));
    for (const e of [both(again, late), both(late, again)]) expect(e).toMatchObject({ run: 2, a: {}, best: 80, done: "2026-12-25" });
  });
  test("only one side has labs", () => expect(both(start, emptyState()).a["a"]).toMatchObject({ s: 100 }));
});
