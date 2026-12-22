// A stored lesson → what this version of the app can play of it. One broken step, or a step of a type that only a newer
// app knows, is left out and reported; the rest of the lesson still opens. (validate.ts is the strict judge, for authors.)
import { Lesson } from "@schema/lesson";
import type { RawStep } from "@schema/step";
import { readable } from "@schema/tolerant";
import { KINDS } from "./kinds.gen";
import { lines } from "./validate";

export type Playable = { ok: true; lesson: Lesson; left: string[] } | { ok: false; errors: string[] };

function stepProblem(step: RawStep): string | null {
  const kind = (KINDS as Record<string, (typeof KINDS)[keyof typeof KINDS]>)[step.type];
  if (!kind) return `${step.type}: unknown type`;
  const r = readable<unknown>(kind.schema, step.data);
  return r.ok ? null : lines(step.type, r.error)[0] ?? `${step.type}: not valid`;
}

export function playable(raw: unknown): Playable {
  const base = readable(Lesson, raw);
  if (!base.ok) return { ok: false, errors: lines("", base.error) };
  const problems = base.data.steps.map(stepProblem), left = problems.filter(p => p !== null);
  const steps = base.data.steps.filter((_s, i) => problems[i] === null);
  return steps.length ? { ok: true, lesson: { ...base.data, steps }, left } : { ok: false, errors: left };
}
