// Pure: score what the learner said against the sentence. 70% or more = right (same bar as the old app).
import type { ItemResult } from "@schema/result";
import { compareSentences, type WordMatch } from "../_core/compare";
import type { ShadowItem } from "./kind";

export const PASS = 70;
export const GREAT = 90;

export interface ShadowCheck {
  result: ItemResult & { score: number };
  /** every word of the sentence, marked hit (heard right) or missed */
  words: WordMatch[];
}

/** score one attempt; `tries` counts this attempt (1 for the first) */
export function checkShadow(item: ShadowItem, said: string, tries: number): ShadowCheck {
  const c = compareSentences(item.en, said);
  return { result: { verdict: c.score >= PASS ? "right" : "wrong", tries, score: c.score }, words: c.reference };
}

/** no mic on this device: the learner said it aloud on their own */
export const saidAloud = (): ItemResult => ({ verdict: "done", tries: 1 });

/** the feedback line under the score */
export const feedback = (score: number): string =>
  score >= GREAT ? "ممتاز" : score >= PASS ? "كويس جدًا" : "جرّب تاني. الكلمات الحمرا هي اللي ماتسمعتش صح";
