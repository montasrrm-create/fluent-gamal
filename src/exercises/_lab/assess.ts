// Who checks a lab answer. Today: the fixed rules (free, offline, the same answer every time). Another checker (a server
// that asks some AI model, for example) is one more object of this shape, given to the lab's page: nothing else changes,
// and when it fails the rules answer, so a lab never depends on it.
import { grade, type Grade } from "./shared/grade";
import type { Answer, Question } from "./shared/types";

export interface Assessor {
  /** "rules" = checked by words, not by meaning: the learner is told so under a written answer */
  kind: "rules" | "model";
  assess(q: Question, answer: Answer): Grade | Promise<Grade>;
}
export const RULES: Assessor = { kind: "rules", assess: grade };

export interface Assessed { grade: Grade; kind: Assessor["kind"] }
/** only writing is worth another opinion: everything else has one right answer */
export async function assess(by: Assessor, q: Question, answer: Answer): Promise<Assessed> {
  const byRules = { grade: grade(q, answer), kind: "rules" as const };
  if (by.kind === "rules" || q.type !== "write" || byRules.grade.short) return byRules;
  try { return { grade: await by.assess(q, answer), kind: by.kind }; } catch { return byRules; }
}
