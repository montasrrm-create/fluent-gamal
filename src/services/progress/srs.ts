// Word review (Leitner boxes): a known word waits longer each time, a forgotten one comes back today.
import { localDate } from "./rules";
import type { State } from "./state";

export const BOX_DAYS = [0, 1, 3, 7, 14, 30, 60] as const;
const DAY = 864e5;

export type SrsWord = { word: string; ar: string; ex: string; box: number };

/** every saved word, as cards */
export function savedWords(s: State): SrsWord[] {
  return Object.entries(s.srs)
    .map(([word, v]) => ({ word, ar: typeof v["ar"] === "string" ? v["ar"] : "", ex: typeof v["ex"] === "string" ? v["ex"] : "", box: v.box ?? 0 }));
}
/** the ones due today or before */
export const dueWords = (s: State, today: string): SrsWord[] => savedWords(s).filter(w => (s.srs[w.word]?.due ?? "") <= today);

export function answerWord(s: State, word: string, known: boolean, now: number): State {
  const c = s.srs[word];
  if (!c) return s;
  const box = known ? Math.min(BOX_DAYS.length - 1, (c.box ?? 0) + 1) : 0;
  const due = localDate(now + (BOX_DAYS[box] ?? 0) * DAY);
  return { ...s, srs: { ...s.srs, [word]: { ...c, box, due, at: now } } };   // `at`: the last answer wins on merge
}
