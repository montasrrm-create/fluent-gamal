// Where the learner is inside a lab, worked out from the saved answers alone: there is no second copy to disagree with.
import { keyOf } from "@exercises/_lab/shared/key";
import type { Lab, Step } from "@exercises/_lab/lab";
import type { LabEntry } from "@services/progress/state";

export const stepDone = (step: Step, e: LabEntry): boolean => step.questions.every(q => e.a[keyOf(q)]?.end);
/** the furthest step that is open: the first one not finished, or one past the last */
export function reachedOf(lab: Lab, e: LabEntry): number {
  const open = lab.steps.findIndex(s => !stepDone(s, e));
  return open < 0 ? lab.steps.length : open;
}
/** the step to open: the one they stopped at, never one that is still closed */
export const startOf = (lab: Lab, e: LabEntry): number => Math.min(e.step, reachedOf(lab, e), lab.steps.length - 1);
/** 0..1, for the list */
export function solvedShare(e: LabEntry | undefined, questions: number): number {
  return e && questions ? Math.min(1, Object.values(e.a).filter(a => a.end).length / questions) : 0;
}
