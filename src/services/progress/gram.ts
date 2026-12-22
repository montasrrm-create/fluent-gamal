// Grammar mastery, saved as S.gram[unit] = {b: {itemIndex: 0..5}, rounds, best} exactly like the old app.
import type { State } from "./state";
import { addXP } from "./rules";

const MASTERED = 2, MAX = 5;
const STARS = [{ share: 0.9, stars: 3 }, { share: 0.6, stars: 2 }, { share: 0.25, stars: 1 }];

export const itemStrength = (s: State, unit: string, index: number): number => s.gram?.[unit]?.b?.[index] ?? 0;
export const unitStarted = (s: State, unit: string): boolean => (s.gram?.[unit]?.rounds ?? 0) > 0;

/** 0–3 stars from how many of the unit's items are known (right twice in a row) */
export function unitStars(s: State, unit: string, items: number): number {
  const known = Object.values(s.gram?.[unit]?.b ?? {}).filter(n => n >= MASTERED).length;
  return items ? STARS.find(x => known / items >= x.share)?.stars ?? 0 : 0;
}

function edit(s: State, unit: string, fn: (g: { b: Record<string, number>; rounds: number; best: number }) => object): State {
  const g = s.gram?.[unit];
  const now = { ...g, b: g?.b ?? {}, rounds: g?.rounds ?? 0, best: g?.best ?? 0 };
  return { ...s, gram: { ...s.gram, [unit]: { ...now, ...fn(now) } } };
}

export const answerItem = (s: State, unit: string, index: number, good: boolean): State =>
  edit(s, unit, g => ({ b: { ...g.b, [index]: good ? Math.min(MAX, (g.b[index] ?? 0) + 1) : 0 } }));

export function finishRound(s: State, r: { units: string[]; accuracy: number; bonus: number }, today: string): State {
  const saved = r.units.reduce((st, u) => edit(st, u, g => ({ rounds: g.rounds + 1, best: Math.max(g.best, r.accuracy) })), s);
  return r.bonus > 0 ? addXP(saved, r.bonus, today) : saved;
}
