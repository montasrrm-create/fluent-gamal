// The lesson run as pure state: which step, what each item ended as, and the end summary.
// LessonRunner.tsx only draws this; every rule about moving on and counting lives here.
import type { ItemResult } from "@schema/result";
import { outcome, type Outcome } from "@exercises/_player/outcome";

export interface RunState {
  step: number;
  total: number;
  /** "<step>:<itemKey>" → how the item ended */
  items: Record<string, Outcome>;
  finished: boolean;
}

export interface Summary { firstTry: number; mistakes: number; later: number; points: number }

export const startRun = (total: number): RunState => ({ step: 0, total, items: {}, finished: total === 0 });

/** global key of an item, the same in progress, mistakes and «سبتها لبعدين» */
export const itemId = (lessonId: string, step: number, key: string) => `${lessonId}:${step}:${key}`;

export function recordItem(s: RunState, key: string, results: ItemResult[]): RunState {
  const o = outcome(results);
  return o ? { ...s, items: { ...s.items, [`${s.step}:${key}`]: o } } : s;
}

export function nextStep(s: RunState): RunState {
  const step = s.step + 1;
  return step >= s.total ? { ...s, finished: true } : { ...s, step };
}

/** 0..1 for the bar: finished steps over all steps */
export const fraction = (s: RunState) => (s.finished ? 1 : s.total ? s.step / s.total : 0);

export function summarize(s: RunState): Summary {
  const all = Object.values(s.items);
  return {
    firstTry: all.filter(o => o.kind === "solved").length,
    mistakes: all.filter(o => o.kind === "mistake").length,
    later: all.filter(o => o.kind === "later").length,
    points: all.reduce((n, o) => n + o.points, 0),
  };
}
