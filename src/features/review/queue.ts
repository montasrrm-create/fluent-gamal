// The mistakes round as pure state: a wrong one comes back once at the end of the same round.
import type { OpenMistake } from "@services/progress/mistakes";

export interface Queue { items: OpenMistake[]; index: number; right: number; again: string[] }

export const startQueue = (items: OpenMistake[]): Queue => ({ items, index: 0, right: 0, again: [] });
export const current = (q: Queue): OpenMistake | undefined => q.items[q.index];
export const willComeBack = (q: Queue, key: string): boolean => !q.again.includes(key);

/** count the answer to the current question (the learner is still looking at it) */
export function answered(q: Queue, good: boolean): Queue {
  const m = current(q);
  if (!m) return q;
  if (good) return { ...q, right: q.right + 1 };
  return willComeBack(q, m.key) ? { ...q, items: [...q.items, m], again: [...q.again, m.key] } : q;
}
export const move = (q: Queue): Queue => ({ ...q, index: q.index + 1 });
