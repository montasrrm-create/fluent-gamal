// Pure rules shared by the lesson, practice and review: what one item's answers mean for progress.
// One place decides "first try right", "goes to mistakes", "saved for later" and the points.
import type { ItemResult, Verdict } from "@schema/result";
import type { Points } from "../_core/kind";

export type Outcome =
  | { kind: "solved"; firstTry: boolean; points: number }
  | { kind: "mistake"; points: number }        // got it wrong first: comes back in «غلطاتك»
  | { kind: "later"; points: 0 }               // «مش عارف» / revealed / skipped: comes back in «سبتها لبعدين»
  | { kind: "done"; points: number };          // no right answer to get (opinion, self-practice)

export const POINTS: Points = { firstTry: 10, retry: 5, done: 5, close: 8, wrong: 0 };

/** the item's outcome from its FIRST result plus how it ended (results in the order they came) */
export function outcome(results: ItemResult[], own: Partial<Points> = {}): Outcome | null {
  const points = { ...POINTS, ...own };
  const first = results[0];
  if (!first) return null;
  const last = results[results.length - 1] as ItemResult;
  const gaveUp = (v: Verdict) => v === "unknown" || v === "skipped";
  if (gaveUp(first.verdict)) return { kind: "later", points: 0 };
  if (first.verdict === "done") return { kind: "done", points: points.done };
  if (first.verdict === "right") return { kind: "solved", firstTry: true, points: points.firstTry };
  if (first.verdict === "close") return { kind: "solved", firstTry: true, points: points.close };
  if (gaveUp(last.verdict)) return { kind: "later", points: 0 };
  return { kind: "mistake", points: last.verdict === "right" ? points.retry : points.wrong };
}

/** is the item finished (the learner may move on)? */
export const isSettled = (results: ItemResult[]): boolean => {
  const last = results[results.length - 1];
  return !!last && (last.verdict !== "wrong" || last.final === true);
};
