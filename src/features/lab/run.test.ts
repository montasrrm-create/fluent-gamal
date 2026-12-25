import { keyOf } from "@exercises/_lab/shared/key";
import type { Lab } from "@exercises/_lab/lab";
import type { LabEntry } from "@services/progress/state";
import { reachedOf, startOf } from "./run";

const step = (q: string) => ({ skill: "find", title: q, lead: "", questions: [{ type: "choice", q, options: [{ text: "a", right: true, why: "" }, { text: "b", why: "" }] }] });
const lab = { steps: [step("one"), step("two"), step("three")] } as unknown as Lab;
const entry = (solved: number, at: number): LabEntry => ({ at: 0, run: 1, step: at, a: Object.fromEntries(lab.steps.slice(0, solved).map(s => [keyOf(s.questions[0]!), { v: [0], n: 1, s: 100, k: "find", at: 1, end: 1 }])) });

test("a step opens when the one before it is finished", () => {
  expect(reachedOf(lab, entry(0, 0))).toBe(0);
  expect(reachedOf(lab, entry(2, 0))).toBe(2);
  expect(reachedOf(lab, entry(3, 0))).toBe(3);
});
test("opens where they stopped, never on a closed step", () => {
  expect(startOf(lab, entry(2, 1))).toBe(1);
  expect(startOf(lab, entry(1, 2))).toBe(1);
  expect(startOf(lab, entry(3, 2))).toBe(2);
});
