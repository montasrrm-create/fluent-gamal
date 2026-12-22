// The lesson run as pure state: which screen, how far the learner got, how each item ended, and the end summary.
// LessonRunner.tsx only draws this; every rule about moving and counting lives here.
import type { Outcome } from "@exercises/_player/outcome";

export interface RunState {
  step: number;
  /** the furthest screen opened: every screen up to it can be reopened */
  reached: number;
  total: number;
  /** "<step>:<itemKey>" → how the item ended the first time (doing it again is practice, not new points) */
  items: Record<string, Outcome>;
  /** points earned outside items (the grammar round) */
  extra: number;
  finished: boolean;
}

export interface Summary { firstTry: number; mistakes: number; later: number; points: number }

const inside = (n: number, total: number) => Math.min(Math.max(0, n), Math.max(0, total - 1));

/** `at`: the screen the learner stopped at last time */
export const startRun = (total: number, at = 0): RunState =>
  ({ step: inside(at, total), reached: inside(at, total), total, items: {}, extra: 0, finished: total === 0 });

export const itemKey = (step: number, key: string) => `${step}:${key}`;
export const isNew = (s: RunState, key: string): boolean => !(itemKey(s.step, key) in s.items);

export const recordItem = (s: RunState, key: string, o: Outcome): RunState =>
  (isNew(s, key) ? { ...s, items: { ...s.items, [itemKey(s.step, key)]: o } } : s);

export const addPoints = (s: RunState, points: number): RunState => ({ ...s, extra: s.extra + points });

export function nextStep(s: RunState): RunState {
  const step = s.step + 1;
  return step >= s.total ? { ...s, finished: true } : { ...s, step, reached: Math.max(s.reached, step) };
}
export const goTo = (s: RunState, step: number): RunState => (step <= s.reached && !s.finished ? { ...s, step: inside(step, s.total) } : s);

export function summarize(s: RunState): Summary {
  const all = Object.values(s.items), count = (kind: Outcome["kind"]) => all.filter(o => o.kind === kind).length;
  return { firstTry: count("solved"), mistakes: count("mistake"), later: count("later"), points: s.extra + all.reduce((n, o) => n + o.points, 0) };
}
