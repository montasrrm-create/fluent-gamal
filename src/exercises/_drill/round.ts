// One round as pure state: which question is next, the combo and the points. A wrong item comes back 2 questions
// later (once), so the learner fixes it while it is fresh. Drill.tsx draws this; saving is progress/gram.ts.
import type { GrammarUnit } from "@schema/grammar";
import { pickOne, shuffle, type Rnd } from "../_core/random";

export interface PoolItem { unit: GrammarUnit; index: number }
export const keyOf = (q: PoolItem): string => `${q.unit.id}:${q.index}`;
export const poolOf = (units: GrammarUnit[]): PoolItem[] => units.flatMap(unit => unit.items.map((_, index) => ({ unit, index })));

export interface Round {
  queue: PoolItem[];
  total: number;
  done: number;
  firstTry: number;
  combo: number;
  bestCombo: number;
  points: number;
  seen: string[];
  cameBack: string[];
}

const COMBO = [{ at: 6, times: 3 }, { at: 3, times: 2 }];
export const comboTimes = (combo: number): number => COMBO.find(c => combo >= c.at)?.times ?? 1;
/** this answer just raised the combo */
export const comboUp = (combo: number): boolean => COMBO.some(c => c.at === combo);
const POINTS = 2;

/** `strength(item)`: how well it is known; the weakest are asked first (then mixed) */
export function startRound(pool: PoolItem[], n: number, strength: (q: PoolItem) => number, rnd: Rnd = Math.random): Round {
  const weakest = shuffle(pool, rnd).sort((a, b) => strength(a) - strength(b)).slice(0, n);
  const queue = shuffle(weakest, rnd);
  while (queue.length < n && pool.length) queue.push(pickOne(pool, rnd) as PoolItem);
  return { queue, total: queue.length, done: 0, firstTry: 0, combo: 0, bestCombo: 0, points: 0, seen: [], cameBack: [] };
}

/** answer the first question of the queue → the new round and the points it earned */
export function answer(r: Round, good: boolean): { round: Round; points: number } {
  const [q, ...rest] = r.queue;
  if (!q) return { round: r, points: 0 };
  const key = keyOf(q), first = !r.seen.includes(key);
  const seen = first ? [...r.seen, key] : r.seen;
  const base = { ...r, queue: rest, done: r.done + 1, seen };
  if (good) {
    const combo = r.combo + 1, points = POINTS * comboTimes(combo);
    return { points, round: { ...base, combo, bestCombo: Math.max(r.bestCombo, combo), firstTry: r.firstTry + (first ? 1 : 0), points: r.points + points } };
  }
  if (r.cameBack.includes(key)) return { points: 0, round: { ...base, combo: 0 } };
  const at = Math.min(2, rest.length);
  return { points: 0, round: { ...base, combo: 0, queue: [...rest.slice(0, at), q, ...rest.slice(at)], total: r.total + 1, cameBack: [...r.cameBack, key] } };
}

/** % right at the first try */
export const accuracy = (r: Round): number => Math.round((r.firstTry / Math.max(1, r.seen.length)) * 100);
export const bonusOf = (acc: number): number => (acc >= 90 ? 10 : acc >= 70 ? 5 : 0);
