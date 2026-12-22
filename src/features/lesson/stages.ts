// The screens of a lesson in order: its steps, with the grammar round placed after the questions about the story and
// before the learner starts building sentences (rearrange, translate, speak).
import type { GrammarUnit } from "@schema/grammar";
import type { Lesson } from "@schema/lesson";
import { KINDS } from "@exercises/kinds.gen";

export type Stage = { kind: "step"; type: string; data: unknown; name: string } | { kind: "drill"; unit: GrammarUnit; name: string };

const PRODUCTION = new Set(["order", "translate", "shadow", "mission"]);
const nameOf = (type: string) => (KINDS as Record<string, { name: string }>)[type]?.name ?? type;

export function stagesOf(lesson: Lesson, unit: GrammarUnit | null): Stage[] {
  const steps = lesson.steps.map((s): Stage => ({ kind: "step", type: s.type, data: s.data, name: nameOf(s.type) }));
  if (!unit) return steps;
  const first = lesson.steps.findIndex(s => PRODUCTION.has(s.type)), at = first < 0 ? steps.length : first;
  return [...steps.slice(0, at), { kind: "drill", unit, name: "قاعدة الدرس" }, ...steps.slice(at)];
}
