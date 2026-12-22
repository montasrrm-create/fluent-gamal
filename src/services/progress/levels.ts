// Points → the learner's rank, the streak as it stands today, and today's points.
import { dayBefore } from "./rules";
import type { State } from "./state";

export const RANKS = [
  { at: 0, name: "مبتدئ" }, { at: 100, name: "تلميذ" }, { at: 300, name: "مجتهد" }, { at: 600, name: "نجم" },
  { at: 1000, name: "محترف" }, { at: 1600, name: "بطل" }, { at: 2500, name: "أسطورة" }, { at: 4000, name: "Native-ish" },
] as const;

export interface Rank { index: number; name: string; from: number; next: { at: number; name: string } | null }

export function rankOf(xp: number): Rank {
  let index = 0;
  RANKS.forEach((r, i) => { if (xp >= r.at) index = i; });
  return { index, name: RANKS[index]?.name ?? "", from: RANKS[index]?.at ?? 0, next: RANKS[index + 1] ?? null };
}

/** days in a row, 0 once a whole day was missed */
export const streakNow = (s: State, today: string): number =>
  (s.streak.last === today || s.streak.last === dayBefore(today) ? s.streak.count : 0);

export const pointsToday = (s: State, today: string): number => (s.daily.date === today ? s.daily.xp : 0);
